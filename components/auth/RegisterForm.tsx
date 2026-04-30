"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/components/auth/AuthProvider";
import { passwordStrength } from "@/lib/utils";

export function RegisterForm() {
  const router = useRouter();
  const toast = useToast();
  const { refresh } = useAuth();
  const [form, setForm] = useState({ email: "", password: "", confirmPassword: "", displayName: "" });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(false);

  const strength = passwordStrength(form.password);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErrors({});
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        if (res.status === 422 && json.details) setErrors(json.details);
        else toast.error(json.error ?? "Could not create account.");
        return;
      }
      toast.success("Welcome to Lumina!");
      await refresh();
      router.push("/dashboard");
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <Input
        label="Display name"
        required
        autoComplete="name"
        value={form.displayName}
        onChange={(e) => setForm({ ...form, displayName: e.target.value })}
        error={errors.displayName?.[0]}
      />
      <Input
        label="Email"
        type="email"
        required
        autoComplete="email"
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
        error={errors.email?.[0]}
      />
      <div>
        <Input
          label="Password"
          type="password"
          required
          autoComplete="new-password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          error={errors.password?.[0]}
          hint="At least 8 characters with uppercase, lowercase, and a number."
        />
        {form.password && (
          <div className="mt-2" aria-live="polite">
            <div className="flex gap-1 h-1">
              {[0, 1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className={`flex-1 rounded-full transition-colors ${
                    i < strength.score ? strength.color : "bg-white/5"
                  }`}
                />
              ))}
            </div>
            <p className="text-xs text-zinc-400 mt-1">
              Password strength: {strength.label}
            </p>
          </div>
        )}
      </div>
      <Input
        label="Confirm password"
        type="password"
        required
        autoComplete="new-password"
        value={form.confirmPassword}
        onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
        error={errors.confirmPassword?.[0]}
      />
      <Button type="submit" loading={loading} fullWidth>
        Create account
      </Button>
      <p className="text-center text-sm text-zinc-400">
        Already have an account?{" "}
        <Link href="/login" className="text-violet hover:text-white">
          Sign in
        </Link>
      </p>
    </form>
  );
}
