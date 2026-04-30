"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { Skeleton } from "@/components/ui/EmptyState";
import type { NotificationPreference, NotificationType } from "@/lib/types";

const LABELS: Record<NotificationType, string> = {
  new_message: "New messages",
  booking_confirmed: "Booking confirmed",
  booking_cancelled: "Booking cancelled",
  payment_received: "Payment received",
  review_received: "New reviews",
  mention: "Mentions",
  follow: "New followers",
  system_alert: "System alerts",
};

export function NotificationPreferences() {
  const toast = useToast();
  const [prefs, setPrefs] = useState<NotificationPreference[] | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/notifications/preferences")
      .then((r) => r.json())
      .then((j) => setPrefs(j.data?.preferences ?? []))
      .catch(() => toast.error("Could not load preferences."));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function toggle(type: NotificationType, channel: "email_enabled" | "push_enabled" | "in_app_enabled") {
    setPrefs((cur) =>
      cur?.map((p) => (p.type === type ? { ...p, [channel]: !p[channel] } : p)) ?? null
    );
  }

  async function save() {
    if (!prefs) return;
    setSaving(true);
    try {
      const res = await fetch("/api/notifications/preferences", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ preferences: prefs }),
      });
      if (!res.ok) throw new Error();
      toast.success("Preferences saved");
    } catch {
      toast.error("Could not save preferences.");
    } finally {
      setSaving(false);
    }
  }

  if (!prefs) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-12" />
        ))}
      </div>
    );
  }

  return (
    <div>
      <div className="overflow-hidden rounded-xl border border-white/5">
        <table className="w-full text-sm">
          <thead className="bg-white/[0.03] text-zinc-400 text-xs uppercase tracking-wider">
            <tr>
              <th className="text-left px-4 py-3">Notification</th>
              <th className="text-center px-3 py-3">In-app</th>
              <th className="text-center px-3 py-3">Email</th>
              <th className="text-center px-3 py-3">Push</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {prefs.map((p) => (
              <tr key={p.type}>
                <td className="px-4 py-3 text-zinc-200">{LABELS[p.type]}</td>
                {(["in_app_enabled", "email_enabled", "push_enabled"] as const).map((ch) => (
                  <td key={ch} className="text-center px-3 py-3">
                    <input
                      type="checkbox"
                      checked={p[ch]}
                      onChange={() => toggle(p.type, ch)}
                      className="h-4 w-4 rounded border-white/20 bg-white/5 text-violet focus:ring-2 focus:ring-violet/40"
                      aria-label={`${LABELS[p.type]} via ${ch.replace("_enabled", "")}`}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-6">
        <Button onClick={save} loading={saving}>
          Save preferences
        </Button>
      </div>
    </div>
  );
}
