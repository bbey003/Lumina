import { z } from "zod";

// ── Auth ──
export const registerSchema = z
  .object({
    email: z.string().email("Enter a valid email"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Include at least one uppercase letter")
      .regex(/[a-z]/, "Include at least one lowercase letter")
      .regex(/[0-9]/, "Include at least one number"),
    confirmPassword: z.string(),
    displayName: z.string().min(2, "Display name must be at least 2 characters").max(60),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Enter a valid email"),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, "Reset token is required"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const updateProfileSchema = z.object({
  display_name: z.string().min(2).max(60).optional(),
  avatar_url: z.string().url().nullable().optional(),
});

// ── Contact form ──
export const contactSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email is required"),
  message: z.string().min(10, "Message must be at least 10 characters").max(2000),
  acceptedPrivacy: z.literal(true, {
    errorMap: () => ({ message: "You must accept the privacy policy" }),
  }),
});

// ── Notifications ──
export const notificationPrefSchema = z.object({
  type: z.enum([
    "new_message",
    "booking_confirmed",
    "booking_cancelled",
    "payment_received",
    "review_received",
    "mention",
    "follow",
    "system_alert",
  ]),
  email_enabled: z.boolean(),
  push_enabled: z.boolean(),
  in_app_enabled: z.boolean(),
});

// ── Billing ──
export const checkoutSchema = z.object({
  priceId: z.string().min(1, "Price ID required"),
  plan: z.enum(["pro", "team"]),
});

// ── Admin ──
export const adminUserStatusSchema = z.object({
  status: z.enum(["active", "suspended", "pending"]),
  reason: z.string().max(500).optional(),
});

// ── Demo / lead form ──
export const earlyAccessSchema = z.object({
  email: z.string().email("Enter a valid email"),
});

// ── GDPR Consent ──
export const consentSchema = z.object({
  necessary: z.literal(true), // always required
  analytics: z.boolean(),
  marketing: z.boolean(),
});
