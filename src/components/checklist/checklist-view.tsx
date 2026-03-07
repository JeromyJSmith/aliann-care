"use client";

import { useApp } from "@/lib/app-state";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ChecklistItemRow } from "@/components/checklist/checklist-item";
import type { DailyChecklist } from "@/types/database";
import { cn } from "@/lib/utils";

interface ChecklistViewProps {
  checklist: DailyChecklist;
}

export function ChecklistView({ checklist }: ChecklistViewProps) {
  const { completeChecklistItem, getChecklistCompletion } = useApp();
  const today = new Date().toISOString().split("T")[0];
  const completion = getChecklistCompletion(checklist.id, today);
  const completedItems = completion?.completed_items || {};

  const totalItems = checklist.items.length;
  const completedCount = checklist.items.filter(
    (item) => completedItems[item.id] === true
  ).length;
  const progress = totalItems > 0 ? (completedCount / totalItems) * 100 : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{checklist.title}</CardTitle>
        <div className="flex items-center gap-3">
          <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-500 ease-out",
                progress === 100 ? "bg-green-500" : "bg-teal-600"
              )}
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">
            {completedCount} of {totalItems} completed
          </span>
        </div>
      </CardHeader>
      <CardContent className="px-1">
        <div className="divide-y">
          {checklist.items.map((item) => (
            <ChecklistItemRow
              key={item.id}
              item={item}
              checked={completedItems[item.id] === true}
              onToggle={() =>
                completeChecklistItem(
                  checklist.id,
                  item.id,
                  !completedItems[item.id]
                )
              }
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
