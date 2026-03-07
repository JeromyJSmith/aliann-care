"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { Calendar, Moon, Clock } from "lucide-react";
import { useApp } from "@/lib/app-state";
import { getDayOfWeek, cn } from "@/lib/utils";
import { CAREGIVER_COLORS } from "@/lib/constants";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CaregiverAvatar } from "@/components/shared/caregiver-avatar";
import type { Shift } from "@/types/database";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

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

function getShiftDuration(shift: Shift): number {
  const start = parseHours(shift.start_time);
  const end = parseHours(shift.end_time);
  return Math.max(0, end - start);
}

function formatDuration(hours: number): string {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function ScheduleView() {
  const { state } = useApp();
  const today = getDayOfWeek();
  const [selectedDay, setSelectedDay] = useState(today);
  const scrollRef = useRef<HTMLDivElement>(null);
  const todayRef = useRef<HTMLButtonElement>(null);

  // Scroll today's tab into view on mount
  useEffect(() => {
    if (todayRef.current && scrollRef.current) {
      todayRef.current.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
    }
  }, []);

  const shiftsForDay = useMemo(() => {
    return state.shifts.filter((s) => s.day_of_week === selectedDay);
  }, [state.shifts, selectedDay]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-[#0F766E]" />
          <CardTitle>Weekly Schedule</CardTitle>
        </div>
      </CardHeader>

      {/* Day Tabs - horizontally scrollable */}
      <CardContent className="pb-0">
        <div
          ref={scrollRef}
          className="scrollbar-none -mx-1 flex gap-2 overflow-x-auto px-1 pb-4"
        >
          {DAYS.map((day) => {
            const isToday = day === today;
            const isSelected = day === selectedDay;

            return (
              <button
                key={day}
                ref={isToday ? todayRef : undefined}
                onClick={() => setSelectedDay(day)}
                className={cn(
                  "touch-target flex shrink-0 items-center justify-center rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                  isSelected
                    ? "bg-[#0F766E] text-white shadow-sm"
                    : "border border-border text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {day}
                {isToday && !isSelected && (
                  <span className="ml-1.5 h-1.5 w-1.5 rounded-full bg-[#0F766E]" />
                )}
              </button>
            );
          })}
        </div>
      </CardContent>

      {/* Shifts List */}
      <CardContent>
        {shiftsForDay.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-8 text-muted-foreground">
            <Moon className="h-10 w-10 text-muted-foreground/40" />
            <p className="text-sm font-medium">No shifts scheduled</p>
            <p className="text-xs text-muted-foreground/70">
              {selectedDay === today ? "Enjoy the day off!" : `No coverage on ${selectedDay}`}
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {shiftsForDay.map((shift) => {
              const caregiver = state.caregivers.find(
                (c) => c.id === shift.caregiver_id
              );
              const color =
                CAREGIVER_COLORS[shift.caregiver_id] || caregiver?.color || "#64748B";
              const duration = getShiftDuration(shift);

              return (
                <div
                  key={shift.id}
                  className="flex items-center gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-muted/50"
                >
                  <CaregiverAvatar
                    name={shift.caregiver_name || caregiver?.name || "Unknown"}
                    initials={caregiver?.initials || "??"}
                    color={color}
                  />

                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-foreground truncate">
                      {shift.caregiver_name || caregiver?.name || "Unknown"}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      <span>
                        {shift.start_time} &ndash; {shift.end_time}
                      </span>
                    </div>
                  </div>

                  <Badge variant="secondary" className="shrink-0">
                    {formatDuration(duration)}
                  </Badge>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
