"use client";

import { useEffect, useState } from "react";
import { Search, Download } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { formatDateTime } from "@/lib/utils";
import type { AuditLog } from "@/lib/types";

export function AdminAuditLog() {
  const toast = useToast();
  const [rows, setRows] = useState<AuditLog[] | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [actionFilter, setActionFilter] = useState("");

  useEffect(() => {
    const t = setTimeout(() => {
      const params = new URLSearchParams();
      if (actionFilter) params.set("action", actionFilter);
      params.set("page", String(page));
      fetch(`/api/admin/audit-log?${params.toString()}`)
        .then((r) => r.json())
        .then((j) => {
          setRows(j.data?.rows ?? []);
          setTotal(j.data?.total ?? 0);
        })
        .catch(() => toast.error("Could not load audit log."));
    }, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, actionFilter]);

  const totalPages = Math.max(1, Math.ceil(total / 50));

  return (
    <div>
      <div className="flex flex-wrap gap-3 items-center mb-4">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
          <Input
            placeholder="Filter by action (e.g. auth.login.success)…"
            value={actionFilter}
            onChange={(e) => {
              setPage(1);
              setActionFilter(e.target.value);
            }}
            className="pl-9"
          />
        </div>
        <a
          href="/api/admin/export/audit"
          className="btn-secondary text-sm"
          download
        >
          <Download className="w-4 h-4" /> Export CSV
        </a>
      </div>

      <div className="card p-0 overflow-hidden">
        {!rows ? (
          <div className="p-4 space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-12" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <div className="text-center py-16 text-sm text-zinc-500">No log entries match.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-white/[0.03] text-zinc-400 text-xs uppercase tracking-wider">
                <tr>
                  <th className="text-left px-4 py-3">Time</th>
                  <th className="text-left px-4 py-3">Action</th>
                  <th className="text-left px-4 py-3 hidden md:table-cell">Target</th>
                  <th className="text-left px-4 py-3 hidden md:table-cell">Actor</th>
                  <th className="text-left px-4 py-3 hidden lg:table-cell">IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {rows.map((log) => (
                  <tr key={log.id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3 text-zinc-400 whitespace-nowrap">{formatDateTime(log.created_at)}</td>
                    <td className="px-4 py-3 font-mono text-xs text-zinc-200">{log.action}</td>
                    <td className="px-4 py-3 text-zinc-400 hidden md:table-cell">
                      <span className="text-zinc-500">{log.target_type}/</span>
                      <span className="font-mono text-xs">{log.target_id.slice(0, 8)}</span>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell font-mono text-xs text-zinc-500">
                      {log.actor_id?.slice(0, 8) ?? "system"}
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell font-mono text-xs text-zinc-600">
                      {log.ip_address ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between mt-4 text-sm text-zinc-400">
        <span>
          Showing {rows?.length ?? 0} of {total}
        </span>
        <div className="flex gap-2 items-center">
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
