"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Shield, Users, ScrollText, BarChart3, Download, Sparkles, Menu, X, LogOut, ArrowLeft } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { useAuth } from "@/components/auth/AuthProvider";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Overview", icon: BarChart3 },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/audit", label: "Audit log", icon: ScrollText },
  { href: "/admin/exports", label: "Exports", icon: Download },
];

export function AdminSidebar() {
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
      <div className="lg:hidden sticky top-0 z-40 backdrop-blur-xl bg-ink/80 border-b border-white/5 px-4 h-14 flex items-center justify-between">
        <Link href="/admin" className="flex items-center gap-2 font-semibold">
          <Shield className="h-4 w-4 text-amber-400" />
          <span>Admin</span>
        </Link>
        <button onClick={() => setOpen(!open)} aria-label="Toggle menu" className="p-2 rounded-lg hover:bg-white/5">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <aside
        className={cn(
          "fixed lg:sticky top-0 inset-y-0 left-0 z-30 w-64 bg-ink/95 lg:bg-transparent border-r border-amber-500/10 flex-col transition-transform",
          open ? "flex translate-x-0" : "hidden lg:flex -translate-x-full lg:translate-x-0"
        )}
      >
        <div className="hidden lg:flex h-16 items-center px-6 border-b border-amber-500/10">
          <Link href="/" className="flex items-center gap-2 font-semibold text-white">
            <span className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-amber-500 to-orange-600">
              <Shield className="h-4 w-4" />
            </span>
            <span className="text-lg tracking-tight">Admin</span>
          </Link>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || (item.href !== "/admin" && pathname?.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  active
                    ? "bg-amber-500/10 text-amber-100 border border-amber-500/20"
                    : "text-zinc-400 hover:text-white hover:bg-white/5"
                )}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}

          <Link
            href="/dashboard"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/5 mt-4 border-t border-white/5 pt-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to dashboard
          </Link>
        </nav>

        {user && (
          <div className="p-3 border-t border-white/5">
            <div className="flex items-center gap-3 px-2 py-2">
              <Avatar src={user.avatar_url} name={user.display_name} size={36} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate flex items-center gap-1">
                  {user.display_name}
                  <Sparkles className="w-3 h-3 text-amber-400" />
                </p>
                <p className="text-xs text-zinc-500 truncate capitalize">{user.role.replace("_", " ")}</p>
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
        <div onClick={() => setOpen(false)} className="fixed inset-0 z-20 bg-black/60 lg:hidden" aria-hidden />
      )}
    </>
  );
}
