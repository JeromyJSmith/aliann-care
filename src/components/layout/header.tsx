"use client";

import { useState } from "react";
import { Stethoscope } from "lucide-react";
import { useApp } from "@/lib/app-state";
import { useAuth } from "@/lib/auth-context";
import { APP_NAME } from "@/lib/constants";
import { CaregiverSwitch } from "@/components/shared/caregiver-switch";
import { cn } from "@/lib/utils";

export function Header() {
  const { currentCaregiver, state } = useApp();
  const { isAdmin } = useAuth();
  const [switchOpen, setSwitchOpen] = useState(false);

  return (
    <>
      <header className="flex h-[var(--header-height)] shrink-0 items-center justify-between bg-gradient-to-r from-white to-[#F0FDFA]/30 px-4 shadow-[0_1px_3px_rgba(0,0,0,0.05)] lg:hidden">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F766E] shadow-[0_2px_8px_rgba(15,118,110,0.3)]">
            <Stethoscope className="h-4 w-4 text-white" />
          </div>
          <span className="text-base font-semibold text-foreground">
            {APP_NAME}
          </span>
        </div>

        {/* Right side: shift status + caregiver badge */}
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "text-xs font-medium",
              state.shiftActive
                ? "text-emerald-600"
                : "text-muted-foreground"
            )}
          >
            {state.shiftActive ? "On Duty" : "Off Duty"}
          </span>

          {isAdmin ? (
            <button
              onClick={() => setSwitchOpen(true)}
              className="press-scale touch-target relative flex items-center gap-2 rounded-full border border-border px-2 py-1.5 transition-all duration-200 hover:bg-muted hover:shadow-sm"
            >
              <div className="relative">
                <div
                  className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold text-white"
                  style={{ backgroundColor: currentCaregiver.color }}
                >
                  {currentCaregiver.initials}
                </div>
                {state.shiftActive && (
                  <span className="status-pulse absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
                )}
              </div>
              <span className="text-sm font-medium text-foreground">
                {currentCaregiver.name.split(" ")[0]}
              </span>
            </button>
          ) : (
            <div className="relative flex items-center gap-2 rounded-full border border-border px-2 py-1.5">
              <div className="relative">
                <div
                  className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold text-white"
                  style={{ backgroundColor: currentCaregiver.color }}
                >
                  {currentCaregiver.initials}
                </div>
                {state.shiftActive && (
                  <span className="status-pulse absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
                )}
              </div>
              <span className="text-sm font-medium text-foreground">
                {currentCaregiver.name.split(" ")[0]}
              </span>
            </div>
          )}
        </div>
      </header>

      <CaregiverSwitch open={switchOpen} onOpenChange={setSwitchOpen} />
    </>
  );
}
