import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Mail, Calendar, Shield } from "lucide-react";
import { getCurrentUser, isSuperAdmin } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { usersRepo, toPublicUser } from "@/lib/db/users";
import { subscriptionsRepo, invoicesRepo } from "@/lib/db/billing";
import { auditRepo } from "@/lib/db/audit";
import { Avatar } from "@/components/ui/Avatar";
import { AdminUserActions } from "@/components/admin/AdminUserActions";
import { getPlan, formatPrice } from "@/lib/stripe";
import { formatDate, formatDateTime, relativeTime } from "@/lib/utils";

interface Props {
  params: { id: string };
}

export const metadata = { title: "Admin · User detail" };

export default function AdminUserDetailPage({ params }: Props) {
  const me = getCurrentUser();
  if (!me) redirect("/login");

  const user = usersRepo.findById(params.id);
  if (!user) notFound();

  const subscription = subscriptionsRepo.getActiveForUser(user.id);
  const plan = getPlan(subscription?.plan_name ?? "free");
  const invoices = invoicesRepo.listForUser(user.id);
  const { rows: userAudit } = auditRepo.list({ actor: user.id, page: 1, pageSize: 20 });
  const isSelf = me.id === user.id;
  const canDelete = isSuperAdmin(me) && !isSelf;

  return (
    <div className="p-6 lg:p-10 max-w-5xl">
      <Link
        href="/admin/users"
        className="inline-flex items-center gap-1 text-sm text-zinc-400 hover:text-white mb-6"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to users
      </Link>

      <header className="card mb-8">
        <div className="flex items-start gap-6 flex-wrap">
          <Avatar src={user.avatar_url} name={user.display_name} size="lg" />
          <div className="flex-1 min-w-[240px]">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-3xl font-bold tracking-tight">{user.display_name}</h1>
              <span
                className={`badge ${
                  user.status === "active"
                    ? "badge-success"
                    : user.status === "suspended"
                    ? "badge-danger"
                    : "badge-warn"
                }`}
              >
                {user.status}
              </span>
              <span className="badge badge-neutral capitalize">{user.role.replace("_", " ")}</span>
            </div>
            <div className="mt-3 grid sm:grid-cols-2 gap-2 text-sm text-zinc-400">
              <span className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5" /> {user.email}
                {user.email_verified_at ? (
                  <span className="badge badge-success ml-1 text-[10px]">verified</span>
                ) : (
                  <span className="badge badge-warn ml-1 text-[10px]">unverified</span>
                )}
              </span>
              <span className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5" /> Joined {formatDate(user.created_at)}
              </span>
              <span className="flex items-center gap-2">
                <Shield className="w-3.5 h-3.5" /> Last sign-in:{" "}
                {user.last_sign_in_at ? relativeTime(user.last_sign_in_at) : "never"}
              </span>
              <span className="flex items-center gap-2 font-mono text-xs text-zinc-600">
                ID: {user.id.slice(0, 8)}…
              </span>
            </div>
          </div>
          {!isSelf && <AdminUserActions user={toPublicUser(user)} canDelete={canDelete} />}
        </div>
      </header>

      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        <div className="card">
          <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-2">
            Plan
          </h2>
          <p className="text-2xl font-bold">{plan?.name ?? "Free"}</p>
          {subscription && (
            <p className="text-xs text-zinc-500 mt-1 capitalize">
              {subscription.status} · renews {formatDate(subscription.current_period_end)}
            </p>
          )}
        </div>
        <div className="card">
          <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-2">
            Lifetime spend
          </h2>
          <p className="text-2xl font-bold gradient-text">
            {formatPrice(invoices.reduce((s, i) => s + (i.status === "paid" ? i.amount_paid : 0), 0))}
          </p>
          <p className="text-xs text-zinc-500 mt-1">{invoices.length} invoices</p>
        </div>
        <div className="card">
          <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-2">
            Account age
          </h2>
          <p className="text-2xl font-bold">{daysAgo(user.created_at)}d</p>
          <p className="text-xs text-zinc-500 mt-1">Days since signup</p>
        </div>
      </div>

      <section className="mb-8">
        <h2 className="text-lg font-semibold mb-4">Recent invoices</h2>
        {invoices.length === 0 ? (
          <div className="card text-sm text-zinc-500 py-8 text-center">No invoices yet.</div>
        ) : (
          <div className="card p-0 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-white/[0.03] text-zinc-400 text-xs uppercase tracking-wider">
                <tr>
                  <th className="text-left px-4 py-3">Date</th>
                  <th className="text-left px-4 py-3">Amount</th>
                  <th className="text-left px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {invoices.slice(0, 10).map((inv) => (
                  <tr key={inv.id}>
                    <td className="px-4 py-3 text-zinc-300">{formatDate(inv.created_at)}</td>
                    <td className="px-4 py-3 font-mono">{formatPrice(inv.amount_paid)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`badge ${
                          inv.status === "paid" ? "badge-success" : "badge-neutral"
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-4">Activity log</h2>
        {userAudit.length === 0 ? (
          <div className="card text-sm text-zinc-500 py-8 text-center">No recorded activity.</div>
        ) : (
          <ul className="space-y-2">
            {userAudit.map((log) => (
              <li key={log.id} className="card flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-xs text-zinc-300">{log.action}</p>
                  <p className="text-xs text-zinc-500 mt-1">
                    {log.target_type} · {log.target_id.slice(0, 12)}…
                  </p>
                </div>
                <span className="text-xs text-zinc-500 whitespace-nowrap">
                  {formatDateTime(log.created_at)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function daysAgo(iso: string): number {
  return Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
}
