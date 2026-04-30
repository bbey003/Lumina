import Link from "next/link";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <div className="flex-1 flex items-center justify-center px-6 py-16 relative">
      <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" aria-hidden />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 glow-orb bg-indigo/40" aria-hidden />
      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <span className="text-2xl font-bold gradient-text">Lumina</span>
          </Link>
          <h1 className="text-3xl font-bold mt-6 mb-2">Create your account</h1>
          <p className="text-zinc-400">Start shipping in minutes</p>
        </div>
        <div className="card">
          <RegisterForm />
        </div>
        <p className="text-center text-xs text-zinc-500 mt-6">
          By creating an account, you agree to our{" "}
          <Link href="/terms" className="text-zinc-400 hover:text-white underline">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="text-zinc-400 hover:text-white underline">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
