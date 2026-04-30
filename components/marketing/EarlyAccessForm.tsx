"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { useToast } from "@/components/ui/Toast";

type State = "idle" | "loading" | "success" | "error";

export function EarlyAccessForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid email");
      return;
    }
    setState("loading");
    try {
      const res = await fetch("/api/early-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error ?? "Failed to subscribe");
      }
      setState("success");
      toast.success("You're on the list. Check your inbox.");
    } catch (err) {
      setState("error");
      const msg = err instanceof Error ? err.message : "Something went wrong";
      setError(msg);
      toast.error(msg);
    }
  };

  if (state === "success") {
    return (
      <div className="flex items-center gap-3 px-5 py-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-200">
        <CheckCircle2 className="h-5 w-5" aria-hidden />
        <p className="text-sm">You're on the list. We'll be in touch soon.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col sm:flex-row gap-2" noValidate>
      <label htmlFor="early-email" className="sr-only">
        Email address
      </label>
      <input
        id="early-email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@startup.com"
        required
        className="input-field flex-1"
        aria-invalid={!!error}
      />
      <button type="submit" className="btn-primary" disabled={state === "loading"}>
        {state === "loading" ? "Joining..." : "Join early access"}
        <ArrowRight className="h-4 w-4" aria-hidden />
      </button>
      {error && (
        <p role="alert" className="sm:col-span-2 text-sm text-red-400 mt-1">
          {error}
        </p>
      )}
    </form>
  );
}
