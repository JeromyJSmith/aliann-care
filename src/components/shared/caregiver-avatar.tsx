"use client";

import { cn } from "@/lib/utils";

interface CaregiverAvatarProps {
  name: string;
  initials: string;
  color: string;
  size?: "sm" | "md" | "lg";
}

const SIZE_MAP = {
  sm: "h-6 w-6 text-[10px]",
  md: "h-10 w-10 text-sm",
  lg: "h-16 w-16 text-lg",
} as const;

export function CaregiverAvatar({
  name,
  initials,
  color,
  size = "md",
}: CaregiverAvatarProps) {
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full font-semibold text-white",
        SIZE_MAP[size]
      )}
      style={{ backgroundColor: color }}
      title={name}
      aria-label={name}
    >
      {initials}
    </div>
  );
}
