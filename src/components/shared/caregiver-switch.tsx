"use client";

import { Check } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/lib/app-state";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

interface CaregiverSwitchProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CaregiverSwitch({ open, onOpenChange }: CaregiverSwitchProps) {
  const { state, currentCaregiver, switchCaregiver } = useApp();
  const { isAdmin } = useAuth();

  function handleSwitch(id: string) {
    if (id === currentCaregiver.id) {
      onOpenChange(false);
      return;
    }

    const target = state.caregivers.find((c) => c.id === id);
    if (!target) return;

    switchCaregiver(id);
    onOpenChange(false);
    toast.success(`Switched to ${target.name}`);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{isAdmin ? "Switch Caregiver" : "Your Profile"}</DialogTitle>
          <DialogDescription>
            {isAdmin
              ? "Select who is currently on shift."
              : "You are signed in as this caregiver."}
          </DialogDescription>
        </DialogHeader>

        {isAdmin ? (
          <div className="flex flex-col gap-2">
            {state.caregivers.map((caregiver) => {
              const isCurrent = caregiver.id === currentCaregiver.id;
              return (
                <button
                  key={caregiver.id}
                  onClick={() => handleSwitch(caregiver.id)}
                  className={cn(
                    "touch-target flex items-center gap-3 rounded-lg border px-3 py-3 text-left transition-colors",
                    isCurrent
                      ? "border-[#0F766E] bg-[#F0FDFA]"
                      : "border-border hover:bg-muted"
                  )}
                >
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
                    style={{ backgroundColor: caregiver.color }}
                  >
                    {caregiver.initials}
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-foreground">
                      {caregiver.name}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {caregiver.role}
                    </div>
                  </div>
                  {isCurrent && (
                    <Check className="h-5 w-5 text-[#0F766E]" />
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center gap-3 rounded-lg border border-[#0F766E] bg-[#F0FDFA] px-3 py-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
              style={{ backgroundColor: currentCaregiver.color }}
            >
              {currentCaregiver.initials}
            </div>
            <div className="flex-1">
              <div className="text-sm font-medium text-foreground">
                {currentCaregiver.name}
              </div>
              <div className="text-xs text-muted-foreground">
                {currentCaregiver.role}
              </div>
            </div>
            <Check className="h-5 w-5 text-[#0F766E]" />
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
