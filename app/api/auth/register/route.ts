import { NextRequest } from "next/server";
import { registerSchema } from "@/lib/validation";
import { usersRepo } from "@/lib/db/users";
import { tokensRepo } from "@/lib/db/tokens";
import { sessionsRepo } from "@/lib/db/sessions";
import { auditRepo } from "@/lib/db/audit";
import { hashPassword, setSessionCookie } from "@/lib/auth/session";
import { sendEmail, verificationEmail } from "@/lib/email";
import { jsonOk, jsonError, handleApiError, checkRateLimit, getClientIp } from "@/lib/api-utils";
import { toPublicUser } from "@/lib/db/users";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`register:${ip}`, 10, 60 * 60 * 1000);
    if (!rl.allowed) {
      return jsonError("Too many registration attempts. Try again later.", 429);
    }

    const body = await req.json();
    const data = registerSchema.parse(body);

    const existing = usersRepo.findByEmail(data.email);
    if (existing) {
      return jsonError("An account with this email already exists.", 409);
    }

    const passwordHash = await hashPassword(data.password);
    const user = usersRepo.create({
      email: data.email,
      password_hash: passwordHash,
      display_name: data.displayName,
      role: "user",
      status: "active",
    });

    // Create email verification token + send email
    const { rawToken } = tokensRepo.createEmailVerification(user.id);
    const tpl = verificationEmail(rawToken);
    void sendEmail({ to: user.email, subject: tpl.subject, html: tpl.html, text: tpl.text });

    // Create session immediately (logged in but unverified)
    const { rawToken: sessionToken } = sessionsRepo.create({
      user_id: user.id,
      ip_address: ip,
      user_agent: req.headers.get("user-agent") ?? null,
    });
    setSessionCookie(sessionToken);

    auditRepo.log({
      actor_id: user.id,
      action: "user.register",
      target_type: "user",
      target_id: user.id,
      ip_address: ip,
    });

    return jsonOk({ user: toPublicUser(user) }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
