import { NextRequest } from "next/server";
import { requireRole } from "@/lib/auth/session";
import { usersRepo, toPublicUser } from "@/lib/db/users";
import { sessionsRepo } from "@/lib/db/sessions";
import { auditRepo } from "@/lib/db/audit";
import { subscriptionsRepo, invoicesRepo } from "@/lib/db/billing";
import { jsonOk, jsonError, handleApiError, getClientIp } from "@/lib/api-utils";

interface Ctx {
  params: { id: string };
}

export async function GET(_req: NextRequest, { params }: Ctx) {
  try {
    requireRole(["admin", "super_admin", "moderator"]);
    const u = usersRepo.findById(params.id);
    if (!u) return jsonError("User not found.", 404);
    return jsonOk({
      user: toPublicUser(u),
      subscription: subscriptionsRepo.getActiveForUser(u.id),
      invoices: invoicesRepo.listForUser(u.id),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
  try {
    const actor = requireRole(["super_admin"]);
    const target = usersRepo.findById(params.id);
    if (!target) return jsonError("User not found.", 404);
    if (target.id === actor.id) return jsonError("You cannot delete your own account.", 400);

    sessionsRepo.invalidateAllForUser(target.id);
    usersRepo.delete(target.id);

    auditRepo.log({
      actor_id: actor.id,
      action: "admin.user.deleted",
      target_type: "user",
      target_id: target.id,
      before_state: { email: target.email, role: target.role },
      ip_address: getClientIp(req),
    });

    return jsonOk({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
