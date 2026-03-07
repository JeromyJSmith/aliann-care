"use client";

import type { BPStatus } from "@/types/database";
import { getBPColor, getBPLabel, cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface BPBadgeProps {
  status: BPStatus;
}

export function BPBadge({ status }: BPBadgeProps) {
  return (
    <Badge
      variant="secondary"
      className={cn(
        "rounded-md px-2 py-0.5 text-xs font-bold tracking-wide",
        getBPColor(status)
      )}
    >
      {getBPLabel(status)}
    </Badge>
  );
}
