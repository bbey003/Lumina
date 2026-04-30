"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { Mail, MessageSquare, Briefcase } from "lucide-react";
import { Input, Textarea, Checkbox } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

export default function ContactPage() {
  const toast = useToast();
  const [form, setForm] = useState({ name: "", email: "", message: "", acceptedPrivacy: false });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErrors({});
    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        if (res.status === 422 && json.details) setErrors(json.details);
        else toast.error(json.error ?? "Could not send message.");
        return;
      }
      setSent(true);
      toast.success("Message sent!");
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex-1 relative">
      <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" aria-hidden />
      <div className="relative max-w-6xl mx-auto px-6 py-20 sm:py-28">
        <header className="text-center mb-16 reveal">
          <span className="badge badge-info mb-4">Get in touch</span>
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight">
            Let&apos;s <span className="gradient-text">talk</span>
          </h1>
          <p className="text-zinc-400 mt-6 text-lg max-w-2xl mx-auto">
            Sales, support, partnership, or just curious — drop us a line and we&apos;ll respond within one business day.
          </p>
        </header>

        <div className="grid lg:grid-cols-5 gap-8 max-w-5xl mx-auto">
          <aside className="lg:col-span-2 space-y-4 reveal">
            {[
              { icon: Mail, label: "Email", value: "hello@lumina.app" },
              { icon: MessageSquare, label: "Support", value: "support@lumina.app" },
              { icon: Briefcase, label: "Partnerships", value: "partners@lumina.app" },
            ].map((c) => {
              const Icon = c.icon;
              return (
                <div key={c.label} className="card flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-violet/10 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-5 h-5 text-violet" />
                  </div>
                  <div>
                    <p className="text-xs uppercase text-zinc-500 tracking-wider mb-0.5">{c.label}</p>
                    <p className="text-zinc-200 text-sm font-mono">{c.value}</p>
                  </div>
                </div>
              );
            })}
            <div className="text-xs text-zinc-500 px-2">
              Prefer self-serve? Check the{" "}
              <Link href="/features" className="text-violet hover:text-white">
                features
              </Link>{" "}
              page or{" "}
              <Link href="/pricing" className="text-violet hover:text-white">
                pricing
              </Link>
              .
            </div>
          </aside>

          <div className="lg:col-span-3">
            <div className="card reveal">
              {sent ? (
                <div className="text-center py-10 space-y-4">
                  <div className="w-12 h-12 mx-auto rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 text-xl">
                    ✓
                  </div>
                  <h3 className="text-xl font-semibold">Message sent</h3>
                  <p className="text-zinc-400">We&apos;ll be in touch within one business day.</p>
                </div>
              ) : (
                <form onSubmit={onSubmit} className="space-y-5" noValidate>
                  <Input
                    label="Your name"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    error={errors.name?.[0]}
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
                  <Textarea
                    label="Message"
                    required
                    rows={5}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    error={errors.message?.[0]}
                  />
                  <Checkbox
                    label={
                      <>
                        I agree to the{" "}
                        <Link href="/privacy" className="text-violet hover:text-white underline">
                          privacy policy
                        </Link>
                        .
                      </>
                    }
                    checked={form.acceptedPrivacy}
                    onChange={(e) => setForm({ ...form, acceptedPrivacy: e.target.checked })}
                    error={errors.acceptedPrivacy?.[0]}
                  />
                  <Button type="submit" loading={loading}>
                    Send message
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
