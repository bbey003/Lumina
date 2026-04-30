"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Sparkles, Zap } from "lucide-react";
import { PLANS, formatPrice } from "@/lib/plans";
import { useAuth } from "@/components/auth/AuthProvider";
import { useToast } from "@/components/ui/Toast";
import { useRouter } from "next/navigation";
import type { PlanName } from "@/lib/types";

export default function PricingPage() {
  const { user } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const [loading, setLoading] = useState<PlanName | null>(null);

  async function subscribe(plan: PlanName) {
    if (!user) {
      router.push(`/register?next=/pricing`);
      return;
    }
    setLoading(plan);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ priceId: plan, plan }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Checkout failed.");
        return;
      }
      if (json.data?.url) window.location.href = json.data.url;
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="flex-1 relative">
      <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" aria-hidden />
      <div className="relative max-w-7xl mx-auto px-6 py-20 sm:py-28">
        <header className="text-center max-w-3xl mx-auto mb-16 reveal">
          <span className="badge badge-info mb-4">
            <Sparkles className="w-3.5 h-3.5" /> Simple pricing
          </span>
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight">
            Pay for <span className="gradient-text">what you ship</span>
          </h1>
          <p className="text-zinc-400 mt-6 text-lg">
            Start free, upgrade as you grow. No setup fees, no per-seat tax — cancel anytime.
          </p>
        </header>

        <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {PLANS.map((plan, i) => (
            <article
              key={plan.id}
              className={`relative rounded-2xl p-8 flex flex-col reveal transition ${
                plan.popular
                  ? "gradient-border shadow-2xl shadow-violet/20 scale-[1.02]"
                  : "glass"
              }`}
              style={{ transitionDelay: `${i * 80}ms` }}
            >
              {plan.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 badge bg-gradient-to-r from-violet to-indigo border-violet/40 text-white">
                  <Zap className="w-3.5 h-3.5" /> Most popular
                </span>
              )}
              <h2 className="text-2xl font-bold">{plan.name}</h2>
              <p className="text-zinc-400 text-sm mt-1">{plan.description}</p>
              <div className="my-6">
                <span className="text-5xl font-bold tracking-tight">
                  {plan.priceCents === 0 ? "$0" : formatPrice(plan.priceCents)}
                </span>
                <span className="text-zinc-500 ml-2">/{plan.interval}</span>
              </div>
              <ul className="space-y-3 mb-8 flex-1" aria-label={`${plan.name} features`}>
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-3 text-sm">
                    <Check className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                    <span className="text-zinc-300">{f}</span>
                  </li>
                ))}
              </ul>

              {plan.id === "free" ? (
                <Link
                  href={user ? "/dashboard" : "/register"}
                  className="btn-secondary w-full justify-center"
                >
                  {user ? "Go to dashboard" : "Get started free"}
                </Link>
              ) : (
                <button
                  onClick={() => subscribe(plan.id)}
                  disabled={loading !== null}
                  className={`${plan.popular ? "btn-primary" : "btn-secondary"} w-full justify-center disabled:opacity-50`}
                >
                  {loading === plan.id ? "Loading…" : `Subscribe to ${plan.name}`}
                </button>
              )}
            </article>
          ))}
        </div>

        <div className="mt-20 max-w-3xl mx-auto reveal">
          <h2 className="text-2xl font-bold text-center mb-8">Frequently asked</h2>
          <dl className="space-y-4">
            {[
              { q: "Can I switch plans later?", a: "Yes — upgrade or downgrade anytime from your billing settings. Pro-rated automatically." },
              { q: "Do you offer refunds?", a: "Yes. If you're not happy in your first 14 days, we'll refund you in full — no questions." },
              { q: "What payment methods do you accept?", a: "All major credit cards via Stripe. Annual invoicing available for Team and Enterprise." },
              { q: "Is there an enterprise plan?", a: "Yes — for SSO, custom contracts, and SLAs. Get in touch for a tailored quote." },
            ].map((item) => (
              <details key={item.q} className="group card cursor-pointer">
                <summary className="font-medium list-none flex items-center justify-between">
                  {item.q}
                  <span className="text-violet group-open:rotate-45 transition-transform text-2xl leading-none">+</span>
                </summary>
                <p className="text-zinc-400 mt-3 text-sm leading-relaxed">{item.a}</p>
              </details>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
