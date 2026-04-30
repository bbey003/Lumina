import { NextRequest } from "next/server";
import { requireRole } from "@/lib/auth/session";
import { usersRepo, toPublicUser } from "@/lib/db/users";
import { auditRepo } from "@/lib/db/audit";
import { jsonError, handleApiError } from "@/lib/api-utils";

interface Ctx {
  params: { type: string };
}

function toCsv(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return "";
  const headers = Object.keys(rows[0]);
  const escape = (v: unknown): string => {
    if (v === null || v === undefined) return "";
    const s = String(v).replace(/"/g, '""');
    return /[",\n]/.test(s) ? `"${s}"` : s;
  };
  return [
    headers.join(","),
    ...rows.map((r) => headers.map((h) => escape(r[h])).join(",")),
  ].join("\n");
}

export async function GET(_req: NextRequest, { params }: Ctx) {
  try {
    requireRole(["admin", "super_admin"]);
    if (params.type === "users") {
      const { rows } = usersRepo.list({ pageSize: 10000 });
      const csv = toCsv(rows.map(toPublicUser) as unknown as Record<string, unknown>[]);
      return new Response(csv, {
        headers: {
          "content-type": "text/csv",
          "content-disposition": `attachment; filename="users-${Date.now()}.csv"`,
        },
      });
    }
    if (params.type === "audit") {
      const { rows } = auditRepo.list({ pageSize: 10000 });
      const csv = toCsv(rows as unknown as Record<string, unknown>[]);
      return new Response(csv, {
        headers: {
          "content-type": "text/csv",
          "content-disposition": `attachment; filename="audit-${Date.now()}.csv"`,
        },
      });
    }
    return jsonError("Unknown export type.", 400);
  } catch (err) {
    return handleApiError(err);
  }
}
