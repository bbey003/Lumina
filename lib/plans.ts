// Client-safe pricing helpers — no Stripe SDK imports.
// The full SDK lives in lib/stripe.ts which is server-only.

import type { PlanName } from "./types";

export interface PlanDescriptor {
  id: PlanName;
  name: string;
  description: string;
  priceCents: number;
  interval: "month" | "year";
  stripePriceId: string | null;
  features: string[];
  popular?: boolean;
}

export const PLANS: PlanDescriptor[] = [
  {
    id: "free",
    name: "Free",
    description: "Explore Lumina and ship your first idea.",
    priceCents: 0,
    interval: "month",
    stripePriceId: null,
    features: [
      "1 active project",
      "Community templates",
      "Basic AI generations (50 / month)",
      "Email support",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    description: "For builders shipping real products.",
    priceCents: 1900,
    interval: "month",
    stripePriceId: null,
    popular: true,
    features: [
      "Unlimited projects",
      "Premium templates & components",
      "Unlimited AI generations",
      "Brand kit & exports",
      "Priority support",
    ],
  },
  {
    id: "team",
    name: "Team",
    description: "For studios and product teams.",
    priceCents: 4900,
    interval: "month",
    stripePriceId: null,
    features: [
      "Everything in Pro",
      "Up to 10 collaborators",
      "Shared brand library",
      "Audit log & SSO",
      "Dedicated success manager",
    ],
  },
];

export function getPlan(id: PlanName): PlanDescriptor | undefined {
  return PLANS.find((p) => p.id === id);
}

export function formatPrice(cents: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}
