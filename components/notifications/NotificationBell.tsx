"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { EmptyState } from "@/components/ui/EmptyState";
import { relativeTime } from "@/lib/utils";
import type { Notification } from "@/lib/types";

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Notification[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const toast = useToast();

  // Initial unread count + polling fallback
  useEffect(() => {
    let cancel = false;
    async function fetchCount() {
      try {
        const res = await fetch("/api/notifications/count", { credentials: "include" });
        if (!res.ok) return;
        const json = await res.json();
        if (!cancel) setUnread(json.data?.unread ?? 0);
      } catch {
        // ignore
      }
    }
    void fetchCount();
    const t = setInterval(fetchCount, 30_000);
    return () => {
      cancel = true;
      clearInterval(t);
    };
  }, []);

  // Fetch list when opened
  useEffect(() => {
    if (!open) return;
    let cancel = false;
    setLoading(true);
    fetch("/api/notifications?pageSize=10", { credentials: "include" })
      .then((r) => r.json())
      .then((json) => {
        if (cancel) return;
        setItems(json.data?.rows ?? []);
        setUnread(json.data?.unread ?? 0);
      })
      .catch(() => {
        if (!cancel) toast.error("Failed to load notifications");
      })
      .finally(() => !cancel && setLoading(false));
    return () => {
      cancel = true;
    };
  }, [open, toast]);

  // Click outside
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const markAllRead = async () => {
    try {
      const res = await fetch("/api/notifications/read-all", {
        method: "POST",
        credentials: "include",
      });
      if (res.ok) {
        setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
        setUnread(0);
        toast.success("All notifications marked as read");
      }
    } catch {
      toast.error("Could not mark as read");
    }
  };

  const markRead = async (id: string) => {
    try {
      await fetch(`/api/notifications/${id}/read`, {
        method: "PATCH",
        credentials: "include",
      });
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
      setUnread((u) => Math.max(0, u - 1));
    } catch {
      // ignore
    }
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={`Notifications ${unread > 0 ? `(${unread} unread)` : ""}`}
        aria-expanded={open}
        className="relative h-9 w-9 inline-flex items-center justify-center rounded-lg text-zinc-300 hover:bg-white/5 hover:text-white transition"
      >
        <Bell className="h-4 w-4" aria-hidden />
        {unread > 0 && (
          <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-violet text-[10px] font-bold text-white flex items-center justify-center">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-[360px] max-w-[90vw] glass-strong rounded-xl shadow-2xl animate-fade-in overflow-hidden"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
            <h3 className="font-semibold text-white text-sm">Notifications</h3>
            {unread > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="text-xs text-violet hover:text-white inline-flex items-center gap-1"
              >
                <CheckCheck className="h-3.5 w-3.5" aria-hidden />
                Mark all read
              </button>
            )}
          </div>
          <div className="max-h-[420px] overflow-y-auto">
            {loading ? (
              <div className="py-10">
                <LoadingSpinner className="justify-center" />
              </div>
            ) : items.length === 0 ? (
              <EmptyState title="You're all caught up" description="New notifications will appear here." />
            ) : (
              <ul>
                {items.map((n) => (
                  <li key={n.id}>
                    <button
                      type="button"
                      onClick={() => {
                        if (!n.is_read) void markRead(n.id);
                        if (n.action_url) window.location.href = n.action_url;
                      }}
                      className={`w-full text-left px-4 py-3 flex gap-3 hover:bg-white/[0.04] transition border-l-2 ${
                        !n.is_read ? "border-violet bg-white/[0.02]" : "border-transparent"
                      }`}
                    >
                      <div className="h-9 w-9 rounded-full bg-violet/15 text-violet flex items-center justify-center text-xs font-semibold shrink-0">
                        {n.type.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm ${!n.is_read ? "font-semibold text-white" : "text-zinc-300"}`}>
                          {n.title}
                        </p>
                        <p className="text-xs text-zinc-400 mt-0.5 line-clamp-2">{n.body}</p>
                        <p className="text-[10px] uppercase tracking-wider text-zinc-500 mt-1">
                          {relativeTime(n.created_at)}
                        </p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="border-t border-white/10 px-4 py-2.5">
            <Link
              href="/account/notifications"
              onClick={() => setOpen(false)}
              className="block text-center text-sm text-violet hover:text-white"
            >
              See all
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
