"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

type Status = "verifying" | "success" | "error";

function VerifyEmailInner() {
  const search = useSearchParams();
  const token = search.get("token");
  const [status, setStatus] = useState<Status>("verifying");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("Missing verification token.");
      return;
    }
    fetch(`/api/auth/verify-email?token=${encodeURIComponent(token)}`)
      .then(async (r) => {
        const json = await r.json();
        if (r.ok) {
          setStatus("success");
          setMessage(json.data?.alreadyVerified ? "Your email is already verified." : "Email verified — welcome!");
        } else {
          setStatus("error");
          setMessage(json.error ?? "Verification failed.");
        }
      })
      .catch(() => {
        setStatus("error");
        setMessage("Network error. Please try again.");
      });
  }, [token]);

  return (
    <div className="card text-center py-10 space-y-5">
      {status === "verifying" && (
        <>
          <LoadingSpinner />
          <p className="text-zinc-400">Verifying your email…</p>
        </>
      )}
      {status === "success" && (
        <>
          <div className="w-12 h-12 mx-auto rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 text-xl">
            ✓
          </div>
          <p className="text-zinc-200">{message}</p>
          <Link href="/dashboard" className="btn-primary inline-flex">
            Go to dashboard
          </Link>
        </>
      )}
      {status === "error" && (
        <>
          <div className="w-12 h-12 mx-auto rounded-full bg-red-500/10 flex items-center justify-center text-red-400 text-xl">
            !
          </div>
          <p className="text-zinc-200">{message}</p>
          <Link href="/login" className="btn-secondary inline-flex">
            Back to sign in
          </Link>
        </>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="flex-1 flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <span className="text-2xl font-bold gradient-text">Lumina</span>
          </Link>
          <h1 className="text-3xl font-bold mt-6 mb-2">Verifying your email</h1>
        </div>
        <Suspense fallback={<LoadingSpinner />}>
          <VerifyEmailInner />
        </Suspense>
      </div>
    </div>
  );
}
