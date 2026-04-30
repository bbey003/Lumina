import { NextRequest } from "next/server";
import { forgotPasswordSchema } from "@/lib/validation";
import { usersRepo } from "@/lib/db/users";
import { tokensRepo } from "@/lib/db/tokens";
import { auditRepo } from "@/lib/db/audit";
import { sendEmail, resetPasswordEmail } from "@/lib/email";
import { jsonOk, handleApiError, checkRateLimit, getClientIp } from "@/lib/api-utils";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`forgot:${ip}`, 5, 60 * 60 * 1000);
    if (!rl.allowed) {
      // Return generic success to avoid revealing rate-limit state
      return jsonOk({ message: "If an account with that email exists, a reset link has been sent." });
    }

    const body = await req.json();
    const data = forgotPasswordSchema.parse(body);
    const user = usersRepo.findByEmail(data.email);

    // Always return success to prevent email enumeration
    if (user) {
      const { rawToken } = tokensRepo.createPasswordReset(user.id);
      const tpl = resetPasswordEmail(rawToken);
      void sendEmail({ to: user.email, subject: tpl.subject, html: tpl.html, text: tpl.text });
      auditRepo.log({
        actor_id: user.id,
        action: "auth.password_reset.requested",
        target_type: "user",
        target_id: user.id,
        ip_address: ip,
      });
    }

    return jsonOk({ message: "If an account with that email exists, a reset link has been sent." });
  } catch (err) {
    return handleApiError(err);
  }
}
