"use client";

import { useState, FormEvent } from "react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/components/auth/AuthProvider";
import type { PublicUser } from "@/lib/types";

export function ProfileForm({ initial }: { initial: PublicUser }) {
  const { refresh } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({
    display_name: initial.display_name,
    avatar_url: initial.avatar_url ?? "",
  });
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          display_name: form.display_name,
          avatar_url: form.avatar_url || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Could not save changes.");
        return;
      }
      toast.success("Profile updated");
      await refresh();
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="flex items-center gap-4">
        <Avatar src={form.avatar_url || initial.avatar_url} name={form.display_name || initial.display_name} size={80} />
        <div className="text-sm text-zinc-400">
          <p>Your avatar appears across Lumina.</p>
          <p className="text-xs text-zinc-500 mt-1">Paste a URL below or upload via your image host.</p>
        </div>
      </div>

      <Input
        label="Display name"
        required
        value={form.display_name}
        onChange={(e) => setForm({ ...form, display_name: e.target.value })}
      />
      <Input
        label="Avatar URL"
        type="url"
        placeholder="https://…"
        value={form.avatar_url}
        onChange={(e) => setForm({ ...form, avatar_url: e.target.value })}
      />
      <Input
        label="Email"
        type="email"
        value={initial.email}
        disabled
        hint="Contact support to change your email."
      />

      <Button type="submit" loading={loading}>
        Save changes
      </Button>
    </form>
  );
}
