import { requireAuth } from "@/lib/auth/session";
import { subscriptionsRepo, invoicesRepo } from "@/lib/db/billing";
import { jsonOk, handleApiError } from "@/lib/api-utils";

export async function GET() {
  try {
    const user = requireAuth();
    const sub = subscriptionsRepo.getActiveForUser(user.id);
    const invoices = invoicesRepo.listForUser(user.id);
    return jsonOk({ subscription: sub, invoices });
  } catch (err) {
    return handleApiError(err);
  }
}
