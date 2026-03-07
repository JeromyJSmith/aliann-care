"use client";

import { useState } from "react";
import {
  Pill,
  Stethoscope,
  Phone,
  Calendar,
  Plus,
  Trash2,
  MapPin,
  Shield,
  Activity,
  Footprints,
  Weight,
  AlertTriangle,
  User,
} from "lucide-react";
import { toast } from "sonner";

import { AppShell } from "@/components/layout/app-shell";
import { useApp } from "@/lib/app-state";
import { formatDateShort, getBPLabel } from "@/lib/utils";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

// ---------- Add Medication Modal ----------
function AddMedicationModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const { addMedication } = useApp();
  const [name, setName] = useState("");
  const [dose, setDose] = useState("");
  const [schedule, setSchedule] = useState("");
  const [purpose, setPurpose] = useState("");

  function handleSave() {
    if (!name.trim() || !dose.trim()) {
      toast.error("Name and dose are required");
      return;
    }
    addMedication({
      name: name.trim(),
      dose: dose.trim(),
      schedule: schedule.trim(),
      purpose: purpose.trim(),
      active: true,
    });
    toast.success("Medication added");
    setName("");
    setDose("");
    setSchedule("");
    setPurpose("");
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Medication</DialogTitle>
          <DialogDescription>
            Add a new medication to Connie&apos;s profile
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="med-name">Medication Name</Label>
            <Input
              id="med-name"
              placeholder="e.g. Carbidopa-Levodopa"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-11"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="med-dose">Dose</Label>
            <Input
              id="med-dose"
              placeholder="e.g. 25-100mg"
              value={dose}
              onChange={(e) => setDose(e.target.value)}
              className="h-11"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="med-schedule">Schedule / Time</Label>
            <Input
              id="med-schedule"
              placeholder="e.g. 8am / 12pm / 4pm"
              value={schedule}
              onChange={(e) => setSchedule(e.target.value)}
              className="h-11"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="med-purpose">Purpose</Label>
            <Input
              id="med-purpose"
              placeholder="e.g. Parkinson's symptom control"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              className="h-11"
            />
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleSave} className="w-full h-11 text-base">
            Save Medication
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ---------- Add Doctor Modal ----------
function AddDoctorModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const { addDoctor } = useApp();
  const [name, setName] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [phone, setPhone] = useState("");

  function handleSave() {
    if (!name.trim() || !specialty.trim()) {
      toast.error("Name and specialty are required");
      return;
    }
    addDoctor({
      name: name.trim(),
      specialty: specialty.trim(),
      phone: phone.trim(),
    });
    toast.success("Doctor added");
    setName("");
    setSpecialty("");
    setPhone("");
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Doctor</DialogTitle>
          <DialogDescription>
            Add a physician to Connie&apos;s care team
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="doc-name">Doctor Name</Label>
            <Input
              id="doc-name"
              placeholder="e.g. Dr. Smith"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-11"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="doc-specialty">Specialty</Label>
            <Input
              id="doc-specialty"
              placeholder="e.g. Neurology"
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              className="h-11"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="doc-phone">Phone</Label>
            <Input
              id="doc-phone"
              type="tel"
              placeholder="(303) 555-0100"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="h-11"
            />
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleSave} className="w-full h-11 text-base">
            Save Doctor
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ---------- Add Appointment Modal ----------
function AddAppointmentModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const { addAppointment, state } = useApp();
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [doctorName, setDoctorName] = useState(
    state.doctors[0]?.name ?? ""
  );
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");

  function handleSave() {
    if (!date || !doctorName.trim()) {
      toast.error("Date and doctor are required");
      return;
    }
    addAppointment({
      scheduled_at: date,
      time: time.trim(),
      doctor_name: doctorName.trim(),
      location: location.trim(),
      notes: notes.trim(),
      status: "scheduled",
    });
    toast.success("Appointment added");
    setDate("");
    setTime("");
    setDoctorName(state.doctors[0]?.name ?? "");
    setLocation("");
    setNotes("");
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Appointment</DialogTitle>
          <DialogDescription>
            Schedule a new appointment for Connie
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="appt-date">Date</Label>
              <Input
                id="appt-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="h-11"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="appt-time">Time</Label>
              <Input
                id="appt-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="h-11"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Doctor</Label>
            <div className="grid grid-cols-1 gap-2">
              {state.doctors.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => setDoctorName(doc.name)}
                  className={`touch-target rounded-lg border px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                    doctorName === doc.name
                      ? "border-[#0F766E] bg-[#F0FDFA] text-[#0F766E]"
                      : "border-border text-foreground hover:bg-muted"
                  }`}
                >
                  {doc.name}
                  <span className="block text-xs font-normal text-muted-foreground">
                    {doc.specialty}
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="appt-location">Location</Label>
            <Input
              id="appt-location"
              placeholder="Clinic name / address"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="h-11"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="appt-notes">Notes</Label>
            <Textarea
              id="appt-notes"
              placeholder="Purpose, prep instructions..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
            />
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleSave} className="w-full h-11 text-base">
            Save Appointment
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ---------- Client Profile Page ----------
export default function ClientPage() {
  const { state, deleteMedication, deleteAppointment } = useApp();
  const [medModalOpen, setMedModalOpen] = useState(false);
  const [docModalOpen, setDocModalOpen] = useState(false);
  const [apptModalOpen, setApptModalOpen] = useState(false);

  const patient = state.patient;
  const conditions = state.conditions;
  const medications = state.medications.filter((m) => m.active);
  const doctors = state.doctors;
  const contacts = state.contacts;
  const appointments = state.appointments
    .filter((a) => a.status === "scheduled")
    .sort(
      (a, b) =>
        new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime()
    );

  // Latest BP for health overview
  const lastBP = state.bpReadings[0];
  const bpStatusText = lastBP
    ? `${lastBP.systolic}/${lastBP.diastolic} (${getBPLabel(lastBP.status)})`
    : "No readings";

  // Condition tags for the hero
  const conditionTags = conditions.map((c) => c.condition_name);
  if (patient.weight_lbs) {
    conditionTags.push(`~${patient.weight_lbs} lbs`);
  }

  return (
    <AppShell>
      <div className="space-y-4 px-4 py-4">
        {/* Profile Hero */}
        <div className="rounded-2xl bg-gradient-to-br from-[#7C3AED] to-[#A78BFA] p-5 text-white shadow-lg">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white/20 text-3xl backdrop-blur-sm">
              👵
            </div>
            <div>
              <h1 className="text-2xl font-bold">{patient.name}</h1>
              <p className="text-sm text-white/80">
                81 years old &middot; Turning 82 in April
              </p>
            </div>
          </div>

          {/* Condition tags */}
          <div className="mt-4 flex flex-wrap gap-2">
            {conditionTags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-white/20 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Health Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#0F766E]" />
              Health Overview
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {/* Conditions */}
            {conditions.map((cond) => (
              <div
                key={cond.id}
                className="flex items-start gap-3 rounded-lg bg-muted/50 p-3"
              >
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F0FDFA] text-[#0F766E]">
                  <Stethoscope className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {cond.condition_name}
                  </p>
                  {cond.duration && (
                    <p className="text-xs text-muted-foreground">{cond.duration}</p>
                  )}
                  {cond.notes && (
                    <p className="mt-1 text-xs text-muted-foreground">{cond.notes}</p>
                  )}
                </div>
              </div>
            ))}

            {/* BP Status */}
            <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-500">
                <Activity className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Blood Pressure Status
                </p>
                <p className="text-xs text-muted-foreground">
                  Last reading: {bpStatusText}
                </p>
              </div>
            </div>

            {/* Mobility Aid */}
            {patient.mobility_aid && (
              <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-500">
                  <Footprints className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    Mobility Aid
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {patient.mobility_aid}
                  </p>
                </div>
              </div>
            )}

            {/* Weight */}
            {patient.weight_lbs && (
              <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-500">
                  <Weight className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">Weight</p>
                  <p className="text-xs text-muted-foreground">
                    ~{patient.weight_lbs} lbs
                  </p>
                </div>
              </div>
            )}

            {/* Emergency Protocol */}
            {patient.emergency_protocol && (
              <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
                  <AlertTriangle className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-red-700">
                    Emergency Protocol
                  </p>
                  <p className="text-xs text-red-600">
                    {patient.emergency_protocol}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Medications */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Pill className="h-4 w-4 text-[#7C3AED]" />
              Medications
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {medications.map((med) => (
              <div
                key={med.id}
                className="flex items-start gap-3 rounded-lg border border-border/60 p-3"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-50 text-violet-600">
                  <Pill className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground">
                    {med.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {med.dose} &middot; {med.schedule}
                  </p>
                  {med.purpose && (
                    <p className="mt-0.5 text-xs text-muted-foreground italic">
                      {med.purpose}
                    </p>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="shrink-0 text-muted-foreground hover:text-red-500"
                  onClick={() => {
                    deleteMedication(med.id);
                    toast.success("Medication removed");
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}

            <Button
              variant="outline"
              className="w-full h-11 touch-target"
              onClick={() => setMedModalOpen(true)}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Medication
            </Button>
          </CardContent>
        </Card>

        {/* Physicians */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Stethoscope className="h-4 w-4 text-[#0F766E]" />
              Physicians
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {doctors.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center gap-3 rounded-lg border border-border/60 p-3"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F0FDFA] text-[#0F766E]">
                  <User className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground">
                    {doc.name}
                  </p>
                  <p className="text-xs text-muted-foreground">{doc.specialty}</p>
                </div>
                {doc.phone && (
                  <a
                    href={`tel:${doc.phone}`}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 transition-colors hover:bg-emerald-100 touch-target"
                  >
                    <Phone className="h-5 w-5" />
                  </a>
                )}
              </div>
            ))}

            <Button
              variant="outline"
              className="w-full h-11 touch-target"
              onClick={() => setDocModalOpen(true)}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Doctor
            </Button>
          </CardContent>
        </Card>

        {/* Emergency Contacts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-red-500" />
              Emergency Contacts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {contacts.map((contact) => (
              <div
                key={contact.id}
                className="flex items-center gap-3 rounded-lg border border-border/60 p-3"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-500">
                  <User className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground">
                    {contact.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {contact.relation}
                  </p>
                </div>
                {contact.phone && (
                  <a
                    href={`tel:${contact.phone}`}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 transition-colors hover:bg-emerald-100 touch-target"
                  >
                    <Phone className="h-5 w-5" />
                  </a>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Appointments */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#7C3AED]" />
              Appointments
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {appointments.map((appt) => (
              <div
                key={appt.id}
                className="flex items-start gap-3 rounded-lg border border-border/60 p-3"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-50 text-violet-600">
                  <Calendar className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground">
                    {appt.doctor_name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDateShort(appt.scheduled_at)}
                    {appt.time && ` at ${appt.time}`}
                  </p>
                  {appt.location && (
                    <div className="flex items-center gap-1 mt-1">
                      <MapPin className="h-3 w-3 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">
                        {appt.location}
                      </span>
                    </div>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="shrink-0 text-muted-foreground hover:text-red-500"
                  onClick={() => {
                    deleteAppointment(appt.id);
                    toast.success("Appointment removed");
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}

            {appointments.length === 0 && (
              <p className="text-center text-sm text-muted-foreground py-4">
                No upcoming appointments
              </p>
            )}

            <Button
              variant="outline"
              className="w-full h-11 touch-target"
              onClick={() => setApptModalOpen(true)}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Appointment
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Modals */}
      <AddMedicationModal open={medModalOpen} onOpenChange={setMedModalOpen} />
      <AddDoctorModal open={docModalOpen} onOpenChange={setDocModalOpen} />
      <AddAppointmentModal open={apptModalOpen} onOpenChange={setApptModalOpen} />
    </AppShell>
  );
}
