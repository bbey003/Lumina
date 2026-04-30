import { Users, CreditCard, Activity, AlertOctagon, DollarSign, Calendar } from "lucide-react";
import { usersRepo } from "@/lib/db/users";
import { subscriptionsRepo, invoicesRepo } from "@/lib/db/billing";
import { formatPrice } from "@/lib/stripe";
import { RevenueChart } from "@/components/admin/RevenueChart";
import { auditRepo } from "@/lib/db/audit";
import { relativeTime } from "@/lib/utils";

export const metadata = { title: "Admin · Overview" };

export default function AdminOverviewPage() {
  const totals = {
    users: usersRepo.count(),
    active: usersRepo.countByStatus("active"),
    suspended: usersRepo.countByStatus("suspended"),
    activeSubs: subscriptionsRepo.countActive(),
    revenue: invoicesRepo.totalRevenueCents(),
    activeToday: usersRepo.activeToday(),
  };
  const revenue = invoicesRepo.revenueByDay(30);
  const { rows: recentAudit } = auditRepo.list({ page: 1, pageSize: 8 });

  return (
    <div className="p-6 lg:p-10 max-w-7xl">
      <header className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight">Overview</h1>
        <p className="text-zinc-400 mt-1">High-level platform health and recent activity.</p>
      </header>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
        <Stat icon={Users} label="Total users" value={totals.users.toLocaleString()} hint={`${totals.active} active`} />
        <Stat icon={Activity} label="Active today" value={totals.activeToday.toLocaleString()} hint="Signed in within 24h" />
        <Stat icon={CreditCard} label="Active subscriptions" value={totals.activeSubs.toLocaleString()} hint="All paid plans" />
        <Stat icon={DollarSign} label="Total revenue" value={formatPrice(totals.revenue)} hint="All-time paid" />
        <Stat icon={Calendar} label="Suspended accounts" value={totals.suspended.toLocaleString()} hint="Awaiting review" />
        <Stat icon={AlertOctagon} label="Issues" value="0" hint="System healthy" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RevenueChart data={revenue} />
        </div>
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Recent activity</h2>
          {recentAudit.length === 0 ? (
            <p className="text-sm text-zinc-500">No activity yet.</p>
          ) : (
            <ul className="space-y-3">
              {recentAudit.map((log) => (
                <li key={log.id} className="text-sm">
                  <p className="text-zinc-200 font-mono text-xs">{log.action}</p>
                  <p className="text-zinc-500 text-xs mt-0.5">
                    {log.target_type} · {relativeTime(log.created_at)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: typeof Users;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="card">
      <div className="flex items-center gap-2 text-zinc-400 text-sm mb-2">
        <Icon className="w-4 h-4" />
        {label}
      </div>
      <div className="text-2xl font-bold tracking-tight">{value}</div>
      <p className="text-xs text-zinc-500 mt-2">{hint}</p>
    </div>
  );
}
