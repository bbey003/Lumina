import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AuthError } from "./auth/session";

export function jsonOk<T>(data: T, status = 200): NextResponse {
  return NextResponse.json({ ok: true, data }, { status });
}

export function jsonError(message: string, status = 400, details?: unknown): NextResponse {
  return NextResponse.json({ ok: false, error: message, details }, { status });
}

export function handleApiError(err: unknown): NextResponse {
  if (err instanceof AuthError) {
    return jsonError(err.message, err.status);
  }
  if (err instanceof ZodError) {
    return jsonError("Validation failed", 422, err.flatten().fieldErrors);
  }
  if (err instanceof Error) {
    console.error("[API error]", err);
    return jsonError(err.message, 500);
  }
  console.error("[API unknown error]", err);
  return jsonError("Internal server error", 500);
}

// ── Simple in-memory rate limiter ──
type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

export function checkRateLimit(key: string, max: number, windowMs: number): { allowed: boolean; remaining: number; retryAfterMs: number } {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: max - 1, retryAfterMs: 0 };
  }
  if (b.count >= max) {
    return { allowed: false, remaining: 0, retryAfterMs: b.resetAt - now };
  }
  b.count++;
  return { allowed: true, remaining: max - b.count, retryAfterMs: 0 };
}

export function getClientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}
