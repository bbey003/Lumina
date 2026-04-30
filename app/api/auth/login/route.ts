import { NextRequest } from "next/server";
import { loginSchema } from "@/lib/validation";
import { usersRepo, toPublicUser } from "@/lib/db/users";
import { sessionsRepo } from "@/lib/db/sessions";
import { auditRepo } from "@/lib/db/audit";
import { verifyPassword, setSessionCookie, TIMING_SAFE_DUMMY_HASH } from "@/lib/auth/session";
import { jsonOk, jsonError, handleApiError, checkRateLimit, getClientIp } from "@/lib/api-utils";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`login:${ip}`, 5, 15 * 60 * 1000);
    if (!rl.allowed) {
      return jsonError(
        "Too many login attempts. Please wait 15 minutes.",
        429
      );
    }

    const body = await req.json();
    const data = loginSchema.parse(body);

    const user = usersRepo.findByEmail(data.email);
    // Always run bcrypt to prevent timing attacks
    const ok = await verifyPassword(data.password, user?.password_hash ?? TIMING_SAFE_DUMMY_HASH);

    if (!user || !ok) {
      auditRepo.log({
        actor_id: user?.id ?? null,
        action: "auth.login.failed",
        target_type: "user",
        target_id: user?.id ?? data.email,
        ip_address: ip,
      });
      return jsonError("Invalid email or password.", 401);
    }

    if (user.status === "suspended") {
      return jsonError("Your account has been suspended. Contact support.", 403);
    }

    usersRepo.update(user.id, { last_sign_in_at: new Date().toISOString() });

    const { rawToken } = sessionsRepo.create({
      user_id: user.id,
      ip_address: ip,
      user_agent: req.headers.get("user-agent") ?? null,
    });
    setSessionCookie(rawToken);

    auditRepo.log({
      actor_id: user.id,
      action: "auth.login.success",
      target_type: "user",
      target_id: user.id,
      ip_address: ip,
    });

    return jsonOk({ user: toPublicUser(user) });
  } catch (err) {
    return handleApiError(err);
  }
}
