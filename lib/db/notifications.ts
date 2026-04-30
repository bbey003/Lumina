import { store, uid, now } from "./store";
import type { Notification, NotificationPreference, NotificationType, PushSubscription } from "../types";

export const notificationsRepo = {
  list(userId: string, opts: { page?: number; pageSize?: number; type?: NotificationType } = {}): {
    rows: Notification[];
    total: number;
    unread: number;
  } {
    const all = Array.from(store.notifications.values())
      .filter((n) => n.user_id === userId && !n.is_dismissed)
      .filter((n) => (opts.type ? n.type === opts.type : true))
      .sort((a, b) => {
        if (a.is_read !== b.is_read) return a.is_read ? 1 : -1;
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
    const unread = all.filter((n) => !n.is_read).length;
    const page = Math.max(1, opts.page ?? 1);
    const pageSize = opts.pageSize ?? 20;
    const start = (page - 1) * pageSize;
    return { rows: all.slice(start, start + pageSize), total: all.length, unread };
  },

  unreadCount(userId: string): number {
    let c = 0;
    for (const n of store.notifications.values()) {
      if (n.user_id === userId && !n.is_read && !n.is_dismissed) c++;
    }
    return c;
  },

  create(input: {
    user_id: string;
    type: NotificationType;
    title: string;
    body: string;
    action_url?: string | null;
    image_url?: string | null;
    data?: Record<string, unknown> | null;
  }): Notification {
    const n: Notification = {
      id: uid(),
      user_id: input.user_id,
      type: input.type,
      title: input.title,
      body: input.body,
      action_url: input.action_url ?? null,
      image_url: input.image_url ?? null,
      data: input.data ?? null,
      is_read: false,
      read_at: null,
      is_dismissed: false,
      created_at: now(),
    };
    store.notifications.set(n.id, n);
    return n;
  },

  markRead(id: string, userId: string): boolean {
    const n = store.notifications.get(id);
    if (!n || n.user_id !== userId) return false;
    n.is_read = true;
    n.read_at = now();
    store.notifications.set(id, n);
    return true;
  },

  markAllRead(userId: string): number {
    let count = 0;
    for (const [id, n] of store.notifications.entries()) {
      if (n.user_id === userId && !n.is_read) {
        n.is_read = true;
        n.read_at = now();
        store.notifications.set(id, n);
        count++;
      }
    }
    return count;
  },

  dismiss(id: string, userId: string): boolean {
    const n = store.notifications.get(id);
    if (!n || n.user_id !== userId) return false;
    n.is_dismissed = true;
    store.notifications.set(id, n);
    return true;
  },
};

export const notificationPrefsRepo = {
  getForUser(userId: string): NotificationPreference[] {
    const types: NotificationType[] = [
      "new_message",
      "booking_confirmed",
      "booking_cancelled",
      "payment_received",
      "review_received",
      "mention",
      "follow",
      "system_alert",
    ];
    return types.map((type) => {
      const existing = Array.from(store.notificationPreferences.values()).find(
        (p) => p.user_id === userId && p.type === type
      );
      if (existing) return existing;
      return {
        id: uid(),
        user_id: userId,
        type,
        email_enabled: true,
        push_enabled: true,
        in_app_enabled: true,
      };
    });
  },

  upsert(input: NotificationPreference): NotificationPreference {
    const existing = Array.from(store.notificationPreferences.values()).find(
      (p) => p.user_id === input.user_id && p.type === input.type
    );
    if (existing) {
      const updated = { ...existing, ...input, id: existing.id };
      store.notificationPreferences.set(existing.id, updated);
      return updated;
    }
    const id = uid();
    const created = { ...input, id };
    store.notificationPreferences.set(id, created);
    return created;
  },
};

export const pushSubsRepo = {
  upsert(input: { user_id: string; endpoint: string; p256dh: string; auth: string }): PushSubscription {
    const existing = Array.from(store.pushSubscriptions.values()).find(
      (s) => s.endpoint === input.endpoint
    );
    if (existing) {
      const updated = { ...existing, ...input };
      store.pushSubscriptions.set(existing.id, updated);
      return updated;
    }
    const sub: PushSubscription = { id: uid(), ...input, created_at: now() };
    store.pushSubscriptions.set(sub.id, sub);
    return sub;
  },

  removeByEndpoint(endpoint: string): boolean {
    for (const [id, s] of store.pushSubscriptions.entries()) {
      if (s.endpoint === endpoint) {
        store.pushSubscriptions.delete(id);
        return true;
      }
    }
    return false;
  },

  listForUser(userId: string): PushSubscription[] {
    return Array.from(store.pushSubscriptions.values()).filter((s) => s.user_id === userId);
  },
};
