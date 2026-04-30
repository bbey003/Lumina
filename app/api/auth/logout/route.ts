import { NextRequest } from "next/server";
import { sessionsRepo } from "@/lib/db/sessions";
import { auditRepo } from "@/lib/db/audit";
import { clearSessionCookie, getCurrentUser, getSessionToken } from "@/lib/auth/session";
import { jsonOk, handleApiError, getClientIp } from "@/lib/api-utils";

export async function POST(req: NextRequest) {
  try {
    const user = getCurrentUser();
    const token = getSessionToken();
    if (token) sessionsRepo.invalidate(token);
    clearSessionCookie();

    if (user) {
      auditRepo.log({
        actor_id: user.id,
        action: "auth.logout",
        target_type: "user",
        target_id: user.id,
        ip_address: getClientIp(req),
      });
    }
    return jsonOk({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
