import { NextRequest } from "next/server";
import { contactSchema } from "@/lib/validation";
import { auditRepo } from "@/lib/db/audit";
import { sendEmail } from "@/lib/email";
import { env } from "@/lib/env";
import { jsonOk, handleApiError, checkRateLimit, getClientIp } from "@/lib/api-utils";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`contact:${ip}`, 5, 60 * 60 * 1000);
    if (!rl.allowed) {
      return jsonOk({ message: "Thanks for your message. We'll be in touch." });
    }
    const body = await req.json();
    const data = contactSchema.parse(body);

    auditRepo.log({
      actor_id: null,
      action: "marketing.contact.submitted",
      target_type: "contact",
      target_id: data.email,
      ip_address: ip,
      metadata: { name: data.name, email: data.email },
    });

    void sendEmail({
      to: env.EMAIL_FROM,
      subject: `[Contact] ${data.name} — ${data.email}`,
      html: `<div style="font-family:system-ui;padding:24px"><h2>${data.name}</h2><p>${data.email}</p><p>${data.message.replace(/\n/g, "<br>")}</p></div>`,
      text: `From ${data.name} <${data.email}>\n\n${data.message}`,
    });

    return jsonOk({ message: "Thanks — we'll be in touch within one business day." });
  } catch (err) {
    return handleApiError(err);
  }
}
