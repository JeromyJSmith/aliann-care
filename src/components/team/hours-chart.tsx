"use client";

import { useMemo } from "react";
import { Clock } from "lucide-react";
import { useApp } from "@/lib/app-state";
import { CAREGIVER_COLORS } from "@/lib/constants";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

function parseHours(timeStr: string): number {
  const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!match) return 0;
  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const period = match[3].toUpperCase();
  if (period === "PM" && hours !== 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;
  return hours + minutes / 60;
}

interface CaregiverHours {
  id: string;
  name: string;
  firstName: string;
  hours: number;
  color: string;
}

export function HoursChart() {
  const { state } = useApp();

  const hoursData = useMemo(() => {
    const hoursByCaregiver: Record<string, number> = {};

    // Calculate hours from all shifts in the week
    for (const shift of state.shifts) {
      const start = parseHours(shift.start_time);
      const end = parseHours(shift.end_time);
      const duration = Math.max(0, end - start);
      hoursByCaregiver[shift.caregiver_id] =
        (hoursByCaregiver[shift.caregiver_id] || 0) + duration;
    }

    // Map to caregiver data
    const result: CaregiverHours[] = state.caregivers.map((caregiver) => ({
      id: caregiver.id,
      name: caregiver.name,
      firstName: caregiver.name.split(" ")[0],
      hours: hoursByCaregiver[caregiver.id] || 0,
      color: CAREGIVER_COLORS[caregiver.id] || caregiver.color || "#64748B",
    }));

    // Sort by hours descending
    result.sort((a, b) => b.hours - a.hours);
    return result;
  }, [state.shifts, state.caregivers]);

  const maxHours = useMemo(() => {
    return Math.max(...hoursData.map((d) => d.hours), 1);
  }, [hoursData]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-[#0F766E]" />
          <CardTitle>Weekly Hours</CardTitle>
        </div>
      </CardHeader>

      <CardContent>
        <div className="flex flex-col gap-4">
          {hoursData.map((entry) => {
            const widthPercent = Math.max(
              (entry.hours / maxHours) * 100,
              2 // minimum visible bar width
            );

            return (
              <div key={entry.id} className="flex items-center gap-3">
                <span className="w-16 shrink-0 text-sm font-medium text-foreground truncate">
                  {entry.firstName}
                </span>

                <div className="relative h-7 flex-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className="absolute inset-y-0 left-0 rounded-full transition-all duration-500"
                    style={{
                      width: `${widthPercent}%`,
                      background: `linear-gradient(90deg, ${entry.color}, ${entry.color}CC)`,
                    }}
                  />
                </div>

                <span className="w-10 shrink-0 text-right text-sm font-semibold text-foreground tabular-nums">
                  {entry.hours}h
                </span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
