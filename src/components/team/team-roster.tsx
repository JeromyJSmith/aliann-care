"use client";

import { Users, Phone, Heart } from "lucide-react";
import { useApp } from "@/lib/app-state";
import { CAREGIVER_COLORS } from "@/lib/constants";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { CaregiverAvatar } from "@/components/shared/caregiver-avatar";

export function TeamRoster() {
  const { state, currentCaregiver } = useApp();

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-[#0F766E]" />
          <CardTitle>Care Team</CardTitle>
        </div>
      </CardHeader>

      <CardContent>
        <div className="flex flex-col gap-3">
          {state.caregivers.map((caregiver) => {
            const isOnDuty = caregiver.id === currentCaregiver.id;
            const color =
              CAREGIVER_COLORS[caregiver.id] || caregiver.color || "#64748B";

            return (
              <div
                key={caregiver.id}
                className="flex items-center gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-muted/50"
              >
                <div className="relative">
                  <CaregiverAvatar
                    name={caregiver.name}
                    initials={caregiver.initials}
                    color={color}
                  />
                  {isOnDuty && (
                    <Heart className="heart-active absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-4 w-4 fill-pink-500 text-pink-500" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-foreground truncate">
                      {caregiver.name}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground truncate">
                    {caregiver.role}
                  </div>
                </div>

                {caregiver.phone && (
                  <a
                    href={`tel:${caregiver.phone}`}
                    aria-label={`Call ${caregiver.name}`}
                    className="touch-target flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-[#0F766E]"
                  >
                    <Phone className="h-4 w-4" />
                  </a>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
