import { NextRequest } from "next/server";
import { requireRole } from "@/lib/auth/session";
import { auditRepo } from "@/lib/db/audit";
import { jsonOk, handleApiError } from "@/lib/api-utils";

export async function GET(req: NextRequest) {
  try {
    requireRole(["admin", "super_admin"]);
    const url = new URL(req.url);
    const page = Number(url.searchParams.get("page") ?? "1");
    const action = url.searchParams.get("action") ?? undefined;
    const actor = url.searchParams.get("actor") ?? undefined;
    return jsonOk(auditRepo.list({ page, pageSize: 50, action, actor }));
  } catch (err) {
    return handleApiError(err);
  }
}
