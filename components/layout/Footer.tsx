"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles, Twitter, Linkedin } from "lucide-react";

const socialLinks = [
  { name: "Twitter/X", url: "https://twitter.com", platform: "Twitter/X" },
  { name: "LinkedIn", url: "https://linkedin.com", platform: "LinkedIn" },
];

const productLinks = [
  { href: "/features", label: "Features" },
  { href: "/use-cases", label: "Use Cases" },
  { href: "/pricing", label: "Pricing" },
  { href: "/demo", label: "Demo" },
];

const companyLinks = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

function SocialIcon({ platform }: { platform: string }) {
  const icons: Record<string, React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>> = {
    "Twitter/X": Twitter,
    LinkedIn: Linkedin,
  };
  const Icon = icons[platform];
  return Icon ? <Icon className="h-4 w-4" aria-hidden /> : null;
}

export function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin") || pathname?.startsWith("/dashboard") || pathname?.startsWith("/account")) return null;

  return (
    <footer className="border-t border-white/5 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <Link href="/" className="flex items-center gap-2 font-semibold text-white">
              <span className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet to-indigo">
                <Sparkles className="h-4 w-4" aria-hidden />
              </span>
              <span className="text-lg tracking-tight">Lumina</span>
            </Link>
            <p className="mt-4 text-sm text-zinc-400 max-w-xs">
              The AI-powered platform that turns ideas into polished digital products, brands, and experiences.
            </p>
            <div className="mt-5 flex items-center gap-2">
              {socialLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Visit ${link.platform} profile`}
                  className="h-9 w-9 inline-flex items-center justify-center rounded-lg bg-white/5 text-zinc-300 hover:bg-violet/20 hover:text-white transition border border-white/10"
                >
                  <SocialIcon platform={link.platform} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Product</h4>
            <ul className="mt-4 space-y-2.5">
              {productLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-zinc-300 hover:text-white transition">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Company</h4>
            <ul className="mt-4 space-y-2.5">
              {companyLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-zinc-300 hover:text-white transition">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Get started</h4>
            <p className="mt-4 text-sm text-zinc-400">Free to try. No credit card.</p>
            <Link href="/register" className="btn-primary mt-3 text-sm">
              Create account
            </Link>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-zinc-500">
            &copy; {new Date().getFullYear()} Lumina Labs. All rights reserved.
          </p>
          <div className="flex items-center gap-4 text-xs text-zinc-500">
            <Link href="/privacy" className="hover:text-zinc-300">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-zinc-300">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
