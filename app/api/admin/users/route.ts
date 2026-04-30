import { NextRequest } from "next/server";
import { requireRole } from "@/lib/auth/session";
import { usersRepo, toPublicUser } from "@/lib/db/users";
import { jsonOk, handleApiError } from "@/lib/api-utils";
import type { UserRole, UserStatus } from "@/lib/types";

export async function GET(req: NextRequest) {
  try {
    requireRole(["admin", "super_admin", "moderator"]);
    const url = new URL(req.url);
    const q = url.searchParams.get("q") ?? undefined;
    const status = (url.searchParams.get("status") as UserStatus | null) ?? undefined;
    const role = (url.searchParams.get("role") as UserRole | null) ?? undefined;
    const page = Number(url.searchParams.get("page") ?? "1");

    const { rows, total } = usersRepo.list({ q, status, role, page, pageSize: 20 });
    return jsonOk({ rows: rows.map(toPublicUser), total, page });
  } catch (err) {
    return handleApiError(err);
  }
}
