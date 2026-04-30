"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CreditCard, ExternalLink, Receipt, Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { formatPrice } from "@/lib/plans";
import { formatDate } from "@/lib/utils";
import type { Invoice, Subscription } from "@/lib/types";

interface PlanInfo {
  name: string;
  priceCents: number;
}

export function BillingClient({
  subscription,
  invoices,
  plan,
}: {
  subscription: Subscription | null;
  invoices: Invoice[];
  plan: PlanInfo | null;
}) {
  const router = useRouter();
  const search = useSearchParams();
  const toast = useToast();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (search.get("checkout") === "success") {
      toast.success("Subscription active — welcome aboard!");
      router.replace("/account/billing");
    }
    if (search.get("portal") === "mock") {
      toast.info("Stripe portal opens here in production.");
      router.replace("/account/billing");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function openPortal() {
    setLoading(true);
    try {
      const res = await fetch("/api/billing/portal", { method: "POST" });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Could not open billing portal.");
        return;
      }
      if (json.data?.url) window.location.href = json.data.url;
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Current plan */}
      <section className="card">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <p className="text-sm text-zinc-400 mb-1">Current plan</p>
            <h2 className="text-2xl font-bold">{plan?.name ?? "Free"}</h2>
            {subscription && (
              <p className="text-sm text-zinc-500 mt-1">
                Status: <span className="text-zinc-300 capitalize">{subscription.status}</span>
                {subscription.current_period_end && (
                  <> · Renews {formatDate(subscription.current_period_end)}</>
                )}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {subscription && subscription.plan_name !== "free" ? (
              <Button variant="secondary" loading={loading} onClick={openPortal}>
                <CreditCard className="w-4 h-4" /> Manage billing
              </Button>
            ) : (
              <Link href="/pricing" className="btn-primary">
                <Sparkles className="w-4 h-4" /> Upgrade plan
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Invoices */}
      <section>
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Receipt className="w-4 h-4" /> Billing history
        </h2>
        {invoices.length === 0 ? (
          <div className="card text-center py-12 text-sm text-zinc-500">
            No invoices yet. They&apos;ll show up here after your first paid charge.
          </div>
        ) : (
          <div className="card p-0 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-white/[0.03] text-zinc-400 text-xs uppercase tracking-wider">
                <tr>
                  <th className="text-left px-4 py-3">Date</th>
                  <th className="text-left px-4 py-3">Amount</th>
                  <th className="text-left px-4 py-3">Status</th>
                  <th className="text-right px-4 py-3">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {invoices.map((inv) => (
                  <tr key={inv.id}>
                    <td className="px-4 py-3 text-zinc-300">{formatDate(inv.created_at)}</td>
                    <td className="px-4 py-3 font-mono">{formatPrice(inv.amount_paid)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`badge ${
                          inv.status === "paid"
                            ? "badge-success"
                            : inv.status === "open"
                            ? "badge-warn"
                            : "badge-neutral"
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {inv.hosted_invoice_url ? (
                        <a
                          href={inv.hosted_invoice_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-violet hover:text-white inline-flex items-center gap-1 text-sm"
                        >
                          View <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-zinc-600 text-sm">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
