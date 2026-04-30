import { getCurrentUser } from "@/lib/auth/session";
import { toPublicUser } from "@/lib/db/users";
import { subscriptionsRepo } from "@/lib/db/billing";
import { jsonOk, handleApiError } from "@/lib/api-utils";

export async function GET() {
  try {
    const user = getCurrentUser();
    if (!user) return jsonOk({ user: null, subscription: null });
    const sub = subscriptionsRepo.getActiveForUser(user.id);
    return jsonOk({ user: toPublicUser(user), subscription: sub });
  } catch (err) {
    return handleApiError(err);
  }
}
