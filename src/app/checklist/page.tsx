"use client";

import { AppShell } from "@/components/layout/app-shell";
import { ChecklistView } from "@/components/checklist/checklist-view";
import { useApp } from "@/lib/app-state";
import { getFullDate } from "@/lib/utils";
import { CheckSquare } from "lucide-react";

export default function ChecklistPage() {
  const { state } = useApp();

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <div className="flex items-center gap-2">
            <CheckSquare className="size-5 text-teal-700" />
            <h1 className="text-lg font-semibold">Daily Checklists</h1>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{getFullDate()}</p>
        </div>

        <div className="space-y-4">
          {state.checklists.map((checklist) => (
            <ChecklistView key={checklist.id} checklist={checklist} />
          ))}
        </div>
      </div>
    </AppShell>
  );
}
