// Core domain types — kept consistent with mock store and any future Supabase schema

export type UserRole = "user" | "admin" | "moderator" | "super_admin";
export type UserStatus = "active" | "suspended" | "pending";
export type SubscriptionStatus =
  | "active"
  | "cancelled"
  | "past_due"
  | "trialing"
  | "incomplete"
  | "none";
export type PlanName = "free" | "pro" | "team";

export type NotificationType =
  | "new_message"
  | "booking_confirmed"
  | "booking_cancelled"
  | "payment_received"
  | "review_received"
  | "mention"
  | "follow"
  | "system_alert";

export interface User {
  id: string;
  email: string;
  display_name: string;
  avatar_url: string | null;
  role: UserRole;
  status: UserStatus;
  password_hash: string;
  email_verified_at: string | null;
  last_sign_in_at: string | null;
  stripe_customer_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface PublicUser {
  id: string;
  email: string;
  display_name: string;
  avatar_url: string | null;
  role: UserRole;
  status: UserStatus;
  email_verified: boolean;
  created_at: string;
}

export interface Session {
  id: string;
  user_id: string;
  token: string;
  expires_at: string;
  ip_address: string | null;
  user_agent: string | null;
  is_impersonation: boolean;
  impersonator_id: string | null;
  created_at: string;
}

export interface PasswordResetToken {
  id: string;
  user_id: string;
  token: string;
  expires_at: string;
  used_at: string | null;
}

export interface EmailVerification {
  id: string;
  user_id: string;
  token: string;
  expires_at: string;
}

export interface AuditLog {
  id: string;
  actor_id: string | null;
  action: string;
  target_type: string;
  target_id: string;
  before_state: Record<string, unknown> | null;
  after_state: Record<string, unknown> | null;
  ip_address: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export interface AdminNote {
  id: string;
  target_type: string;
  target_id: string;
  admin_id: string;
  content: string;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  body: string;
  action_url: string | null;
  image_url: string | null;
  data: Record<string, unknown> | null;
  is_read: boolean;
  read_at: string | null;
  is_dismissed: boolean;
  created_at: string;
}

export interface NotificationPreference {
  id: string;
  user_id: string;
  type: NotificationType;
  email_enabled: boolean;
  push_enabled: boolean;
  in_app_enabled: boolean;
}

export interface PushSubscription {
  id: string;
  user_id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  created_at: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  stripe_subscription_id: string;
  stripe_customer_id: string;
  plan_name: PlanName;
  status: SubscriptionStatus;
  current_period_start: string;
  current_period_end: string;
  cancel_at_period_end: boolean;
  cancelled_at: string | null;
  created_at: string;
}

export interface Invoice {
  id: string;
  user_id: string;
  stripe_invoice_id: string;
  amount_paid: number;
  amount_due: number;
  currency: string;
  status: "paid" | "open" | "void" | "uncollectible";
  hosted_invoice_url: string | null;
  period_start: string;
  period_end: string;
  created_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  payment_intent_id: string | null;
  type: "charge" | "refund";
  amount_cents: number;
  fee_cents: number;
  net_cents: number;
  description: string;
  stripe_charge_id: string | null;
  stripe_refund_id: string | null;
  created_at: string;
}

export interface ConsentRecord {
  id: string;
  user_id: string | null;
  consent_type: "necessary" | "analytics" | "marketing";
  granted_at: string | null;
  revoked_at: string | null;
  ip_address: string | null;
  consent_version: string;
}

export interface DataDeletionRequest {
  id: string;
  user_id: string;
  requested_at: string;
  completed_at: string | null;
  status: "pending" | "in_progress" | "completed";
  deletion_scope: string;
}
