"use client";

import { initials } from "@/lib/utils";

interface AvatarProps {
  name: string;
  src?: string | null;
  size?: "sm" | "md" | "lg";
}

export function Avatar({ name, src, size = "md" }: AvatarProps) {
  const sizes = {
    sm: "h-7 w-7 text-[10px]",
    md: "h-9 w-9 text-xs",
    lg: "h-14 w-14 text-base",
  } as const;

  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={`${name}'s avatar`}
        className={`${sizes[size]} rounded-full object-cover ring-2 ring-white/10`}
      />
    );
  }

  return (
    <div
      aria-label={`${name}'s avatar`}
      className={`${sizes[size]} rounded-full ring-2 ring-white/10 flex items-center justify-center bg-gradient-to-br from-violet to-indigo text-white font-semibold`}
    >
      {initials(name) || "?"}
    </div>
  );
}
