"use client";

import { Users } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { ScheduleView } from "@/components/team/schedule-view";
import { TeamRoster } from "@/components/team/team-roster";
import { HoursChart } from "@/components/team/hours-chart";

export default function TeamPage() {
  return (
    <AppShell>
      {/* Page Header */}
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0FDFA]">
          <Users className="h-5 w-5 text-[#0F766E]" />
        </div>
        <div>
          <h1 className="text-lg font-semibold text-foreground">
            Team &amp; Schedule
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage shifts and view your care team
          </p>
        </div>
      </div>

      {/* Sections */}
      <div className="flex flex-col gap-6">
        <ScheduleView />
        <TeamRoster />
        <HoursChart />
      </div>
    </AppShell>
  );
}
