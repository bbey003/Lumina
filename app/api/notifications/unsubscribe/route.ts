import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth/session";
import { pushSubsRepo } from "@/lib/db/notifications";
import { jsonOk, handleApiError } from "@/lib/api-utils";

const schema = z.object({ endpoint: z.string().url() });

export async function POST(req: NextRequest) {
  try {
    requireAuth();
    const body = await req.json();
    const { endpoint } = schema.parse(body);
    const removed = pushSubsRepo.removeByEndpoint(endpoint);
    return jsonOk({ removed });
  } catch (err) {
    return handleApiError(err);
  }
}
