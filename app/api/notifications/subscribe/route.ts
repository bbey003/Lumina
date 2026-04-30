import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth/session";
import { pushSubsRepo } from "@/lib/db/notifications";
import { jsonOk, handleApiError } from "@/lib/api-utils";

const schema = z.object({
  endpoint: z.string().url(),
  keys: z.object({
    p256dh: z.string().min(1),
    auth: z.string().min(1),
  }),
});

export async function POST(req: NextRequest) {
  try {
    const user = requireAuth();
    const body = await req.json();
    const data = schema.parse(body);
    const sub = pushSubsRepo.upsert({
      user_id: user.id,
      endpoint: data.endpoint,
      p256dh: data.keys.p256dh,
      auth: data.keys.auth,
    });
    return jsonOk({ subscription: sub });
  } catch (err) {
    return handleApiError(err);
  }
}
