"use client";

import { cn } from "@/lib/utils";
import type { ChecklistItem as ChecklistItemType } from "@/types/database";

interface ChecklistItemProps {
  item: ChecklistItemType;
  checked: boolean;
  onToggle: () => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  meds: "bg-violet-100 text-violet-700",
  meals: "bg-amber-100 text-amber-700",
  hygiene: "bg-blue-100 text-blue-700",
  exercises: "bg-green-100 text-green-700",
  vitals: "bg-red-100 text-red-700",
  other: "bg-gray-100 text-gray-700",
};

export function ChecklistItemRow({ item, checked, onToggle }: ChecklistItemProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={cn(
        "flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition-all duration-200",
        "hover:bg-muted/50 active:scale-[0.99]",
        checked && "opacity-60"
      )}
    >
      <div
        className={cn(
          "flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 transition-all duration-200",
          checked
            ? "border-teal-600 bg-teal-600"
            : "border-muted-foreground/30 bg-background"
        )}
      >
        {checked && (
          <svg
            className="h-3 w-3 text-white"
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M2 6l3 3 5-5" />
          </svg>
        )}
      </div>

      <span
        className={cn(
          "flex-1 text-sm transition-all duration-200",
          checked && "line-through text-muted-foreground"
        )}
      >
        {item.label}
      </span>

      <span
        className={cn(
          "inline-flex h-5 items-center rounded-full px-2 text-[10px] font-medium uppercase tracking-wide",
          CATEGORY_COLORS[item.category] || CATEGORY_COLORS.other
        )}
      >
        {item.category}
      </span>
    </button>
  );
}
