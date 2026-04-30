import { requireAuth } from "@/lib/auth/session";
import { notificationsRepo } from "@/lib/db/notifications";
import { jsonOk, handleApiError } from "@/lib/api-utils";

export async function GET() {
  try {
    const user = requireAuth();
    return jsonOk({ count: notificationsRepo.unreadCount(user.id) });
  } catch (err) {
    return handleApiError(err);
  }
}
