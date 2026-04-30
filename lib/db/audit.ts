import { store, uid, now } from "./store";
import type { AuditLog } from "../types";

export const auditRepo = {
  log(input: {
    actor_id: string | null;
    action: string;
    target_type: string;
    target_id: string;
    before_state?: Record<string, unknown> | null;
    after_state?: Record<string, unknown> | null;
    ip_address?: string | null;
    metadata?: Record<string, unknown> | null;
  }): AuditLog {
    const entry: AuditLog = {
      id: uid(),
      actor_id: input.actor_id,
      action: input.action,
      target_type: input.target_type,
      target_id: input.target_id,
      before_state: input.before_state ?? null,
      after_state: input.after_state ?? null,
      ip_address: input.ip_address ?? null,
      metadata: input.metadata ?? null,
      created_at: now(),
    };
    // INSERT only — never UPDATE or DELETE per SOC2 requirement
    store.auditLogs.push(entry);
    return entry;
  },

  list(opts: { actor?: string; action?: string; page?: number; pageSize?: number } = {}): {
    rows: AuditLog[];
    total: number;
  } {
    const filtered = store.auditLogs
      .slice()
      .reverse()
      .filter((l) => {
        if (opts.actor && l.actor_id !== opts.actor) return false;
        if (opts.action && l.action !== opts.action) return false;
        return true;
      });
    const page = Math.max(1, opts.page ?? 1);
    const pageSize = opts.pageSize ?? 50;
    const start = (page - 1) * pageSize;
    return { rows: filtered.slice(start, start + pageSize), total: filtered.length };
  },
};
