import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { notificationsRepo } from "@/lib/db/notifications";
import { jsonOk, jsonError, handleApiError } from "@/lib/api-utils";

interface Ctx {
  params: { id: string };
}

export async function PATCH(_req: NextRequest, { params }: Ctx) {
  try {
    const user = requireAuth();
    const ok = notificationsRepo.markRead(params.id, user.id);
    if (!ok) return jsonError("Notification not found.", 404);
    return jsonOk({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  try {
    const user = requireAuth();
    const ok = notificationsRepo.dismiss(params.id, user.id);
    if (!ok) return jsonError("Notification not found.", 404);
    return jsonOk({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
