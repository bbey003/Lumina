import { Download, Users, ScrollText } from "lucide-react";

export const metadata = { title: "Admin · Exports" };

const EXPORTS = [
  {
    type: "users",
    title: "Users",
    description: "Full user list with role, status, and signup date. Excludes hashed passwords.",
    icon: Users,
  },
  {
    type: "audit",
    title: "Audit log",
    description: "Every privileged action recorded by the platform. Useful for SOC2 and compliance reviews.",
    icon: ScrollText,
  },
];

export default function AdminExportsPage() {
  return (
    <div className="p-6 lg:p-10 max-w-4xl">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Exports</h1>
        <p className="text-zinc-400 mt-1">
          Download CSV snapshots for compliance, finance, or analytics workflows.
        </p>
      </header>

      <div className="space-y-4">
        {EXPORTS.map((e) => {
          const Icon = e.icon;
          return (
            <div key={e.type} className="card flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-violet/10 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-violet" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="font-semibold mb-1">{e.title}</h2>
                <p className="text-sm text-zinc-400">{e.description}</p>
              </div>
              <a href={`/api/admin/export/${e.type}`} download className="btn-secondary shrink-0">
                <Download className="w-4 h-4" /> Download CSV
              </a>
            </div>
          );
        })}
      </div>

      <div className="mt-12 card border-amber-500/20 bg-amber-500/5">
        <p className="text-sm text-amber-200">
          <strong>Compliance note.</strong> Exports contain personal data. Handle them according to your
          retention and access policies, and never share them via unencrypted channels.
        </p>
      </div>
    </div>
  );
}
