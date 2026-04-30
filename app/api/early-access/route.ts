import { NextRequest } from "next/server";
import { earlyAccessSchema } from "@/lib/validation";
import { auditRepo } from "@/lib/db/audit";
import { jsonOk, handleApiError, checkRateLimit, getClientIp } from "@/lib/api-utils";
import { sendEmail } from "@/lib/email";
import { env } from "@/lib/env";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`early:${ip}`, 10, 60 * 60 * 1000);
    if (!rl.allowed) {
      return jsonOk({ message: "You're on the list. We'll be in touch." });
    }
    const body = await req.json();
    const data = earlyAccessSchema.parse(body);

    auditRepo.log({
      actor_id: null,
      action: "marketing.early_access.signup",
      target_type: "lead",
      target_id: data.email,
      ip_address: ip,
      metadata: { email: data.email },
    });

    void sendEmail({
      to: data.email,
      subject: "You're on the Lumina early-access list",
      html: `<div style="font-family:system-ui,sans-serif;max-width:520px;margin:0 auto;padding:32px;color:#0a0a0f">
        <h1>Welcome to Lumina</h1>
        <p>Thanks for joining the early-access list. We'll send you an invite as soon as your spot is ready.</p>
        <p style="color:#888;font-size:13px">If you didn't sign up, you can safely ignore this message.</p>
      </div>`,
      text: `Thanks for joining the Lumina early-access list. We'll be in touch.`,
    });

    void sendEmail({
      to: env.EMAIL_FROM,
      subject: `[Lead] ${data.email} joined early access`,
      html: `<p>New early-access signup: <b>${data.email}</b></p>`,
      text: `New early-access signup: ${data.email}`,
    });

    return jsonOk({ message: "You're on the list." });
  } catch (err) {
    return handleApiError(err);
  }
}
