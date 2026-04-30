"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Home, User, Bell, CreditCard, Settings, LogOut, Sparkles, Menu, X, Shield } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Overview", icon: Home },
  { href: "/account/profile", label: "Profile", icon: User },
  { href: "/account/notifications", label: "Notifications", icon: Bell },
  { href: "/account/billing", label: "Billing", icon: CreditCard },
  { href: "/account/settings", label: "Settings", icon: Settings },
];

export function DashboardSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  async function onLogout() {
    await logout();
    router.push("/");
  }

  return (
    <>
      {/* Mobile top bar */}
      <div className="lg:hidden sticky top-0 z-40 backdrop-blur-xl bg-ink/80 border-b border-white/5 px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <Sparkles className="h-4 w-4 text-violet" />
          <span>Lumina</span>
        </Link>
        <button onClick={() => setOpen(!open)} aria-label="Toggle menu" className="p-2 rounded-lg hover:bg-white/5">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <aside
        className={cn(
          "fixed lg:sticky top-0 inset-y-0 left-0 z-30 w-64 bg-ink/95 lg:bg-transparent border-r border-white/5 flex-col transition-transform",
          open ? "flex translate-x-0" : "hidden lg:flex -translate-x-full lg:translate-x-0"
        )}
      >
        <div className="hidden lg:flex h-16 items-center px-6 border-b border-white/5">
          <Link href="/" className="flex items-center gap-2 font-semibold text-white">
            <span className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet to-indigo">
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="text-lg tracking-tight">Lumina</span>
          </Link>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  active
                    ? "bg-violet/10 text-white border border-violet/30"
                    : "text-zinc-400 hover:text-white hover:bg-white/5"
                )}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}

          {user && (user.role === "admin" || user.role === "super_admin") && (
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/5 mt-4 border-t border-white/5 pt-4"
            >
              <Shield className="w-4 h-4 text-amber-400" />
              Admin panel
            </Link>
          )}
        </nav>

        {user && (
          <div className="p-3 border-t border-white/5">
            <div className="flex items-center gap-3 px-2 py-2">
              <Avatar src={user.avatar_url} name={user.display_name} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{user.display_name}</p>
                <p className="text-xs text-zinc-500 truncate">{user.email}</p>
              </div>
            </div>
            <button
              onClick={onLogout}
              className="mt-2 w-full flex items-center gap-2 px-3 py-2 text-sm text-zinc-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </button>
          </div>
        )}
      </aside>

      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-20 bg-black/60 lg:hidden"
          aria-hidden
        />
      )}
    </>
  );
}
