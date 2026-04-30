import { randomBytes } from "crypto";
import { store, uid, now, hashToken } from "./store";
import type { EmailVerification, PasswordResetToken } from "../types";

const RESET_DURATION_MS = 60 * 60 * 1000; // 1 hour
const VERIFY_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours

export const tokensRepo = {
  // ── Password reset ──────────────────────
  createPasswordReset(userId: string): { rawToken: string } {
    const raw = randomBytes(32).toString("hex");
    const tok: PasswordResetToken = {
      id: uid(),
      user_id: userId,
      token: hashToken(raw),
      expires_at: new Date(Date.now() + RESET_DURATION_MS).toISOString(),
      used_at: null,
    };
    store.passwordResetTokens.set(tok.id, tok);
    return { rawToken: raw };
  },

  findValidPasswordReset(rawToken: string): PasswordResetToken | null {
    const hashed = hashToken(rawToken);
    for (const t of store.passwordResetTokens.values()) {
      if (t.token !== hashed) continue;
      if (t.used_at) return null;
      if (new Date(t.expires_at).getTime() < Date.now()) return null;
      return t;
    }
    return null;
  },

  consumePasswordReset(id: string): void {
    const t = store.passwordResetTokens.get(id);
    if (t) {
      t.used_at = now();
      store.passwordResetTokens.set(id, t);
    }
  },

  // ── Email verification ────────────────────
  createEmailVerification(userId: string): { rawToken: string } {
    const raw = randomBytes(32).toString("hex");
    const tok: EmailVerification = {
      id: uid(),
      user_id: userId,
      token: hashToken(raw),
      expires_at: new Date(Date.now() + VERIFY_DURATION_MS).toISOString(),
    };
    store.emailVerifications.set(tok.id, tok);
    return { rawToken: raw };
  },

  findValidEmailVerification(rawToken: string): EmailVerification | null {
    const hashed = hashToken(rawToken);
    for (const t of store.emailVerifications.values()) {
      if (t.token !== hashed) continue;
      if (new Date(t.expires_at).getTime() < Date.now()) return null;
      return t;
    }
    return null;
  },

  consumeEmailVerification(id: string): void {
    store.emailVerifications.delete(id);
  },

  cleanupExpired(): { resets: number; verifications: number } {
    const nowMs = Date.now();
    let resets = 0;
    let verifications = 0;
    for (const [id, t] of store.passwordResetTokens.entries()) {
      if (new Date(t.expires_at).getTime() < nowMs) {
        store.passwordResetTokens.delete(id);
        resets++;
      }
    }
    for (const [id, t] of store.emailVerifications.entries()) {
      if (new Date(t.expires_at).getTime() < nowMs) {
        store.emailVerifications.delete(id);
        verifications++;
      }
    }
    return { resets, verifications };
  },
};
