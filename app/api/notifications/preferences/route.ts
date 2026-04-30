import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth/session";
import { notificationPrefsRepo } from "@/lib/db/notifications";
import { notificationPrefSchema } from "@/lib/validation";
import { jsonOk, handleApiError } from "@/lib/api-utils";

export async function GET() {
  try {
    const user = requireAuth();
    return jsonOk({ preferences: notificationPrefsRepo.getForUser(user.id) });
  } catch (err) {
    return handleApiError(err);
  }
}

const putSchema = z.object({ preferences: z.array(notificationPrefSchema) });

export async function PUT(req: NextRequest) {
  try {
    const user = requireAuth();
    const body = await req.json();
    const data = putSchema.parse(body);
    const updated = data.preferences.map((p) =>
      notificationPrefsRepo.upsert({
        id: "",
        user_id: user.id,
        type: p.type,
        email_enabled: p.email_enabled,
        push_enabled: p.push_enabled,
        in_app_enabled: p.in_app_enabled,
      })
    );
    return jsonOk({ preferences: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
