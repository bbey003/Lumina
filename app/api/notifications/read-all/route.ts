import { requireAuth } from "@/lib/auth/session";
import { notificationsRepo } from "@/lib/db/notifications";
import { jsonOk, handleApiError } from "@/lib/api-utils";

export async function POST() {
  try {
    const user = requireAuth();
    const count = notificationsRepo.markAllRead(user.id);
    return jsonOk({ marked: count });
  } catch (err) {
    return handleApiError(err);
  }
}
