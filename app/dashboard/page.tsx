import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { subscriptionsRepo } from "@/lib/db/billing";
import { notificationsRepo } from "@/lib/db/notifications";
import { getPlan, formatPrice } from "@/lib/stripe";
import { Sparkles, Bell, CreditCard, ArrowUpRight, Rocket, Wand2, Layers } from "lucide-react";
import { relativeTime } from "@/lib/utils";

export const metadata = { title: "Dashboard" };

export default function DashboardPage() {
  const user = getCurrentUser();
  if (!user) redirect("/login?next=/dashboard");

  const subscription = subscriptionsRepo.getActiveForUser(user.id);
  const plan = getPlan(subscription?.plan_name ?? "free");
  const { rows: notifications, unread } = notificationsRepo.list(user.id, { page: 1, pageSize: 5 });

  return (
    <div className="p-6 lg:p-10 max-w-6xl">
      <div className="mb-10">
        <p className="text-sm text-zinc-500">Welcome back,</p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mt-1">{user.display_name}</h1>
        {!user.email_verified_at && (
          <div className="mt-4 card border-amber-500/30 bg-amber-500/5">
            <p className="text-sm text-amber-200">
              <strong>Verify your email</strong> — we sent a link to {user.email}. Check your inbox.
            </p>
          </div>
        )}
      </div>

      {/* Stats grid */}
      <div className="grid sm:grid-cols-3 gap-4 mb-10">
        <StatCard
          icon={CreditCard}
          label="Current plan"
          value={plan?.name ?? "Free"}
          hint={subscription ? `Renews ${new Date(subscription.current_period_end).toLocaleDateString()}` : "Upgrade for more"}
          href="/account/billing"
        />
        <StatCard
          icon={Bell}
          label="Unread notifications"
          value={String(unread)}
          hint={unread === 0 ? "All clear" : "Check your inbox"}
          href="/account/notifications"
        />
        <StatCard
          icon={Sparkles}
          label="Generations this month"
          value={plan?.id === "free" ? "12 / 50" : "247"}
          hint="Resets monthly"
          href="/dashboard"
        />
      </div>

      {/* Quick actions */}
      <section className="mb-10">
        <h2 className="text-xl font-bold mb-4">Quick actions</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          <ActionCard
            icon={Rocket}
            title="Start a new project"
            body="Spin up a fresh Next.js workspace from a brief."
            href="/demo"
          />
          <ActionCard
            icon={Wand2}
            title="Open the canvas"
            body="Iterate on flows, screens, and copy."
            href="/demo"
          />
          <ActionCard
            icon={Layers}
            title="Browse the component library"
            body="Reusable, accessible components in dark mode."
            href="/features"
          />
        </div>
      </section>

      {/* Recent notifications */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Recent activity</h2>
          <Link href="/account/notifications" className="text-sm text-violet hover:text-white inline-flex items-center gap-1">
            View all <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>
        {notifications.length === 0 ? (
          <div className="card text-center text-sm text-zinc-500 py-12">
            No activity yet. Start a new project to see updates here.
          </div>
        ) : (
          <ul className="space-y-2">
            {notifications.map((n) => (
              <li
                key={n.id}
                className={`card flex items-start justify-between gap-4 hover:border-white/15 transition ${
                  !n.is_read && "border-violet/30 bg-violet/[0.04]"
                }`}
              >
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{n.title}</p>
                  <p className="text-sm text-zinc-400 mt-0.5">{n.body}</p>
                </div>
                <span className="text-xs text-zinc-500 whitespace-nowrap">{relativeTime(n.created_at)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Plan upgrade nudge */}
      {plan?.id === "free" && (
        <section className="mt-10 gradient-border rounded-2xl p-8 relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-violet/20 blur-3xl pointer-events-none" />
          <div className="relative flex items-center justify-between gap-6 flex-wrap">
            <div>
              <h3 className="text-xl font-bold mb-2">Ready for unlimited?</h3>
              <p className="text-zinc-400 max-w-md">
                Pro removes generation limits and unlocks premium templates.
              </p>
            </div>
            <Link href="/pricing" className="btn-primary">
              See pricing — from {formatPrice(1900)}/mo
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  href,
}: {
  icon: typeof Sparkles;
  label: string;
  value: string;
  hint: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="card group hover:border-violet/30 transition-colors flex flex-col"
    >
      <div className="flex items-center gap-2 text-zinc-400 text-sm mb-2">
        <Icon className="w-4 h-4" />
        {label}
      </div>
      <div className="text-2xl font-bold tracking-tight">{value}</div>
      <p className="text-xs text-zinc-500 mt-2">{hint}</p>
    </Link>
  );
}

function ActionCard({
  icon: Icon,
  title,
  body,
  href,
}: {
  icon: typeof Sparkles;
  title: string;
  body: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="card group hover:border-violet/30 transition-colors flex flex-col items-start"
    >
      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-violet/20 to-indigo/20 flex items-center justify-center mb-3 group-hover:from-violet/30 group-hover:to-indigo/30">
        <Icon className="w-5 h-5 text-violet" />
      </div>
      <h3 className="font-semibold mb-1">{title}</h3>
      <p className="text-sm text-zinc-400">{body}</p>
    </Link>
  );
}
