import { requireRole } from "@/lib/auth/session";
import { usersRepo } from "@/lib/db/users";
import { subscriptionsRepo, invoicesRepo } from "@/lib/db/billing";
import { jsonOk, handleApiError } from "@/lib/api-utils";

export async function GET() {
  try {
    requireRole(["admin", "super_admin", "moderator"]);
    const totalUsers = usersRepo.count();
    const activeUsers = usersRepo.countByStatus("active");
    const suspendedUsers = usersRepo.countByStatus("suspended");
    const activeSubs = subscriptionsRepo.countActive();
    const revenueCents = invoicesRepo.totalRevenueCents();
    const revenueByDay = invoicesRepo.revenueByDay(30);
    const activeToday = usersRepo.activeToday();

    return jsonOk({
      totals: {
        users: totalUsers,
        active_users: activeUsers,
        suspended_users: suspendedUsers,
        active_subscriptions: activeSubs,
        revenue_cents: revenueCents,
        active_today: activeToday,
      },
      revenueByDay,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
