import { store, uid, now } from "./store";
import type { PublicUser, User, UserRole, UserStatus } from "../types";

export function toPublicUser(u: User): PublicUser {
  return {
    id: u.id,
    email: u.email,
    display_name: u.display_name,
    avatar_url: u.avatar_url,
    role: u.role,
    status: u.status,
    email_verified: !!u.email_verified_at,
    created_at: u.created_at,
  };
}

export const usersRepo = {
  findByEmail(email: string): User | null {
    const lower = email.toLowerCase().trim();
    for (const u of store.users.values()) {
      if (u.email.toLowerCase() === lower) return u;
    }
    return null;
  },

  findById(id: string): User | null {
    return store.users.get(id) ?? null;
  },

  create(input: {
    email: string;
    password_hash: string;
    display_name: string;
    role?: UserRole;
    status?: UserStatus;
  }): User {
    const u: User = {
      id: uid(),
      email: input.email.toLowerCase().trim(),
      display_name: input.display_name,
      avatar_url: null,
      role: input.role ?? "user",
      status: input.status ?? "active",
      password_hash: input.password_hash,
      email_verified_at: null,
      last_sign_in_at: null,
      stripe_customer_id: null,
      created_at: now(),
      updated_at: now(),
    };
    store.users.set(u.id, u);
    return u;
  },

  update(id: string, patch: Partial<User>): User | null {
    const existing = store.users.get(id);
    if (!existing) return null;
    const updated: User = { ...existing, ...patch, id, updated_at: now() };
    store.users.set(id, updated);
    return updated;
  },

  delete(id: string): boolean {
    return store.users.delete(id);
  },

  list(opts: { q?: string; status?: UserStatus; role?: UserRole; page?: number; pageSize?: number } = {}): {
    rows: User[];
    total: number;
  } {
    const all = Array.from(store.users.values()).sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    const q = opts.q?.toLowerCase().trim();
    const filtered = all.filter((u) => {
      if (opts.status && u.status !== opts.status) return false;
      if (opts.role && u.role !== opts.role) return false;
      if (q && !u.email.toLowerCase().includes(q) && !u.display_name.toLowerCase().includes(q)) return false;
      return true;
    });

    const page = Math.max(1, opts.page ?? 1);
    const pageSize = opts.pageSize ?? 20;
    const start = (page - 1) * pageSize;
    return { rows: filtered.slice(start, start + pageSize), total: filtered.length };
  },

  count(): number {
    return store.users.size;
  },

  countByStatus(status: UserStatus): number {
    let c = 0;
    for (const u of store.users.values()) if (u.status === status) c++;
    return c;
  },

  activeToday(): number {
    const dayAgo = Date.now() - 86400000;
    let c = 0;
    for (const u of store.users.values()) {
      if (u.last_sign_in_at && new Date(u.last_sign_in_at).getTime() > dayAgo) c++;
    }
    return c;
  },
};
