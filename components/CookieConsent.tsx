"use client";

import { useEffect, useState } from "react";
import { Cookie, X } from "lucide-react";

interface ConsentState {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  decidedAt?: string;
}

const STORAGE_KEY = "lumina_consent_v1";

export function CookieConsent() {
  const [open, setOpen] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        setOpen(true);
      }
    } catch {
      setOpen(true);
    }
  }, []);

  const persist = async (s: ConsentState) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    } catch {
      // ignore — private mode etc.
    }
    // Best-effort record on the server (works even if endpoint not protected)
    try {
      await fetch("/api/gdpr/consent", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          necessary: true,
          analytics: s.analytics,
          marketing: s.marketing,
        }),
      });
    } catch {
      // ignore
    }
  };

  const acceptAll = () => {
    void persist({ necessary: true, analytics: true, marketing: true, decidedAt: new Date().toISOString() });
    setOpen(false);
  };

  const rejectNonEssential = () => {
    void persist({ necessary: true, analytics: false, marketing: false, decidedAt: new Date().toISOString() });
    setOpen(false);
  };

  const saveCustom = () => {
    void persist({ necessary: true, analytics, marketing, decidedAt: new Date().toISOString() });
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-labelledby="cookie-title"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 sm:max-w-md z-50 animate-fade-up"
    >
      <div className="glass-strong rounded-2xl p-5 shadow-2xl border border-white/15">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <Cookie className="h-5 w-5 text-violet" aria-hidden />
            <h2 id="cookie-title" className="font-semibold text-white">
              Cookie preferences
            </h2>
          </div>
          <button
            type="button"
            onClick={() => rejectNonEssential()}
            aria-label="Reject non-essential and close"
            className="text-zinc-400 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
        <p className="mt-2 text-sm text-zinc-300">
          We use necessary cookies to make the site work. With your consent, we may also use analytics and marketing cookies.{" "}
          <a href="/privacy" className="underline hover:text-white">
            Privacy policy
          </a>
          .
        </p>

        {showDetails && (
          <div className="mt-4 space-y-3">
            <ConsentRow
              label="Strictly necessary"
              description="Required for sign-in, security, and core functionality."
              checked
              disabled
            />
            <ConsentRow
              label="Analytics"
              description="Helps us understand how the platform is used."
              checked={analytics}
              onChange={setAnalytics}
            />
            <ConsentRow
              label="Marketing"
              description="Personalized communications and ads (off by default)."
              checked={marketing}
              onChange={setMarketing}
            />
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={acceptAll} className="btn-primary text-sm flex-1 min-w-[120px]">
            Accept all
          </button>
          <button type="button" onClick={rejectNonEssential} className="btn-secondary text-sm flex-1 min-w-[120px]">
            Reject non-essential
          </button>
          {showDetails ? (
            <button
              type="button"
              onClick={saveCustom}
              className="btn-ghost text-sm w-full"
            >
              Save my preferences
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowDetails(true)}
              className="btn-ghost text-sm w-full"
            >
              Customize
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ConsentRow({
  label,
  description,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange?: (v: boolean) => void;
}) {
  return (
    <label className="flex items-start gap-3">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.checked)}
        className="mt-1 h-4 w-4 rounded border-white/20 bg-white/5 text-violet"
      />
      <div className="flex-1">
        <p className="text-sm font-medium text-white">{label}</p>
        <p className="text-xs text-zinc-400">{description}</p>
      </div>
    </label>
  );
}
