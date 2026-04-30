import { NextRequest } from "next/server";
import { updateProfileSchema } from "@/lib/validation";
import { usersRepo, toPublicUser } from "@/lib/db/users";
import { auditRepo } from "@/lib/db/audit";
import { requireAuth } from "@/lib/auth/session";
import { jsonOk, handleApiError, getClientIp } from "@/lib/api-utils";

export async function PATCH(req: NextRequest) {
  try {
    const user = requireAuth();
    const body = await req.json();
    const data = updateProfileSchema.parse(body);

    const updated = usersRepo.update(user.id, data);
    if (!updated) throw new Error("Failed to update profile");

    auditRepo.log({
      actor_id: user.id,
      action: "user.profile.updated",
      target_type: "user",
      target_id: user.id,
      before_state: { display_name: user.display_name, avatar_url: user.avatar_url },
      after_state: { display_name: updated.display_name, avatar_url: updated.avatar_url },
      ip_address: getClientIp(req),
    });

    return jsonOk({ user: toPublicUser(updated) });
  } catch (err) {
    return handleApiError(err);
  }
}
