import { AdminUsersTable } from "@/components/admin/AdminUsersTable";

export const metadata = { title: "Admin · Users" };

export default function AdminUsersPage() {
  return (
    <div className="p-6 lg:p-10 max-w-7xl">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Users</h1>
        <p className="text-zinc-400 mt-1">Search, filter, and manage all platform users.</p>
      </header>
      <AdminUsersTable />
    </div>
  );
}
