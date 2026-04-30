import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { checkoutSchema } from "@/lib/validation";
import { getStripe, getPlan } from "@/lib/stripe";
import { isMockMode, env } from "@/lib/env";
import { subscriptionsRepo, invoicesRepo } from "@/lib/db/billing";
import { usersRepo } from "@/lib/db/users";
import { auditRepo } from "@/lib/db/audit";
import { notificationsRepo } from "@/lib/db/notifications";
import { jsonOk, jsonError, handleApiError, getClientIp } from "@/lib/api-utils";

export async function POST(req: NextRequest) {
  try {
    const user = requireAuth();
    const body = await req.json();
    const data = checkoutSchema.parse(body);

    const plan = getPlan(data.plan);
    if (!plan) return jsonError("Unknown plan.", 400);

    // Mock mode: simulate immediate subscription activation
    if (isMockMode.stripe) {
      const customerId = user.stripe_customer_id ?? `mock_cus_${user.id.slice(0, 8)}`;
      if (!user.stripe_customer_id) {
        usersRepo.update(user.id, { stripe_customer_id: customerId });
      }

      const sub = subscriptionsRepo.upsertByStripeId({
        user_id: user.id,
        stripe_subscription_id: `mock_sub_${user.id.slice(0, 8)}_${data.plan}`,
        stripe_customer_id: customerId,
        plan_name: data.plan,
        status: "active",
        current_period_start: new Date().toISOString(),
        current_period_end: new Date(Date.now() + 30 * 86400000).toISOString(),
        cancel_at_period_end: false,
        cancelled_at: null,
      });

      // Record an invoice
      invoicesRepo.upsertByStripeId({
        user_id: user.id,
        stripe_invoice_id: `mock_inv_${Date.now()}`,
        amount_paid: plan.priceCents,
        amount_due: plan.priceCents,
        currency: "usd",
        status: "paid",
        hosted_invoice_url: null,
        period_start: new Date().toISOString(),
        period_end: new Date(Date.now() + 30 * 86400000).toISOString(),
      });

      notificationsRepo.create({
        user_id: user.id,
        type: "payment_received",
        title: `Welcome to Lumina ${plan.name}`,
        body: `Your ${plan.name} subscription is now active. Time to build something great.`,
        action_url: "/account/billing",
      });

      auditRepo.log({
        actor_id: user.id,
        action: "billing.subscribed",
        target_type: "subscription",
        target_id: sub.id,
        ip_address: getClientIp(req),
        metadata: { plan: data.plan, mock: true },
      });

      // Return URL to mocked success page
      const url = `${env.NEXT_PUBLIC_APP_URL}/account/billing?checkout=success&plan=${data.plan}`;
      return jsonOk({ url, mocked: true });
    }

    // Real Stripe checkout
    const stripe = getStripe();
    if (!stripe) return jsonError("Stripe is not configured.", 500);
    if (!plan.stripePriceId) return jsonError("This plan has no Stripe price configured.", 500);

    let customerId = user.stripe_customer_id;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.display_name,
        metadata: { user_id: user.id },
      });
      customerId = customer.id;
      usersRepo.update(user.id, { stripe_customer_id: customerId });
    }

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: customerId,
      line_items: [{ price: plan.stripePriceId, quantity: 1 }],
      success_url: `${env.NEXT_PUBLIC_APP_URL}/account/billing?checkout=success`,
      cancel_url: `${env.NEXT_PUBLIC_APP_URL}/pricing?checkout=cancelled`,
      metadata: { user_id: user.id, plan: data.plan },
    });

    auditRepo.log({
      actor_id: user.id,
      action: "billing.checkout.created",
      target_type: "checkout_session",
      target_id: session.id,
      ip_address: getClientIp(req),
      metadata: { plan: data.plan },
    });

    return jsonOk({ url: session.url, mocked: false });
  } catch (err) {
    return handleApiError(err);
  }
}
