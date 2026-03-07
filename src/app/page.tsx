"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Heart,
  AlertTriangle,
  Clock,
  ClipboardList,
  Activity,
  Calendar,
  MapPin,
  Phone,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";

import { AppShell } from "@/components/layout/app-shell";
import { useApp } from "@/lib/app-state";
import { INCIDENT_TYPES } from "@/lib/constants";
import {
  getGreeting,
  getFullDate,
  formatDateShort,
  getBPStatus,
  getBPLabel,
  getBPColor,
  getBPDotColor,
} from "@/lib/utils";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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

// ---------- Helpers ----------

function getBPBorderColor(status: string): string {
  switch (status) {
    case "high":
      return "border-l-red-500";
    case "low":
      return "border-l-amber-500";
    case "normal":
      return "border-l-emerald-500";
    default:
      return "border-l-zinc-300";
  }
}

function getCaregiverFirstName(name: string): string {
  return name.split(" ")[0];
}

// ---------- BP Entry Modal ----------
function BPEntryModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const { addBPReading, currentCaregiver } = useApp();
  const [systolic, setSystolic] = useState("");
  const [diastolic, setDiastolic] = useState("");
  const [pulse, setPulse] = useState("");
  const [notes, setNotes] = useState("");

  function handleSave() {
    const sys = Number(systolic);
    const dia = Number(diastolic);
    const pul = Number(pulse);
    if (!sys || !dia) {
      toast.error("Systolic and diastolic are required");
      return;
    }
    addBPReading({
      systolic: sys,
      diastolic: dia,
      pulse: pul || 0,
      notes,
      status: getBPStatus(sys, dia),
      recorded_at: new Date().toISOString(),
      caregiver_name: currentCaregiver.name,
      caregiver_id: currentCaregiver.id,
    });
    toast.success("BP reading saved");
    setSystolic("");
    setDiastolic("");
    setPulse("");
    setNotes("");
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Log Blood Pressure</DialogTitle>
          <DialogDescription>
            Record a new BP reading for Connie
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="systolic">Systolic</Label>
              <Input
                id="systolic"
                type="number"
                inputMode="numeric"
                placeholder="120"
                value={systolic}
                onChange={(e) => setSystolic(e.target.value)}
                className="h-11 text-lg"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="diastolic">Diastolic</Label>
              <Input
                id="diastolic"
                type="number"
                inputMode="numeric"
                placeholder="80"
                value={diastolic}
                onChange={(e) => setDiastolic(e.target.value)}
                className="h-11 text-lg"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pulse">Pulse (bpm)</Label>
            <Input
              id="pulse"
              type="number"
              inputMode="numeric"
              placeholder="72"
              value={pulse}
              onChange={(e) => setPulse(e.target.value)}
              className="h-11"
            />
          </div>
          <div className="space-y-1.5">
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
          <Button onClick={handleSave} className="press-scale w-full h-11 text-base">
            Save Reading
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ---------- Incident Entry Modal ----------
function IncidentEntryModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const { addIncident, currentCaregiver } = useApp();
  const [incidentType, setIncidentType] = useState<string>(INCIDENT_TYPES[0]);
  const [notes, setNotes] = useState("");

  function handleSave() {
    if (!notes.trim()) {
      toast.error("Please add notes about the incident");
      return;
    }
    addIncident({
      incident_type: incidentType,
      notes,
      recorded_at: new Date().toISOString(),
      caregiver_name: currentCaregiver.name,
      caregiver_id: currentCaregiver.id,
    });
    toast.success("Incident logged");
    setIncidentType(INCIDENT_TYPES[0]);
    setNotes("");
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Log Incident</DialogTitle>
          <DialogDescription>
            Record an incident or concern for Connie
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="space-y-1.5">
            <Label>Incident Type</Label>
            <div className="grid grid-cols-1 gap-2">
              {INCIDENT_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setIncidentType(type)}
                  className={`touch-target rounded-lg border px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                    incidentType === type
                      ? "border-[#0F766E] bg-[#F0FDFA] text-[#0F766E]"
                      : "border-border text-foreground hover:bg-muted"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="incident-notes">Notes</Label>
            <Textarea
              id="incident-notes"
              placeholder="Describe what happened..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            onClick={handleSave}
            className="press-scale w-full h-11 text-base bg-red-600 hover:bg-red-700 text-white"
          >
            Log Incident
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ---------- Clock Modal ----------
function ClockModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const { state, toggleShift, currentCaregiver } = useApp();

  function handleToggle() {
    toggleShift();
    toast.success(state.shiftActive ? "Clocked out" : "Clocked in");
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Shift Clock</DialogTitle>
          <DialogDescription>
            {currentCaregiver.name} &mdash;{" "}
            {state.shiftActive ? "Currently on shift" : "Not on shift"}
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col items-center gap-4 py-4">
          <div
            className={`flex h-20 w-20 items-center justify-center rounded-full ${
              state.shiftActive
                ? "bg-emerald-100 text-emerald-700"
                : "bg-zinc-100 text-zinc-500"
            }`}
          >
            <Clock className="h-10 w-10" />
          </div>
          <p className="text-center text-sm text-muted-foreground">
            {state.shiftActive
              ? "You are currently clocked in. Tap below to clock out."
              : "You are not clocked in. Tap below to start your shift."}
          </p>
        </div>
        <DialogFooter>
          <Button
            onClick={handleToggle}
            className={`press-scale w-full h-11 text-base ${
              state.shiftActive
                ? "bg-red-600 hover:bg-red-700 text-white"
                : "bg-emerald-600 hover:bg-emerald-700 text-white"
            }`}
          >
            {state.shiftActive ? "Clock Out" : "Clock In"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ---------- Dashboard Page ----------
export default function DashboardPage() {
  const { state, currentCaregiver } = useApp();
  const [bpModalOpen, setBpModalOpen] = useState(false);
  const [incidentModalOpen, setIncidentModalOpen] = useState(false);
  const [clockModalOpen, setClockModalOpen] = useState(false);

  const lastBP = state.bpReadings[0];
  const incidentCount = state.incidents.length;
  const caregiverFirstName = getCaregiverFirstName(currentCaregiver.name);

  // Alert-worthy BP readings (high or low, last 7 days)
  const alertReadings = state.bpReadings
    .filter((bp) => bp.status === "high" || bp.status === "low")
    .slice(0, 3);

  // Recent 4 BP readings
  const recentBP = state.bpReadings.slice(0, 4);

  // Upcoming 3 appointments sorted by date
  const upcomingAppointments = state.appointments
    .filter((a) => a.status === "scheduled")
    .sort(
      (a, b) =>
        new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime()
    )
    .slice(0, 3);

  return (
    <AppShell>
      <div className="page-enter space-y-6">
        {/* Hero Card */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0A5F59] via-[#0F766E] to-[#14B8A6] p-5 text-white shadow-lg">
          {/* Decorative circles for visual depth */}
          <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-6 -left-6 h-24 w-24 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute right-12 bottom-4 h-16 w-16 rounded-full bg-white/5" />

          <p className="relative text-sm font-medium text-white/80">
            {getFullDate()}
          </p>
          <h1 className="relative mt-1 text-2xl font-bold">
            Hey {caregiverFirstName}! <span aria-hidden="true">👋</span>
          </h1>
          <p className="relative mt-0.5 text-sm text-white/70">
            Taking care of Connie today
          </p>

          {/* Stats row */}
          <div className="relative mt-4 grid grid-cols-3 gap-3">
            {/* Blood Pressure */}
            <div className="rounded-xl bg-white/15 px-3 py-2.5 backdrop-blur-sm border border-white/20">
              <Heart className="h-4 w-4 text-white/60 mb-1" />
              <p className="text-lg font-bold leading-tight">
                {lastBP ? `${lastBP.systolic}/${lastBP.diastolic}` : "--/--"}
              </p>
              <p className="text-[10px] font-medium tracking-wider text-white/70 mt-0.5">
                Blood Pressure
              </p>
            </div>

            {/* Your Shift */}
            <div className="rounded-xl bg-white/15 px-3 py-2.5 backdrop-blur-sm border border-white/20">
              <Clock className="h-4 w-4 text-white/60 mb-1" />
              <p className="text-lg font-bold leading-tight">
                {state.shiftActive ? "Active" : "Off"}
              </p>
              <p className="text-[10px] font-medium tracking-wider text-white/70 mt-0.5">
                Your Shift
              </p>
            </div>

            {/* Incidents */}
            <div className="rounded-xl bg-white/15 px-3 py-2.5 backdrop-blur-sm border border-white/20">
              <AlertTriangle className="h-4 w-4 text-white/60 mb-1" />
              <p className="text-lg font-bold leading-tight">{incidentCount}</p>
              <p className="text-[10px] font-medium tracking-wider text-white/70 mt-0.5">
                Incidents
              </p>
            </div>
          </div>
        </div>

        {/* Alerts Section */}
        {alertReadings.length > 0 ? (
          <div className="space-y-2.5">
            <h2 className="text-sm font-semibold text-muted-foreground tracking-wide px-1">
              Alerts
            </h2>
            {alertReadings.map((bp) => (
              <Link
                key={bp.id}
                href="/log"
                className={`page-enter flex items-center gap-3 rounded-xl border p-3 transition-colors active:opacity-80 ${
                  bp.status === "high"
                    ? "border-red-200 bg-red-50"
                    : "border-amber-200 bg-amber-50"
                }`}
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                    bp.status === "high"
                      ? "bg-red-100 text-red-600"
                      : "bg-amber-100 text-amber-600"
                  }`}
                >
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-sm font-semibold ${
                      bp.status === "high" ? "text-red-700" : "text-amber-700"
                    }`}
                  >
                    BP {getBPLabel(bp.status)}: {bp.systolic}/{bp.diastolic}
                  </p>
                  <p
                    className={`text-xs ${
                      bp.status === "high"
                        ? "text-red-600/70"
                        : "text-amber-600/70"
                    }`}
                  >
                    {formatDateShort(bp.recorded_at)}
                    {bp.caregiver_name && ` - ${bp.caregiver_name}`}
                  </p>
                  <p
                    className={`text-[10px] mt-0.5 ${
                      bp.status === "high"
                        ? "text-red-500/60"
                        : "text-amber-500/60"
                    }`}
                  >
                    Tap to view details
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="space-y-2.5">
            <h2 className="text-sm font-semibold text-muted-foreground tracking-wide px-1">
              Alerts
            </h2>
            <div className="page-enter flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-emerald-700">
                  All Clear
                </p>
                <p className="text-xs text-emerald-600/70">
                  Connie&apos;s readings are looking good today!{" "}
                  <span aria-hidden="true">💚</span>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="space-y-2.5">
          <h2 className="text-sm font-semibold text-muted-foreground tracking-wide px-1">
            Quick actions
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {/* Log BP */}
            <button
              onClick={() => setBpModalOpen(true)}
              className="touch-target transition-spring press-scale flex flex-col items-center gap-1.5 rounded-3xl bg-gradient-to-br from-violet-500 to-violet-600 py-5 px-4 text-white shadow-md shadow-violet-500/25"
            >
              <Heart className="h-7 w-7" />
              <span className="text-sm font-semibold">Log BP</span>
              <span className="text-[11px] text-white/70">
                Record a reading
              </span>
            </button>

            {/* Log Incident */}
            <button
              onClick={() => setIncidentModalOpen(true)}
              className="touch-target transition-spring press-scale flex flex-col items-center gap-1.5 rounded-3xl bg-gradient-to-br from-red-500 to-red-600 py-5 px-4 text-white shadow-md shadow-red-500/25"
            >
              <AlertTriangle className="h-7 w-7" />
              <span className="text-sm font-semibold">Log Incident</span>
              <span className="text-[11px] text-white/70">
                Report a concern
              </span>
            </button>

            {/* Clock In/Out */}
            <button
              onClick={() => setClockModalOpen(true)}
              className="touch-target transition-spring press-scale flex flex-col items-center gap-1.5 rounded-3xl border border-border bg-white py-5 px-4 text-foreground shadow-sm"
            >
              <Clock
                className={`h-7 w-7 ${
                  state.shiftActive ? "text-emerald-600" : "text-muted-foreground"
                }`}
              />
              <span className="text-sm font-semibold">
                {state.shiftActive ? "Clock Out" : "Clock In"}
              </span>
              <span className="text-[11px] text-muted-foreground">
                {state.shiftActive ? "End your shift" : "Start your shift"}
              </span>
            </button>

            {/* View Full Log */}
            <Link
              href="/log"
              className="touch-target transition-spring press-scale flex flex-col items-center gap-1.5 rounded-3xl border border-border bg-white py-5 px-4 text-foreground shadow-sm"
            >
              <ClipboardList className="h-7 w-7 text-muted-foreground" />
              <span className="text-sm font-semibold">View Full Log</span>
              <span className="text-[11px] text-muted-foreground">
                See all history
              </span>
            </Link>
          </div>
        </div>

        {/* Recent BP Readings */}
        {recentBP.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-[#0F766E]" />
                  Recent BP readings
                </span>
                <Link
                  href="/log"
                  className="text-xs font-medium text-[#0F766E] hover:underline"
                >
                  View All &rarr;
                </Link>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {recentBP.map((bp) => {
                const statusColor = getBPColor(bp.status);
                const dotColor = getBPDotColor(bp.status);
                const borderColor = getBPBorderColor(bp.status);
                const notePreview =
                  bp.notes && bp.notes.length > 50
                    ? bp.notes.slice(0, 50) + "..."
                    : bp.notes;
                return (
                  <div
                    key={bp.id}
                    className={`flex items-center gap-3 rounded-lg border border-border/60 border-l-[3px] p-3 ${borderColor}`}
                  >
                    <div
                      className={`h-3 w-3 shrink-0 rounded-full ${dotColor}`}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold text-foreground">
                          {bp.systolic}/{bp.diastolic}
                        </span>
                        <Badge
                          className={`text-[10px] px-1.5 py-0 ${statusColor} border-0`}
                        >
                          {getBPLabel(bp.status)}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-muted-foreground">
                          {bp.pulse ? `${bp.pulse} bpm` : ""}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {formatDateShort(bp.recorded_at)}
                        </span>
                      </div>
                      {notePreview && (
                        <p className="text-[11px] text-muted-foreground/70 mt-0.5 truncate">
                          {notePreview}
                        </p>
                      )}
                    </div>
                    {bp.caregiver_name && (
                      <span className="text-xs text-muted-foreground shrink-0">
                        {bp.caregiver_name}
                      </span>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>
        )}

        {/* Upcoming Appointments */}
        {upcomingAppointments.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#7C3AED]" />
                  Upcoming appointments
                </span>
                <Link
                  href="/client"
                  className="text-xs font-medium text-[#7C3AED] hover:underline"
                >
                  View All &rarr;
                </Link>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {upcomingAppointments.map((appt) => (
                <div
                  key={appt.id}
                  className="flex items-start gap-3 rounded-lg border border-border/60 bg-violet-50/50 p-3"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-100 text-violet-600">
                    <Calendar className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground">
                      {appt.doctor_name}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {formatDateShort(appt.scheduled_at)}
                      {appt.time && ` at ${appt.time}`}
                    </p>
                    {appt.location && (
                      <div className="flex items-center gap-1 mt-1">
                        <MapPin className="h-3 w-3 text-muted-foreground" />
                        <Badge
                          variant="secondary"
                          className="text-[10px] px-1.5 py-0"
                        >
                          {appt.location}
                        </Badge>
                      </div>
                    )}
                    {appt.notes && (
                      <p className="text-[11px] text-muted-foreground/70 mt-1 truncate">
                        {appt.notes}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Emergency Quick Access */}
        <div className="rounded-2xl border-2 border-red-300 bg-red-50 p-4 animate-pulse-border">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
              <Phone className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-red-700">
                Emergency? Call 911
              </p>
              <p className="text-xs text-red-600/70">
                Tap the number below for immediate help
              </p>
            </div>
          </div>
          <div className="space-y-2">
            <a
              href="tel:911"
              className="press-scale flex items-center gap-3 rounded-xl bg-red-600 px-4 py-3 text-white shadow-md transition-colors active:bg-red-700"
            >
              <Phone className="h-5 w-5" />
              <span className="text-base font-bold">Call 911</span>
            </a>
            <div className="grid grid-cols-2 gap-2">
              <a
                href="tel:+13035550191"
                className="press-scale flex flex-col items-center rounded-xl border border-red-200 bg-white px-3 py-2.5 text-center transition-colors active:bg-red-50"
              >
                <span className="text-xs font-semibold text-foreground">
                  Dr. Pope
                </span>
                <span className="text-xs text-muted-foreground">
                  (303) 555-0191
                </span>
              </a>
              <a
                href="tel:+13035550142"
                className="press-scale flex flex-col items-center rounded-xl border border-red-200 bg-white px-3 py-2.5 text-center transition-colors active:bg-red-50"
              >
                <span className="text-xs font-semibold text-foreground">
                  Dr. Vaughn
                </span>
                <span className="text-xs text-muted-foreground">
                  (303) 555-0142
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <BPEntryModal open={bpModalOpen} onOpenChange={setBpModalOpen} />
      <IncidentEntryModal
        open={incidentModalOpen}
        onOpenChange={setIncidentModalOpen}
      />
      <ClockModal open={clockModalOpen} onOpenChange={setClockModalOpen} />
    </AppShell>
  );
}
