import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { notificationsRepo } from "@/lib/db/notifications";
import { jsonOk, handleApiError } from "@/lib/api-utils";
import type { NotificationType } from "@/lib/types";

export async function GET(req: NextRequest) {
  try {
    const user = requireAuth();
    const url = new URL(req.url);
    const page = Number(url.searchParams.get("page") ?? "1");
    const type = url.searchParams.get("type") as NotificationType | null;

    const result = notificationsRepo.list(user.id, {
      page,
      pageSize: 20,
      type: type ?? undefined,
    });

    return jsonOk(result);
  } catch (err) {
    return handleApiError(err);
  }
}
