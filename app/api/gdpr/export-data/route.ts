import { requireAuth } from "@/lib/auth/session";
import { usersRepo, toPublicUser } from "@/lib/db/users";
import { notificationsRepo } from "@/lib/db/notifications";
import { subscriptionsRepo, invoicesRepo, transactionsRepo } from "@/lib/db/billing";
import { consentRepo } from "@/lib/db/gdpr";
import { handleApiError } from "@/lib/api-utils";

export async function GET() {
  try {
    const user = requireAuth();
    const subscriptions = subscriptionsRepo.listForUser(user.id);
    const invoices = invoicesRepo.listForUser(user.id);
    const transactions = transactionsRepo.listForUser(user.id);
    const { rows: notifs } = notificationsRepo.list(user.id, { page: 1, pageSize: 1000 });
    const consents = consentRepo.listForUser(user.id);

    const payload = {
      exported_at: new Date().toISOString(),
      user: toPublicUser(user),
      subscriptions,
      invoices,
      transactions,
      notifications: notifs,
      consents,
    };

    return new Response(JSON.stringify(payload, null, 2), {
      headers: {
        "content-type": "application/json",
        "content-disposition": `attachment; filename="lumina-export-${user.id}.json"`,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
