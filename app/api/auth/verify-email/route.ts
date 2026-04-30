import { NextRequest } from "next/server";
import { usersRepo } from "@/lib/db/users";
import { tokensRepo } from "@/lib/db/tokens";
import { auditRepo } from "@/lib/db/audit";
import { jsonOk, jsonError, handleApiError, getClientIp } from "@/lib/api-utils";

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const token = url.searchParams.get("token");
    if (!token) return jsonError("Verification token is required.", 400);

    const tok = tokensRepo.findValidEmailVerification(token);
    if (!tok) {
      return jsonError("This verification link has expired or is invalid.", 400);
    }
    const user = usersRepo.findById(tok.user_id);
    if (!user) return jsonError("Account not found.", 404);

    if (user.email_verified_at) {
      tokensRepo.consumeEmailVerification(tok.id);
      return jsonOk({ message: "Your email is already verified.", alreadyVerified: true });
    }

    usersRepo.update(user.id, { email_verified_at: new Date().toISOString() });
    tokensRepo.consumeEmailVerification(tok.id);

    auditRepo.log({
      actor_id: user.id,
      action: "auth.email_verified",
      target_type: "user",
      target_id: user.id,
      ip_address: getClientIp(req),
    });

    return jsonOk({ message: "Email verified.", alreadyVerified: false });
  } catch (err) {
    return handleApiError(err);
  }
}
