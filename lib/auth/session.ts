import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { env } from "../env";
import { sessionsRepo } from "../db/sessions";
import { usersRepo } from "../db/users";
import type { User, UserRole } from "../types";

export const COOKIE_NAME = env.SESSION_COOKIE_NAME;
const COOKIE_MAX_AGE = 30 * 24 * 60 * 60; // 30 days

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, env.BCRYPT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  // Always run bcrypt.compare even for non-existent users to prevent timing attacks.
  // Caller passes a dummy hash if user doesn't exist.
  try {
    return await bcrypt.compare(password, hash);
  } catch {
    return false;
  }
}

const DUMMY_HASH = "$2a$10$abcdefghijklmnopqrstuuQ4y.kJ8b8/jD3wG2vYXNzD/ZP/yvVqbu";
export const TIMING_SAFE_DUMMY_HASH = DUMMY_HASH;

export function setSessionCookie(rawToken: string): void {
  cookies().set(COOKIE_NAME, rawToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: COOKIE_MAX_AGE,
    path: "/",
  });
}

export function clearSessionCookie(): void {
  cookies().delete(COOKIE_NAME);
}

export function getSessionToken(): string | null {
  return cookies().get(COOKIE_NAME)?.value ?? null;
}

/**
 * Get the currently authenticated user from the session cookie.
 * Returns null for unauthenticated requests.
 */
export function getCurrentUser(): User | null {
  const token = getSessionToken();
  if (!token) return null;
  const session = sessionsRepo.findByToken(token);
  if (!session) return null;
  const user = usersRepo.findById(session.user_id);
  if (!user) return null;
  if (user.status === "suspended") return null;
  return user;
}

export function requireAuth(): User {
  const u = getCurrentUser();
  if (!u) throw new AuthError("Authentication required", 401);
  return u;
}

export function requireRole(roles: UserRole[]): User {
  const u = requireAuth();
  if (!roles.includes(u.role)) throw new AuthError("Forbidden", 403);
  return u;
}

export function isAdmin(user: User | null): boolean {
  return !!user && (user.role === "admin" || user.role === "super_admin");
}

export function isSuperAdmin(user: User | null): boolean {
  return !!user && user.role === "super_admin";
}

export function canModerate(user: User | null): boolean {
  return !!user && (user.role === "moderator" || user.role === "admin" || user.role === "super_admin");
}

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}
