"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut, Settings, Shield, User as UserIcon, LayoutDashboard } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { useAuth } from "./AuthProvider";
import type { PublicUser } from "@/lib/types";

export function UserMenu({ user }: { user: PublicUser }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { logout } = useAuth();

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const isAdmin = user.role === "admin" || user.role === "super_admin" || user.role === "moderator";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-lg pl-1 pr-2 py-1 hover:bg-white/5 transition"
      >
        <Avatar name={user.display_name} src={user.avatar_url} size="md" />
        <span className="hidden sm:inline text-sm text-zinc-200 max-w-[120px] truncate">
          {user.display_name}
        </span>
        <ChevronDown className="h-4 w-4 text-zinc-400" aria-hidden />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-60 glass-strong rounded-xl py-1.5 shadow-2xl animate-fade-in"
        >
          <div className="px-3 py-2 border-b border-white/10">
            <p className="text-sm font-medium text-white truncate">{user.display_name}</p>
            <p className="text-xs text-zinc-400 truncate">{user.email}</p>
          </div>
          <MenuLink href="/dashboard" icon={LayoutDashboard} onClick={() => setOpen(false)}>
            Dashboard
          </MenuLink>
          <MenuLink href="/account/profile" icon={UserIcon} onClick={() => setOpen(false)}>
            Profile
          </MenuLink>
          <MenuLink href="/account/settings" icon={Settings} onClick={() => setOpen(false)}>
            Settings
          </MenuLink>
          {isAdmin && (
            <MenuLink href="/admin" icon={Shield} onClick={() => setOpen(false)}>
              Admin
            </MenuLink>
          )}
          <div className="my-1 border-t border-white/10" />
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              void logout();
            }}
            className="flex items-center gap-2 w-full px-3 py-2 text-sm text-zinc-300 hover:bg-white/5 hover:text-white"
          >
            <LogOut className="h-4 w-4" aria-hidden />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}

function MenuLink({
  href,
  icon: Icon,
  children,
  onClick,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  children: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      role="menuitem"
      onClick={onClick}
      className="flex items-center gap-2 px-3 py-2 text-sm text-zinc-300 hover:bg-white/5 hover:text-white"
    >
      <Icon className="h-4 w-4" aria-hidden />
      {children}
    </Link>
  );
}
