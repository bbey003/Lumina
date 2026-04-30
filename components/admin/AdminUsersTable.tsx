"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Search, Filter } from "lucide-react";
import { Input, Select } from "@/components/ui/Input";
import { Avatar } from "@/components/ui/Avatar";
import { Skeleton } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { formatDate } from "@/lib/utils";
import type { PublicUser, UserRole, UserStatus } from "@/lib/types";

export function AdminUsersTable() {
  const toast = useToast();
  const [rows, setRows] = useState<PublicUser[] | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"" | UserStatus>("");
  const [role, setRole] = useState<"" | UserRole>("");

  useEffect(() => {
    const t = setTimeout(() => {
      const params = new URLSearchParams();
      if (q) params.set("q", q);
      if (status) params.set("status", status);
      if (role) params.set("role", role);
      params.set("page", String(page));
      fetch(`/api/admin/users?${params.toString()}`)
        .then((r) => r.json())
        .then((j) => {
          setRows(j.data?.rows ?? []);
          setTotal(j.data?.total ?? 0);
        })
        .catch(() => toast.error("Could not load users."));
    }, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, status, role, page]);

  const totalPages = Math.max(1, Math.ceil(total / 20));

  return (
    <div>
      <div className="grid sm:grid-cols-3 gap-3 mb-4">
        <div className="sm:col-span-1 relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
          <Input
            placeholder="Search by name or email…"
            value={q}
            onChange={(e) => {
              setPage(1);
              setQ(e.target.value);
            }}
            className="pl-9"
          />
        </div>
        <Select
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value as UserStatus | "");
          }}
          options={[
            { value: "", label: "Any status" },
            { value: "active", label: "Active" },
            { value: "suspended", label: "Suspended" },
            { value: "pending", label: "Pending" },
          ]}
        />
        <Select
          value={role}
          onChange={(e) => {
            setPage(1);
            setRole(e.target.value as UserRole | "");
          }}
          options={[
            { value: "", label: "Any role" },
            { value: "user", label: "User" },
            { value: "moderator", label: "Moderator" },
            { value: "admin", label: "Admin" },
            { value: "super_admin", label: "Super admin" },
          ]}
        />
      </div>

      <div className="card p-0 overflow-hidden">
        {!rows ? (
          <div className="p-4 space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-12" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <div className="text-center py-16 text-sm text-zinc-500">
            <Filter className="w-5 h-5 mx-auto mb-2 text-zinc-600" />
            No users match your filters.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-white/[0.03] text-zinc-400 text-xs uppercase tracking-wider">
              <tr>
                <th className="text-left px-4 py-3">User</th>
                <th className="text-left px-4 py-3">Role</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-left px-4 py-3 hidden md:table-cell">Joined</th>
                <th className="text-right px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {rows.map((u) => (
                <tr key={u.id} className="hover:bg-white/[0.03]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar src={u.avatar_url} name={u.display_name} size="sm" />
                      <div className="min-w-0">
                        <div className="font-medium truncate">{u.display_name}</div>
                        <div className="text-xs text-zinc-500 truncate">{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="badge badge-neutral capitalize">{u.role.replace("_", " ")}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`badge ${
                        u.status === "active"
                          ? "badge-success"
                          : u.status === "suspended"
                          ? "badge-danger"
                          : "badge-warn"
                      }`}
                    >
                      {u.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-zinc-400 hidden md:table-cell">{formatDate(u.created_at)}</td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/admin/users/${u.id}`} className="text-violet hover:text-white text-sm">
                      View →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="flex items-center justify-between mt-4 text-sm text-zinc-400">
        <span>
          Showing {rows?.length ?? 0} of {total}
        </span>
        <div className="flex gap-2">
          <button
            disabled={page === 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="btn-ghost text-sm disabled:opacity-30"
          >
            Previous
          </button>
          <span className="px-3 py-2">Page {page} of {totalPages}</span>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="btn-ghost text-sm disabled:opacity-30"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
