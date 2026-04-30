import { NextRequest } from "next/server";
import { requireRole } from "@/lib/auth/session";
import { usersRepo, toPublicUser } from "@/lib/db/users";
import { sessionsRepo } from "@/lib/db/sessions";
import { auditRepo } from "@/lib/db/audit";
import { adminUserStatusSchema } from "@/lib/validation";
import { jsonOk, jsonError, handleApiError, getClientIp } from "@/lib/api-utils";

interface Ctx {
  params: { id: string };
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  try {
    const actor = requireRole(["admin", "super_admin"]);
    const body = await req.json();
    const data = adminUserStatusSchema.parse(body);

    const target = usersRepo.findById(params.id);
    if (!target) return jsonError("User not found.", 404);
    if (target.id === actor.id) return jsonError("You cannot suspend your own account.", 400);

    const before = { status: target.status };
    const updated = usersRepo.update(target.id, { status: data.status });
    if (!updated) throw new Error("Failed to update user");

    if (data.status === "suspended") {
      sessionsRepo.invalidateAllForUser(target.id);
    }

    auditRepo.log({
      actor_id: actor.id,
      action: `admin.user.status.${data.status}`,
      target_type: "user",
      target_id: target.id,
      before_state: before,
      after_state: { status: data.status },
      ip_address: getClientIp(req),
      metadata: { reason: data.reason ?? null },
    });

    return jsonOk({ user: toPublicUser(updated) });
  } catch (err) {
    return handleApiError(err);
  }
}
