import { store, uid, now } from "./store";
import type { Invoice, Subscription, Transaction } from "../types";

export const subscriptionsRepo = {
  getActiveForUser(userId: string): Subscription | null {
    let active: Subscription | null = null;
    for (const s of store.subscriptions.values()) {
      if (s.user_id === userId && (s.status === "active" || s.status === "trialing")) {
        if (!active || new Date(s.created_at) > new Date(active.created_at)) {
          active = s;
        }
      }
    }
    return active;
  },

  listForUser(userId: string): Subscription[] {
    return Array.from(store.subscriptions.values())
      .filter((s) => s.user_id === userId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  upsertByStripeId(input: Omit<Subscription, "id" | "created_at"> & { id?: string }): Subscription {
    const existing = Array.from(store.subscriptions.values()).find(
      (s) => s.stripe_subscription_id === input.stripe_subscription_id
    );
    if (existing) {
      const updated = { ...existing, ...input, id: existing.id };
      store.subscriptions.set(existing.id, updated);
      return updated;
    }
    const sub: Subscription = { id: uid(), created_at: now(), ...input };
    store.subscriptions.set(sub.id, sub);
    return sub;
  },

  create(input: Omit<Subscription, "id" | "created_at">): Subscription {
    const sub: Subscription = { id: uid(), created_at: now(), ...input };
    store.subscriptions.set(sub.id, sub);
    return sub;
  },

  updateById(id: string, patch: Partial<Subscription>): Subscription | null {
    const existing = store.subscriptions.get(id);
    if (!existing) return null;
    const updated = { ...existing, ...patch, id };
    store.subscriptions.set(id, updated);
    return updated;
  },

  countActive(): number {
    let c = 0;
    for (const s of store.subscriptions.values()) if (s.status === "active") c++;
    return c;
  },
};

export const invoicesRepo = {
  listForUser(userId: string): Invoice[] {
    return Array.from(store.invoices.values())
      .filter((i) => i.user_id === userId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  upsertByStripeId(input: Omit<Invoice, "id" | "created_at">): Invoice {
    const existing = Array.from(store.invoices.values()).find(
      (i) => i.stripe_invoice_id === input.stripe_invoice_id
    );
    if (existing) {
      const updated = { ...existing, ...input, id: existing.id };
      store.invoices.set(existing.id, updated);
      return updated;
    }
    const inv: Invoice = { id: uid(), created_at: now(), ...input };
    store.invoices.set(inv.id, inv);
    return inv;
  },

  totalRevenueCents(): number {
    let total = 0;
    for (const i of store.invoices.values()) {
      if (i.status === "paid") total += i.amount_paid;
    }
    return total;
  },

  revenueByDay(days = 30): { date: string; cents: number }[] {
    const buckets = new Map<string, number>();
    const startMs = Date.now() - days * 86400000;
    for (let d = 0; d < days; d++) {
      const date = new Date(startMs + d * 86400000).toISOString().slice(0, 10);
      buckets.set(date, 0);
    }
    for (const i of store.invoices.values()) {
      if (i.status !== "paid") continue;
      const date = i.created_at.slice(0, 10);
      if (buckets.has(date)) {
        buckets.set(date, (buckets.get(date) ?? 0) + i.amount_paid);
      }
    }
    return Array.from(buckets.entries()).map(([date, cents]) => ({ date, cents }));
  },
};

export const transactionsRepo = {
  create(input: Omit<Transaction, "id" | "created_at">): Transaction {
    const t: Transaction = { id: uid(), created_at: now(), ...input };
    store.transactions.push(t);
    return t;
  },

  listForUser(userId: string): Transaction[] {
    return store.transactions
      .filter((t) => t.user_id === userId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },
};
