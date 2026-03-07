"use client";

import { useState } from "react";
import { Heart, Trash2, Plus, Activity } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/lib/app-state";
import { getBPStatus, formatDateShort } from "@/lib/utils";
import { BPBadge } from "@/components/shared/bp-badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

interface BPLogProps {
  dialogOpen: boolean;
  onDialogOpenChange: (open: boolean) => void;
}

export function BPLog({ dialogOpen, onDialogOpenChange }: BPLogProps) {
  const { state, currentCaregiver, addBPReading, deleteBPReading } = useApp();
  const readings = state.bpReadings;

  const [systolic, setSystolic] = useState("");
  const [diastolic, setDiastolic] = useState("");
  const [pulse, setPulse] = useState("");
  const [notes, setNotes] = useState("");

  function resetForm() {
    setSystolic("");
    setDiastolic("");
    setPulse("");
    setNotes("");
  }

  function handleSave() {
    const sys = Number(systolic);
    const dia = Number(diastolic);
    const pul = Number(pulse);

    if (!systolic || !diastolic || !pulse) {
      toast.error("Please fill in all BP fields.");
      return;
    }

    if (sys < 40 || sys > 300) {
      toast.error("Systolic must be between 40 and 300.");
      return;
    }
    if (dia < 20 || dia > 200) {
      toast.error("Diastolic must be between 20 and 200.");
      return;
    }
    if (pul < 30 || pul > 250) {
      toast.error("Pulse must be between 30 and 250.");
      return;
    }

    const status = getBPStatus(sys, dia);

    addBPReading({
      systolic: sys,
      diastolic: dia,
      pulse: pul,
      notes: notes.trim() || "No notes.",
      status,
      caregiver_name: currentCaregiver.name,
      caregiver_id: currentCaregiver.id,
      recorded_at: new Date().toISOString(),
    });

    toast.success("BP reading saved.");
    resetForm();
    onDialogOpenChange(false);
  }

  function handleDelete(id: string) {
    deleteBPReading(id);
    toast.success("BP reading deleted.");
  }

  return (
    <>
      {readings.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
            <Heart className="h-6 w-6 text-muted-foreground" />
          </div>
          <p className="text-sm text-muted-foreground">
            No blood pressure readings yet.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onDialogOpenChange(true)}
          >
            <Plus className="h-4 w-4" />
            Add First Reading
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {readings.map((reading) => (
            <Card key={reading.id} size="sm">
              <CardContent className="flex flex-col gap-2">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="text-2xl font-bold text-foreground tracking-tight">
                      {reading.systolic}/{reading.diastolic}
                    </div>
                    <BPBadge status={reading.status} />
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    className="text-muted-foreground hover:text-destructive"
                    onClick={() => handleDelete(reading.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>

                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Activity className="h-3 w-3" />
                    {reading.pulse} bpm
                  </span>
                  <span>{formatDateShort(reading.recorded_at)}</span>
                  {reading.caregiver_name && (
                    <span className="font-medium text-foreground/70">
                      {reading.caregiver_name}
                    </span>
                  )}
                </div>

                {reading.notes && (
                  <div className="rounded-lg bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
                    {reading.notes}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add BP Dialog */}
      <Dialog open={dialogOpen} onOpenChange={onDialogOpenChange}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Add BP Reading</DialogTitle>
            <DialogDescription>
              Record by {currentCaregiver.name} at{" "}
              {new Date().toLocaleString("en-US", {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="bp-systolic">Systolic</Label>
                <Input
                  id="bp-systolic"
                  type="number"
                  placeholder="120"
                  min={40}
                  max={300}
                  value={systolic}
                  onChange={(e) => setSystolic(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="bp-diastolic">Diastolic</Label>
                <Input
                  id="bp-diastolic"
                  type="number"
                  placeholder="80"
                  min={20}
                  max={200}
                  value={diastolic}
                  onChange={(e) => setDiastolic(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="bp-pulse">Pulse</Label>
                <Input
                  id="bp-pulse"
                  type="number"
                  placeholder="72"
                  min={30}
                  max={250}
                  value={pulse}
                  onChange={(e) => setPulse(e.target.value)}
                />
              </div>
            </div>

            {systolic && diastolic && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Status:</span>
                <BPBadge status={getBPStatus(Number(systolic), Number(diastolic))} />
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="bp-notes">Notes</Label>
              <Textarea
                id="bp-notes"
                placeholder="Any observations..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => onDialogOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              <Heart className="h-4 w-4" />
              Save Reading
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
