/**
 * In-memory data store. Used as a working fallback when Supabase env vars
 * are not configured. State is process-local and resets on server restart.
 *
 * In production, replace each method body with a Supabase query while keeping
 * the same return contract.
 */

import { randomUUID, createHash } from "crypto";
import type {
  AdminNote,
  AuditLog,
  ConsentRecord,
  DataDeletionRequest,
  EmailVerification,
  Invoice,
  Notification,
  NotificationPreference,
  NotificationType,
  PasswordResetToken,
  PushSubscription,
  Session,
  Subscription,
  Transaction,
  User,
} from "../types";

interface Store {
  users: Map<string, User>;
  sessions: Map<string, Session>;
  passwordResetTokens: Map<string, PasswordResetToken>;
  emailVerifications: Map<string, EmailVerification>;
  auditLogs: AuditLog[];
  adminNotes: AdminNote[];
  notifications: Map<string, Notification>;
  notificationPreferences: Map<string, NotificationPreference>;
  pushSubscriptions: Map<string, PushSubscription>;
  subscriptions: Map<string, Subscription>;
  invoices: Map<string, Invoice>;
  transactions: Transaction[];
  consentRecords: ConsentRecord[];
  dataDeletionRequests: DataDeletionRequest[];
}

// Persist across hot-reloads in dev
const globalStore = globalThis as unknown as { __luminaStore?: Store };

function createStore(): Store {
  return {
    users: new Map(),
    sessions: new Map(),
    passwordResetTokens: new Map(),
    emailVerifications: new Map(),
    auditLogs: [],
    adminNotes: [],
    notifications: new Map(),
    notificationPreferences: new Map(),
    pushSubscriptions: new Map(),
    subscriptions: new Map(),
    invoices: new Map(),
    transactions: [],
    consentRecords: [],
    dataDeletionRequests: [],
  };
}

export const store: Store = globalStore.__luminaStore ?? createStore();
if (!globalStore.__luminaStore) {
  globalStore.__luminaStore = store;
  void seedDemoData();
}

export function uid(): string {
  return randomUUID();
}

export function now(): string {
  return new Date().toISOString();
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

// ──────────────────────────────────────────────
// Seed demo data — admin user + a regular user
// ──────────────────────────────────────────────
async function seedDemoData() {
  const bcrypt = await import("bcryptjs");
  const adminId = uid();
  const userId = uid();
  const modId = uid();

  // Pre-hash demo passwords with cost 4 so seed is fast
  const adminHash = await bcrypt.hash("Admin123!", 4);
  const userHash = await bcrypt.hash("Demo1234!", 4);
  const modHash = await bcrypt.hash("Mod12345!", 4);

  const admin: User = {
    id: adminId,
    email: "admin@lumina.app",
    display_name: "Lumina Admin",
    avatar_url: null,
    role: "super_admin",
    status: "active",
    password_hash: adminHash,
    email_verified_at: now(),
    last_sign_in_at: null,
    stripe_customer_id: null,
    created_at: now(),
    updated_at: now(),
  };

  const user: User = {
    id: userId,
    email: "demo@lumina.app",
    display_name: "Demo User",
    avatar_url: null,
    role: "user",
    status: "active",
    password_hash: userHash,
    email_verified_at: now(),
    last_sign_in_at: null,
    stripe_customer_id: null,
    created_at: now(),
    updated_at: now(),
  };

  const moderator: User = {
    id: modId,
    email: "mod@lumina.app",
    display_name: "Moderator",
    avatar_url: null,
    role: "moderator",
    status: "active",
    password_hash: modHash,
    email_verified_at: now(),
    last_sign_in_at: null,
    stripe_customer_id: null,
    created_at: now(),
    updated_at: now(),
  };

  store.users.set(admin.id, admin);
  store.users.set(user.id, user);
  store.users.set(moderator.id, moderator);

  // Seed welcome notifications for the demo user
  const types: NotificationType[] = [
    "system_alert",
    "new_message",
    "payment_received",
    "follow",
  ];
  types.forEach((type, i) => {
    const n: Notification = {
      id: uid(),
      user_id: userId,
      type,
      title: notifTitle(type),
      body: notifBody(type),
      action_url: "/dashboard",
      image_url: null,
      data: null,
      is_read: i > 1,
      read_at: i > 1 ? now() : null,
      is_dismissed: false,
      created_at: new Date(Date.now() - i * 1000 * 60 * 30).toISOString(),
    };
    store.notifications.set(n.id, n);
  });

  // Seed an active free subscription for demo user
  const sub: Subscription = {
    id: uid(),
    user_id: userId,
    stripe_subscription_id: `mock_sub_${userId.slice(0, 8)}`,
    stripe_customer_id: `mock_cus_${userId.slice(0, 8)}`,
    plan_name: "free",
    status: "active",
    current_period_start: now(),
    current_period_end: new Date(Date.now() + 30 * 86400000).toISOString(),
    cancel_at_period_end: false,
    cancelled_at: null,
    created_at: now(),
  };
  store.subscriptions.set(sub.id, sub);

  // Seed mock invoices spread across last 30 days for revenue chart
  for (let i = 0; i < 30; i++) {
    if (i % 3 === 0) continue; // skip some days for variety
    const day = new Date(Date.now() - i * 86400000);
    const invCount = 1 + (i % 3);
    for (let j = 0; j < invCount; j++) {
      const amount = (1900 + (i * j * 17) % 3000);
      const inv: Invoice = {
        id: uid(),
        user_id: userId,
        stripe_invoice_id: `mock_inv_${i}_${j}`,
        amount_paid: amount,
        amount_due: amount,
        currency: "usd",
        status: "paid",
        hosted_invoice_url: null,
        period_start: new Date(day.getTime() - 30 * 86400000).toISOString(),
        period_end: day.toISOString(),
        created_at: day.toISOString(),
      };
      store.invoices.set(inv.id, inv);
    }
  }
}

function notifTitle(t: NotificationType): string {
  const titles: Record<NotificationType, string> = {
    new_message: "New message",
    booking_confirmed: "Booking confirmed",
    booking_cancelled: "Booking cancelled",
    payment_received: "Payment received",
    review_received: "New review",
    mention: "You were mentioned",
    follow: "New follower",
    system_alert: "Welcome to Lumina",
  };
  return titles[t];
}

function notifBody(t: NotificationType): string {
  const bodies: Record<NotificationType, string> = {
    new_message: "You have a new message in your inbox.",
    booking_confirmed: "Your booking has been confirmed.",
    booking_cancelled: "Your booking was cancelled.",
    payment_received: "We received your payment. Thank you!",
    review_received: "Someone left you a new review.",
    mention: "Someone mentioned you in a thread.",
    follow: "Someone started following your work.",
    system_alert: "Your workspace is ready. Explore the demo to get started.",
  };
  return bodies[t];
}
