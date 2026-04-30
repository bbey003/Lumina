import { store, uid, now, hashToken } from "./store";
import { randomBytes } from "crypto";
import type { Session } from "../types";

const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

export const sessionsRepo = {
  create(input: {
    user_id: string;
    ip_address?: string | null;
    user_agent?: string | null;
    is_impersonation?: boolean;
    impersonator_id?: string | null;
  }): { session: Session; rawToken: string } {
    const rawToken = randomBytes(32).toString("hex");
    const session: Session = {
      id: uid(),
      user_id: input.user_id,
      token: hashToken(rawToken),
      expires_at: new Date(Date.now() + SESSION_DURATION_MS).toISOString(),
      ip_address: input.ip_address ?? null,
      user_agent: input.user_agent ?? null,
      is_impersonation: input.is_impersonation ?? false,
      impersonator_id: input.impersonator_id ?? null,
      created_at: now(),
    };
    store.sessions.set(session.id, session);
    return { session, rawToken };
  },

  findByToken(rawToken: string): Session | null {
    const hashed = hashToken(rawToken);
    for (const s of store.sessions.values()) {
      if (s.token === hashed) {
        if (new Date(s.expires_at).getTime() < Date.now()) {
          store.sessions.delete(s.id);
          return null;
        }
        return s;
      }
    }
    return null;
  },

  invalidate(rawToken: string): void {
    const hashed = hashToken(rawToken);
    for (const [id, s] of store.sessions.entries()) {
      if (s.token === hashed) {
        store.sessions.delete(id);
        return;
      }
    }
  },

  invalidateAllForUser(userId: string): void {
    for (const [id, s] of store.sessions.entries()) {
      if (s.user_id === userId) store.sessions.delete(id);
    }
  },

  cleanupExpired(): number {
    let removed = 0;
    const nowMs = Date.now();
    for (const [id, s] of store.sessions.entries()) {
      if (new Date(s.expires_at).getTime() < nowMs) {
        store.sessions.delete(id);
        removed++;
      }
    }
    return removed;
  },
};
