import { env, isMockMode } from "./env";

interface EmailParams {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export async function sendEmail(params: EmailParams): Promise<{ ok: boolean; mocked: boolean }> {
  if (isMockMode.email) {
    console.log("[Email • mock mode]", {
      to: params.to,
      subject: params.subject,
      preview: params.text ?? params.html.replace(/<[^>]+>/g, "").slice(0, 200),
    });
    return { ok: true, mocked: true };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: env.EMAIL_FROM,
        to: params.to,
        subject: params.subject,
        html: params.html,
        text: params.text,
      }),
    });
    if (!res.ok) {
      console.error("[Email] Resend failed:", await res.text());
      return { ok: false, mocked: false };
    }
    return { ok: true, mocked: false };
  } catch (err) {
    console.error("[Email] error:", err);
    return { ok: false, mocked: false };
  }
}

// Email templates
export function verificationEmail(token: string): { subject: string; html: string; text: string } {
  const url = `${env.NEXT_PUBLIC_APP_URL}/verify-email?token=${token}`;
  return {
    subject: "Verify your Lumina email address",
    text: `Welcome to Lumina! Verify your email: ${url}`,
    html: `
      <div style="font-family:system-ui,sans-serif;max-width:520px;margin:0 auto;padding:32px 24px;color:#0a0a0f">
        <h1 style="font-size:24px;margin:0 0 16px">Welcome to Lumina</h1>
        <p style="color:#444;line-height:1.6">Click below to verify your email and activate your account.</p>
        <a href="${url}" style="display:inline-block;background:#4B0082;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;margin:16px 0">Verify email</a>
        <p style="color:#888;font-size:13px;margin-top:24px">This link expires in 24 hours.</p>
      </div>`,
  };
}

export function resetPasswordEmail(token: string): { subject: string; html: string; text: string } {
  const url = `${env.NEXT_PUBLIC_APP_URL}/reset-password?token=${token}`;
  return {
    subject: "Reset your Lumina password",
    text: `Reset your password: ${url}`,
    html: `
      <div style="font-family:system-ui,sans-serif;max-width:520px;margin:0 auto;padding:32px 24px;color:#0a0a0f">
        <h1 style="font-size:24px;margin:0 0 16px">Reset your password</h1>
        <p style="color:#444;line-height:1.6">Click below to set a new password. If you didn't request this, you can safely ignore this email.</p>
        <a href="${url}" style="display:inline-block;background:#4B0082;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;margin:16px 0">Reset password</a>
        <p style="color:#888;font-size:13px;margin-top:24px">This link expires in 1 hour.</p>
      </div>`,
  };
}
