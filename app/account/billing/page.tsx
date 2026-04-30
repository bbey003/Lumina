import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { subscriptionsRepo, invoicesRepo } from "@/lib/db/billing";
import { getPlan } from "@/lib/stripe";
import { BillingClient } from "@/components/account/BillingClient";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

export const metadata = { title: "Billing" };

export default function BillingPage() {
  const user = getCurrentUser();
  if (!user) redirect("/login?next=/account/billing");

  const subscription = subscriptionsRepo.getActiveForUser(user.id);
  const invoices = invoicesRepo.listForUser(user.id);
  const plan = getPlan(subscription?.plan_name ?? "free") ?? null;
  const planInfo = plan ? { name: plan.name, priceCents: plan.priceCents } : null;

  return (
    <div className="p-6 lg:p-10 max-w-4xl">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Billing</h1>
        <p className="text-zinc-400 mt-1">Manage your plan and view past invoices.</p>
      </header>
      <Suspense fallback={<LoadingSpinner />}>
        <BillingClient subscription={subscription} invoices={invoices} plan={planInfo} />
      </Suspense>
    </div>
  );
}
