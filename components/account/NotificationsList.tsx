"use client";

import { useEffect, useState } from "react";
import { Bell, Check, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { Skeleton } from "@/components/ui/EmptyState";
import { relativeTime } from "@/lib/utils";
import type { Notification } from "@/lib/types";

export function NotificationsList() {
  const toast = useToast();
  const [items, setItems] = useState<Notification[] | null>(null);
  const [unread, setUnread] = useState(0);

  async function load() {
    const r = await fetch("/api/notifications?page=1");
    const j = await r.json();
    setItems(j.data?.rows ?? []);
    setUnread(j.data?.unread ?? 0);
  }

  useEffect(() => {
    load().catch(() => toast.error("Could not load notifications."));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function markRead(id: string) {
    await fetch(`/api/notifications/${id}`, { method: "PATCH" });
    setItems((cur) => cur?.map((n) => (n.id === id ? { ...n, is_read: true } : n)) ?? null);
    setUnread((u) => Math.max(0, u - 1));
  }

  async function dismiss(id: string) {
    await fetch(`/api/notifications/${id}`, { method: "DELETE" });
    setItems((cur) => cur?.filter((n) => n.id !== id) ?? null);
  }

  async function markAll() {
    await fetch("/api/notifications/read-all", { method: "POST" });
    setItems((cur) => cur?.map((n) => ({ ...n, is_read: true })) ?? null);
    setUnread(0);
    toast.success("All notifications marked as read");
  }

  if (!items) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-16" />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="card text-center py-16">
        <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-white/5 flex items-center justify-center">
          <Bell className="w-5 h-5 text-zinc-500" />
        </div>
        <p className="text-zinc-400">You&apos;re all caught up.</p>
      </div>
    );
  }

  return (
    <div>
      {unread > 0 && (
        <div className="flex justify-end mb-3">
          <Button variant="ghost" size="sm" onClick={markAll}>
            <Check className="w-4 h-4" /> Mark all read
          </Button>
        </div>
      )}
      <ul className="space-y-2">
        {items.map((n) => (
          <li
            key={n.id}
            className={`card flex items-start gap-4 transition ${
              !n.is_read && "border-violet/30 bg-violet/[0.04]"
            }`}
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="font-medium">{n.title}</p>
                {!n.is_read && <span className="w-2 h-2 rounded-full bg-violet" aria-label="Unread" />}
              </div>
              <p className="text-sm text-zinc-400 mt-1">{n.body}</p>
              <p className="text-xs text-zinc-500 mt-2">{relativeTime(n.created_at)}</p>
            </div>
            <div className="flex items-center gap-1">
              {!n.is_read && (
                <button
                  onClick={() => markRead(n.id)}
                  className="p-2 rounded-lg text-zinc-500 hover:text-white hover:bg-white/5"
                  aria-label="Mark as read"
                >
                  <Check className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={() => dismiss(n.id)}
                className="p-2 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10"
                aria-label="Dismiss"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
