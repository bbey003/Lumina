import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { getStripe } from "@/lib/stripe";
import { isMockMode, env } from "@/lib/env";
import { jsonOk, jsonError, handleApiError } from "@/lib/api-utils";

export async function POST(_req: NextRequest) {
  try {
    const user = requireAuth();

    if (isMockMode.stripe) {
      // Mock: just bounce them back to billing settings page
      const url = `${env.NEXT_PUBLIC_APP_URL}/account/billing?portal=mock`;
      return jsonOk({ url, mocked: true });
    }

    if (!user.stripe_customer_id) {
      return jsonError("No active customer record. Please subscribe first.", 400);
    }
    const stripe = getStripe();
    if (!stripe) return jsonError("Stripe is not configured.", 500);

    const session = await stripe.billingPortal.sessions.create({
      customer: user.stripe_customer_id,
      return_url: `${env.NEXT_PUBLIC_APP_URL}/account/billing`,
    });

    return jsonOk({ url: session.url, mocked: false });
  } catch (err) {
    return handleApiError(err);
  }
}
