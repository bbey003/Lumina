import { NextRequest } from "next/server";
import { z } from "zod";
import { consentRepo } from "@/lib/db/gdpr";
import { getCurrentUser } from "@/lib/auth/session";
import { jsonOk, handleApiError, getClientIp } from "@/lib/api-utils";

const schema = z.object({
  necessary: z.literal(true),
  analytics: z.boolean(),
  marketing: z.boolean(),
});

const CONSENT_VERSION = "1.0";

export async function POST(req: NextRequest) {
  try {
    const user = getCurrentUser();
    const body = await req.json();
    const data = schema.parse(body);
    const ip = getClientIp(req);

    const grantedNow = new Date().toISOString();
    consentRepo.record({
      user_id: user?.id ?? null,
      consent_type: "necessary",
      granted_at: grantedNow,
      revoked_at: null,
      ip_address: ip,
      consent_version: CONSENT_VERSION,
    });
    consentRepo.record({
      user_id: user?.id ?? null,
      consent_type: "analytics",
      granted_at: data.analytics ? grantedNow : null,
      revoked_at: data.analytics ? null : grantedNow,
      ip_address: ip,
      consent_version: CONSENT_VERSION,
    });
    consentRepo.record({
      user_id: user?.id ?? null,
      consent_type: "marketing",
      granted_at: data.marketing ? grantedNow : null,
      revoked_at: data.marketing ? null : grantedNow,
      ip_address: ip,
      consent_version: CONSENT_VERSION,
    });
    return jsonOk({ recorded: true });
  } catch (err) {
    return handleApiError(err);
  }
}
