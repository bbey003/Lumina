import { NextRequest } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { env, isMockMode } from "@/lib/env";
import { subscriptionsRepo, invoicesRepo } from "@/lib/db/billing";
import { usersRepo } from "@/lib/db/users";
import { auditRepo } from "@/lib/db/audit";
import { notificationsRepo } from "@/lib/db/notifications";
import { jsonError } from "@/lib/api-utils";
import type { PlanName, SubscriptionStatus } from "@/lib/types";

export const runtime = "nodejs";

function mapStatus(stripeStatus: string): SubscriptionStatus {
  switch (stripeStatus) {
    case "active":
      return "active";
    case "trialing":
      return "trialing";
    case "past_due":
      return "past_due";
    case "canceled":
      return "cancelled";
    case "incomplete":
    case "incomplete_expired":
      return "incomplete";
    default:
      return "incomplete";
  }
}

export async function POST(req: NextRequest) {
  if (isMockMode.stripe) {
    return jsonError("Webhooks disabled in mock mode.", 503);
  }
  const stripe = getStripe();
  if (!stripe || !env.STRIPE_WEBHOOK_SECRET) {
    return jsonError("Stripe webhooks not configured.", 500);
  }

  const sig = req.headers.get("stripe-signature");
  if (!sig) return jsonError("Missing Stripe signature.", 400);

  const rawBody = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, sig, env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error("[stripe webhook] signature verification failed", err);
    return jsonError("Invalid signature.", 400);
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const s = event.data.object as Stripe.Checkout.Session;
        const userId = s.metadata?.user_id;
        const planName = (s.metadata?.plan as PlanName | undefined) ?? "pro";
        if (userId && s.subscription && typeof s.subscription === "string") {
          const subFull = (await stripe.subscriptions.retrieve(s.subscription)) as Stripe.Subscription & {
            current_period_start: number;
            current_period_end: number;
          };
          subscriptionsRepo.upsertByStripeId({
            user_id: userId,
            stripe_subscription_id: subFull.id,
            stripe_customer_id: typeof subFull.customer === "string" ? subFull.customer : subFull.customer.id,
            plan_name: planName,
            status: mapStatus(subFull.status),
            current_period_start: new Date(subFull.current_period_start * 1000).toISOString(),
            current_period_end: new Date(subFull.current_period_end * 1000).toISOString(),
            cancel_at_period_end: subFull.cancel_at_period_end,
            cancelled_at: null,
          });
          if (typeof subFull.customer === "string") {
            usersRepo.update(userId, { stripe_customer_id: subFull.customer });
          }
          notificationsRepo.create({
            user_id: userId,
            type: "payment_received",
            title: "Subscription activated",
            body: `Your ${planName} plan is now active.`,
            action_url: "/account/billing",
          });
        }
        break;
      }
      case "customer.subscription.updated": {
        const s = event.data.object as Stripe.Subscription & {
          current_period_start: number;
          current_period_end: number;
        };
        const existing = Array.from(
          (await import("@/lib/db/store")).store.subscriptions.values()
        ).find((row) => row.stripe_subscription_id === s.id);
        if (existing) {
          subscriptionsRepo.upsertByStripeId({
            user_id: existing.user_id,
            stripe_subscription_id: s.id,
            stripe_customer_id: typeof s.customer === "string" ? s.customer : s.customer.id,
            plan_name: existing.plan_name,
            status: mapStatus(s.status),
            current_period_start: new Date(s.current_period_start * 1000).toISOString(),
            current_period_end: new Date(s.current_period_end * 1000).toISOString(),
            cancel_at_period_end: s.cancel_at_period_end,
            cancelled_at: s.canceled_at ? new Date(s.canceled_at * 1000).toISOString() : null,
          });
        }
        break;
      }
      case "customer.subscription.deleted": {
        const s = event.data.object as Stripe.Subscription;
        const existing = Array.from(
          (await import("@/lib/db/store")).store.subscriptions.values()
        ).find((row) => row.stripe_subscription_id === s.id);
        if (existing) {
          subscriptionsRepo.updateById(existing.id, {
            status: "cancelled",
            cancelled_at: new Date().toISOString(),
          });
          notificationsRepo.create({
            user_id: existing.user_id,
            type: "system_alert",
            title: "Subscription cancelled",
            body: "Your subscription has ended. You can resubscribe anytime.",
            action_url: "/pricing",
          });
        }
        break;
      }
      case "invoice.payment_succeeded": {
        const inv = event.data.object as Stripe.Invoice;
        const userId =
          typeof inv.customer === "string"
            ? Array.from((await import("@/lib/db/store")).store.users.values()).find(
                (u) => u.stripe_customer_id === inv.customer
              )?.id
            : null;
        if (userId) {
          invoicesRepo.upsertByStripeId({
            user_id: userId,
            stripe_invoice_id: inv.id,
            amount_paid: inv.amount_paid,
            amount_due: inv.amount_due,
            currency: inv.currency,
            status: "paid",
            hosted_invoice_url: inv.hosted_invoice_url ?? null,
            period_start: new Date(inv.period_start * 1000).toISOString(),
            period_end: new Date(inv.period_end * 1000).toISOString(),
          });
        }
        break;
      }
      case "invoice.payment_failed": {
        const inv = event.data.object as Stripe.Invoice;
        const userId =
          typeof inv.customer === "string"
            ? Array.from((await import("@/lib/db/store")).store.users.values()).find(
                (u) => u.stripe_customer_id === inv.customer
              )?.id
            : null;
        if (userId) {
          notificationsRepo.create({
            user_id: userId,
            type: "system_alert",
            title: "Payment failed",
            body: "We couldn't process your latest payment. Update your card to continue your subscription.",
            action_url: "/account/billing",
          });
        }
        break;
      }
    }

    auditRepo.log({
      actor_id: null,
      action: `webhook.stripe.${event.type}`,
      target_type: "stripe_event",
      target_id: event.id,
    });

    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  } catch (err) {
    console.error("[stripe webhook] handler error", err);
    return jsonError("Webhook handler failed.", 500);
  }
}
