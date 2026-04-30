import { NextRequest } from "next/server";
import { resetPasswordSchema } from "@/lib/validation";
import { usersRepo } from "@/lib/db/users";
import { tokensRepo } from "@/lib/db/tokens";
import { sessionsRepo } from "@/lib/db/sessions";
import { auditRepo } from "@/lib/db/audit";
import { hashPassword } from "@/lib/auth/session";
import { jsonOk, jsonError, handleApiError, getClientIp } from "@/lib/api-utils";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = resetPasswordSchema.parse(body);

    const tok = tokensRepo.findValidPasswordReset(data.token);
    if (!tok) {
      return jsonError("This reset link has expired or is invalid. Request a new one.", 400);
    }

    const user = usersRepo.findById(tok.user_id);
    if (!user) return jsonError("Account not found.", 404);

    const newHash = await hashPassword(data.password);
    usersRepo.update(user.id, { password_hash: newHash });
    tokensRepo.consumePasswordReset(tok.id);
    // Invalidate all existing sessions for security
    sessionsRepo.invalidateAllForUser(user.id);

    auditRepo.log({
      actor_id: user.id,
      action: "auth.password_reset.completed",
      target_type: "user",
      target_id: user.id,
      ip_address: getClientIp(req),
    });

    return jsonOk({ message: "Password reset successful. Please sign in with your new password." });
  } catch (err) {
    return handleApiError(err);
  }
}
