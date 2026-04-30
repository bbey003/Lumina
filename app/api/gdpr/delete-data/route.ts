import { NextRequest } from "next/server";
import { requireAuth, clearSessionCookie, getSessionToken } from "@/lib/auth/session";
import { sessionsRepo } from "@/lib/db/sessions";
import { usersRepo } from "@/lib/db/users";
import { deletionRepo } from "@/lib/db/gdpr";
import { auditRepo } from "@/lib/db/audit";
import { jsonOk, handleApiError, getClientIp } from "@/lib/api-utils";

export async function POST(req: NextRequest) {
  try {
    const user = requireAuth();

    // Anonymise PII immediately, queue full delete request
    deletionRepo.create(user.id, "all_pii");
    usersRepo.update(user.id, {
      email: `deleted+${user.id.slice(0, 8)}@lumina.invalid`,
      display_name: "Deleted user",
      avatar_url: null,
      status: "suspended",
      email_verified_at: null,
    });
    sessionsRepo.invalidateAllForUser(user.id);
    const token = getSessionToken();
    if (token) sessionsRepo.invalidate(token);
    clearSessionCookie();

    auditRepo.log({
      actor_id: user.id,
      action: "gdpr.data_deletion.requested",
      target_type: "user",
      target_id: user.id,
      ip_address: getClientIp(req),
    });

    return jsonOk({ message: "Account deletion requested. PII anonymised; full deletion within 30 days." });
  } catch (err) {
    return handleApiError(err);
  }
}
