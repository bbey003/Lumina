"use client";

import { useState, FormEvent, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

function ResetForm() {
  const router = useRouter();
  const search = useSearchParams();
  const toast = useToast();
  const token = search.get("token") ?? "";
  const [form, setForm] = useState({ password: "", confirmPassword: "" });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(false);

  if (!token) {
    return (
      <div className="text-center text-zinc-400 py-6">
        Missing reset token. Request a new link from{" "}
        <Link href="/forgot-password" className="text-violet hover:text-white">
          forgot password
        </Link>
        .
      </div>
    );
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErrors({});
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token, ...form }),
      });
      const json = await res.json();
      if (!res.ok) {
        if (res.status === 422 && json.details) setErrors(json.details);
        else toast.error(json.error ?? "Could not reset password.");
        return;
      }
      toast.success("Password reset. Please sign in.");
      router.push("/login");
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <Input
        label="New password"
        type="password"
        required
        autoComplete="new-password"
        value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })}
        error={errors.password?.[0]}
      />
      <Input
        label="Confirm new password"
        type="password"
        required
        autoComplete="new-password"
        value={form.confirmPassword}
        onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
        error={errors.confirmPassword?.[0]}
      />
      <Button type="submit" loading={loading} fullWidth>
        Reset password
      </Button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="flex-1 flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <span className="text-2xl font-bold gradient-text">Lumina</span>
          </Link>
          <h1 className="text-3xl font-bold mt-6 mb-2">Set a new password</h1>
          <p className="text-zinc-400">Choose something strong and memorable.</p>
        </div>
        <div className="card">
          <Suspense fallback={<LoadingSpinner />}>
            <ResetForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
