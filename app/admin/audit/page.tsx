import { AdminAuditLog } from "@/components/admin/AdminAuditLog";

export const metadata = { title: "Admin · Audit log" };

export default function AdminAuditPage() {
  return (
    <div className="p-6 lg:p-10 max-w-7xl">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Audit log</h1>
        <p className="text-zinc-400 mt-1">
          Append-only record of every privileged action across the platform.
        </p>
      </header>
      <AdminAuditLog />
    </div>
  );
}
