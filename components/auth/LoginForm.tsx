"use client";

import { useState, FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/components/auth/AuthProvider";

export function LoginForm() {
  const router = useRouter();
  const search = useSearchParams();
  const toast = useToast();
  const { refresh } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(false);

  const next = search.get("next") ?? "/dashboard";

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErrors({});
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        if (res.status === 422 && json.details) setErrors(json.details);
        else toast.error(json.error ?? "Sign in failed.");
        return;
      }
      toast.success("Welcome back");
      await refresh();
      router.push(next);
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <Input
        label="Email"
        type="email"
        required
        autoComplete="email"
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
        error={errors.email?.[0]}
      />
      <Input
        label="Password"
        type="password"
        required
        autoComplete="current-password"
        value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })}
        error={errors.password?.[0]}
      />
      <div className="flex justify-end -mt-2">
        <Link href="/forgot-password" className="text-sm text-violet hover:text-white">
          Forgot password?
        </Link>
      </div>
      <Button type="submit" loading={loading} fullWidth>
        Sign in
      </Button>
      <p className="text-center text-sm text-zinc-400">
        New to Lumina?{" "}
        <Link href="/register" className="text-violet hover:text-white">
          Create an account
        </Link>
      </p>
      <div className="text-xs text-zinc-500 border-t border-white/5 pt-4 text-center">
        <strong className="text-zinc-300 block mb-1">Demo accounts</strong>
        <code className="font-mono">demo@lumina.app / Demo1234!</code>
        <span className="mx-2">·</span>
        <code className="font-mono">admin@lumina.app / Admin123!</code>
      </div>
    </form>
  );
}
