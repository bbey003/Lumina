// Server-only Stripe wrapper. Do NOT import this from client components.
// For client-safe pricing helpers (PLANS, formatPrice, getPlan), import from "@/lib/plans".

import "server-only";
import Stripe from "stripe";
import { env, isMockMode } from "./env";
import { PLANS as BASE_PLANS, type PlanDescriptor } from "./plans";

export { getPlan, formatPrice } from "./plans";
export type { PlanDescriptor } from "./plans";

// Re-export PLANS but with Stripe price IDs injected from env at runtime.
export const PLANS: PlanDescriptor[] = BASE_PLANS.map((p) => {
  if (p.id === "pro") return { ...p, stripePriceId: env.STRIPE_PRICE_PRO ?? null };
  if (p.id === "team") return { ...p, stripePriceId: env.STRIPE_PRICE_TEAM ?? null };
  return p;
});

let stripeClient: Stripe | null = null;

export function getStripe(): Stripe | null {
  if (isMockMode.stripe) return null;
  if (!stripeClient && env.STRIPE_SECRET_KEY) {
    stripeClient = new Stripe(env.STRIPE_SECRET_KEY, {
      apiVersion: "2024-06-20" as Stripe.LatestApiVersion,
      typescript: true,
    });
  }
  return stripeClient;
}
