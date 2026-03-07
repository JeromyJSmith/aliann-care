"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/lib/auth-context";
import { useApp } from "@/lib/app-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Shield,
  UserPlus,
  Trash2,
  Pencil,
  Plus,
  Users,
  Heart,
  Calendar,
  Phone,
  Stethoscope,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { Caregiver, EmergencyContact, Shift } from "@/types/database";

type Tab = "team" | "patient" | "schedule" | "contacts";

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: "team", label: "Team", icon: Users },
  { id: "patient", label: "Patient", icon: Heart },
  { id: "schedule", label: "Schedule", icon: Calendar },
  { id: "contacts", label: "Contacts", icon: Phone },
];

const DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

// ─── Team Tab ────────────────────────────────────────────────────────────────

function TeamTab() {
  const { state, currentCaregiver, addCaregiver, updateCaregiver, removeCaregiver } = useApp();

  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Caregiver | null>(null);

  // Add form
  const [addName, setAddName] = useState("");
  const [addInitials, setAddInitials] = useState("");
  const [addRole, setAddRole] = useState("");
  const [addPhone, setAddPhone] = useState("");
  const [addColor, setAddColor] = useState("#0F766E");

  // Edit form
  const [editName, setEditName] = useState("");
  const [editInitials, setEditInitials] = useState("");
  const [editRole, setEditRole] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editColor, setEditColor] = useState("");

  function resetAddForm() {
    setAddName("");
    setAddInitials("");
    setAddRole("");
    setAddPhone("");
    setAddColor("#0F766E");
  }

  function openEdit(cg: Caregiver) {
    setEditTarget(cg);
    setEditName(cg.name);
    setEditInitials(cg.initials);
    setEditRole(cg.role);
    setEditPhone(cg.phone || "");
    setEditColor(cg.color);
    setEditOpen(true);
  }

  function handleAdd() {
    if (!addName.trim() || !addInitials.trim() || !addRole.trim()) {
      toast.error("Name, initials, and role are required");
      return;
    }
    addCaregiver({
      name: addName.trim(),
      initials: addInitials.trim().toUpperCase(),
      role: addRole.trim(),
      phone: addPhone.trim() || undefined,
      color: addColor,
    });
    toast.success(`Added ${addName.trim()}`);
    resetAddForm();
    setAddOpen(false);
  }

  function handleEdit() {
    if (!editTarget) return;
    if (!editName.trim() || !editInitials.trim() || !editRole.trim()) {
      toast.error("Name, initials, and role are required");
      return;
    }
    updateCaregiver(editTarget.id, {
      name: editName.trim(),
      initials: editInitials.trim().toUpperCase(),
      role: editRole.trim(),
      phone: editPhone.trim() || undefined,
      color: editColor,
    });
    toast.success(`Updated ${editName.trim()}`);
    setEditOpen(false);
    setEditTarget(null);
  }

  function handleDelete(cg: Caregiver) {
    if (cg.id === currentCaregiver.id) {
      toast.error("You cannot remove yourself");
      return;
    }
    if (!confirm(`Remove ${cg.name} from the care team?`)) return;
    removeCaregiver(cg.id);
    toast.success(`Removed ${cg.name}`);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide px-1">
          Caregivers ({state.caregivers.length})
        </h2>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger render={<Button size="sm" className="rounded-xl" />}>
            <UserPlus className="mr-1.5 h-4 w-4" />
            Add Caregiver
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Add Caregiver</DialogTitle>
              <DialogDescription>Add a new member to the care team.</DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="add-cg-name">Name</Label>
                <Input id="add-cg-name" value={addName} onChange={(e) => setAddName(e.target.value)} placeholder="Full name" className="h-11 rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="add-cg-initials">Initials</Label>
                  <Input id="add-cg-initials" value={addInitials} onChange={(e) => setAddInitials(e.target.value)} placeholder="AB" maxLength={3} className="h-11 rounded-xl uppercase" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="add-cg-color">Color</Label>
                  <div className="flex items-center gap-2">
                    <input type="color" id="add-cg-color" value={addColor} onChange={(e) => setAddColor(e.target.value)} className="h-11 w-11 cursor-pointer rounded-xl border-0 p-0.5" />
                    <Input value={addColor} onChange={(e) => setAddColor(e.target.value)} className="h-11 rounded-xl font-mono text-xs flex-1" />
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="add-cg-role">Role</Label>
                <Input id="add-cg-role" value={addRole} onChange={(e) => setAddRole(e.target.value)} placeholder="e.g. CNA, RN, Lead Caregiver" className="h-11 rounded-xl" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="add-cg-phone">Phone</Label>
                <Input id="add-cg-phone" type="tel" value={addPhone} onChange={(e) => setAddPhone(e.target.value)} placeholder="(555) 123-4567" className="h-11 rounded-xl" />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleAdd} className="rounded-xl">Add Caregiver</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-xl border bg-card">
        {state.caregivers.map((cg, i) => {
          const isYou = cg.id === currentCaregiver.id;
          return (
            <div key={cg.id}>
              {i > 0 && <Separator />}
              <div className="flex items-center gap-3 px-3 py-3">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
                  style={{ backgroundColor: cg.color }}
                >
                  {cg.initials}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium truncate">{cg.name}</span>
                    {isYou && (
                      <span className="text-[10px] font-semibold text-[#0F766E] bg-[#F0FDFA] px-1.5 py-0.5 rounded">
                        You
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{cg.role}</span>
                    {cg.phone && <span>{cg.phone}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(cg)}
                    className="rounded-lg p-2 hover:bg-muted transition-colors"
                    title="Edit caregiver"
                  >
                    <Pencil className="h-4 w-4 text-muted-foreground" />
                  </button>
                  {!isYou && (
                    <button
                      type="button"
                      onClick={() => handleDelete(cg)}
                      className="rounded-lg p-2 hover:bg-red-50 transition-colors"
                      title="Remove caregiver"
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Caregiver</DialogTitle>
            <DialogDescription>Update {editTarget?.name}&apos;s information.</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-cg-name">Name</Label>
              <Input id="edit-cg-name" value={editName} onChange={(e) => setEditName(e.target.value)} className="h-11 rounded-xl" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="edit-cg-initials">Initials</Label>
                <Input id="edit-cg-initials" value={editInitials} onChange={(e) => setEditInitials(e.target.value)} maxLength={3} className="h-11 rounded-xl uppercase" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="edit-cg-color">Color</Label>
                <div className="flex items-center gap-2">
                  <input type="color" id="edit-cg-color" value={editColor} onChange={(e) => setEditColor(e.target.value)} className="h-11 w-11 cursor-pointer rounded-xl border-0 p-0.5" />
                  <Input value={editColor} onChange={(e) => setEditColor(e.target.value)} className="h-11 rounded-xl font-mono text-xs flex-1" />
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-cg-role">Role</Label>
              <Input id="edit-cg-role" value={editRole} onChange={(e) => setEditRole(e.target.value)} className="h-11 rounded-xl" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-cg-phone">Phone</Label>
              <Input id="edit-cg-phone" type="tel" value={editPhone} onChange={(e) => setEditPhone(e.target.value)} className="h-11 rounded-xl" />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleEdit} className="rounded-xl">Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Patient Tab ─────────────────────────────────────────────────────────────

function PatientTab() {
  const { state, updatePatient, addCondition, deleteCondition } = useApp();
  const { patient, conditions } = state;

  const [name, setName] = useState(patient.name);
  const [dob, setDob] = useState(patient.dob || "");
  const [weight, setWeight] = useState(patient.weight_lbs?.toString() || "");
  const [mobilityAid, setMobilityAid] = useState(patient.mobility_aid || "");
  const [emergencyProtocol, setEmergencyProtocol] = useState(patient.emergency_protocol || "");

  const [condOpen, setCondOpen] = useState(false);
  const [condName, setCondName] = useState("");
  const [condDuration, setCondDuration] = useState("");
  const [condNotes, setCondNotes] = useState("");

  function handleSavePatient() {
    updatePatient({
      name: name.trim(),
      dob: dob || undefined,
      weight_lbs: weight ? Number(weight) : undefined,
      mobility_aid: mobilityAid.trim() || undefined,
      emergency_protocol: emergencyProtocol.trim() || undefined,
    });
    toast.success("Patient profile updated");
  }

  function handleAddCondition() {
    if (!condName.trim()) {
      toast.error("Condition name is required");
      return;
    }
    addCondition({
      patient_id: patient.id,
      condition_name: condName.trim(),
      duration: condDuration.trim() || undefined,
      notes: condNotes.trim() || undefined,
    });
    toast.success(`Added ${condName.trim()}`);
    setCondName("");
    setCondDuration("");
    setCondNotes("");
    setCondOpen(false);
  }

  function handleDeleteCondition(id: string, label: string) {
    if (!confirm(`Remove "${label}" from conditions?`)) return;
    deleteCondition(id);
    toast.success(`Removed ${label}`);
  }

  return (
    <div className="space-y-6">
      {/* Patient profile form */}
      <div className="rounded-xl border bg-card p-4 space-y-4">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          Patient Profile
        </h2>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pt-name">Name</Label>
            <Input id="pt-name" value={name} onChange={(e) => setName(e.target.value)} className="h-11 rounded-xl" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="pt-dob">Date of Birth</Label>
              <Input id="pt-dob" type="date" value={dob} onChange={(e) => setDob(e.target.value)} className="h-11 rounded-xl" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="pt-weight">Weight (lbs)</Label>
              <Input id="pt-weight" type="number" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="e.g. 135" className="h-11 rounded-xl" />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pt-mobility">Mobility Aid</Label>
            <Input id="pt-mobility" value={mobilityAid} onChange={(e) => setMobilityAid(e.target.value)} placeholder="e.g. Wheelchair, Walker" className="h-11 rounded-xl" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pt-protocol">Emergency Protocol</Label>
            <Textarea
              id="pt-protocol"
              value={emergencyProtocol}
              onChange={(e) => setEmergencyProtocol(e.target.value)}
              placeholder="Steps to follow in an emergency..."
              className="rounded-xl"
            />
          </div>
          <Button onClick={handleSavePatient} className="rounded-xl w-full sm:w-auto sm:self-end">
            Save Profile
          </Button>
        </div>
      </div>

      {/* Conditions */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Conditions ({conditions.length})
          </h2>
          <Dialog open={condOpen} onOpenChange={setCondOpen}>
            <DialogTrigger render={<Button size="sm" variant="outline" className="rounded-xl" />}>
              <Plus className="mr-1.5 h-4 w-4" />
              Add Condition
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Add Condition</DialogTitle>
                <DialogDescription>Add a medical condition for {patient.name}.</DialogDescription>
              </DialogHeader>
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="cond-name">Condition Name</Label>
                  <Input id="cond-name" value={condName} onChange={(e) => setCondName(e.target.value)} placeholder="e.g. Hypertension" className="h-11 rounded-xl" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="cond-duration">Duration</Label>
                  <Input id="cond-duration" value={condDuration} onChange={(e) => setCondDuration(e.target.value)} placeholder="e.g. 5 years" className="h-11 rounded-xl" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="cond-notes">Notes</Label>
                  <Textarea id="cond-notes" value={condNotes} onChange={(e) => setCondNotes(e.target.value)} placeholder="Additional details..." className="rounded-xl" />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleAddCondition} className="rounded-xl">Add Condition</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {conditions.length === 0 ? (
          <div className="rounded-xl border bg-card py-8 text-center text-sm text-muted-foreground">
            No conditions recorded yet.
          </div>
        ) : (
          <div className="rounded-xl border bg-card">
            {conditions.map((cond, i) => (
              <div key={cond.id}>
                {i > 0 && <Separator />}
                <div className="flex items-center gap-3 px-3 py-3">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium">{cond.condition_name}</div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      {cond.duration && <span>{cond.duration}</span>}
                      {cond.notes && <span className="truncate">{cond.notes}</span>}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteCondition(cond.id, cond.condition_name)}
                    className="rounded-lg p-2 hover:bg-red-50 transition-colors"
                    title="Remove condition"
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Schedule Tab ────────────────────────────────────────────────────────────

function ScheduleTab() {
  const { state, addShift, updateShift, deleteShift } = useApp();
  const { shifts, caregivers } = state;

  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Shift | null>(null);

  // Add form
  const [addDay, setAddDay] = useState("Monday");
  const [addCaregiverId, setAddCaregiverId] = useState(caregivers[0]?.id || "");
  const [addStart, setAddStart] = useState("08:00");
  const [addEnd, setAddEnd] = useState("16:00");

  // Edit form
  const [editDay, setEditDay] = useState("");
  const [editCaregiverId, setEditCaregiverId] = useState("");
  const [editStart, setEditStart] = useState("");
  const [editEnd, setEditEnd] = useState("");

  function openEditShift(shift: Shift) {
    setEditTarget(shift);
    setEditDay(shift.day_of_week);
    setEditCaregiverId(shift.caregiver_id);
    setEditStart(shift.start_time);
    setEditEnd(shift.end_time);
    setEditOpen(true);
  }

  function handleAddShift() {
    if (!addCaregiverId) {
      toast.error("Please select a caregiver");
      return;
    }
    const cg = caregivers.find((c) => c.id === addCaregiverId);
    addShift({
      caregiver_id: addCaregiverId,
      caregiver_name: cg?.name,
      day_of_week: addDay,
      start_time: addStart,
      end_time: addEnd,
    });
    toast.success(`Shift added for ${cg?.name || "caregiver"} on ${addDay}`);
    setAddOpen(false);
  }

  function handleEditShift() {
    if (!editTarget) return;
    const cg = caregivers.find((c) => c.id === editCaregiverId);
    updateShift(editTarget.id, {
      caregiver_id: editCaregiverId,
      caregiver_name: cg?.name,
      day_of_week: editDay,
      start_time: editStart,
      end_time: editEnd,
    });
    toast.success("Shift updated");
    setEditOpen(false);
    setEditTarget(null);
  }

  function handleDeleteShift(shift: Shift) {
    const cg = caregivers.find((c) => c.id === shift.caregiver_id);
    if (!confirm(`Remove ${cg?.name || "caregiver"}'s ${shift.day_of_week} shift?`)) return;
    deleteShift(shift.id);
    toast.success("Shift removed");
  }

  // Group shifts by day
  const shiftsByDay = DAYS_OF_WEEK.map((day) => ({
    day,
    shifts: shifts.filter((s) => s.day_of_week === day),
  }));

  function formatTime(t: string) {
    const [h, m] = t.split(":").map(Number);
    const ampm = h >= 12 ? "PM" : "AM";
    const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
    return `${h12}:${m.toString().padStart(2, "0")} ${ampm}`;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide px-1">
          Weekly Schedule
        </h2>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger render={<Button size="sm" className="rounded-xl" />}>
            <Plus className="mr-1.5 h-4 w-4" />
            Add Shift
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Add Shift</DialogTitle>
              <DialogDescription>Create a new shift assignment.</DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label>Day</Label>
                <Select value={addDay} onValueChange={(val) => val && setAddDay(val)}>
                  <SelectTrigger className="w-full h-11 rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DAYS_OF_WEEK.map((d) => (
                      <SelectItem key={d} value={d}>{d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Caregiver</Label>
                <Select value={addCaregiverId} onValueChange={(val) => val && setAddCaregiverId(val)}>
                  <SelectTrigger className="w-full h-11 rounded-xl">
                    <SelectValue placeholder="Select caregiver..." />
                  </SelectTrigger>
                  <SelectContent>
                    {caregivers.map((cg) => (
                      <SelectItem key={cg.id} value={cg.id}>{cg.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="add-shift-start">Start Time</Label>
                  <Input id="add-shift-start" type="time" value={addStart} onChange={(e) => setAddStart(e.target.value)} className="h-11 rounded-xl" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="add-shift-end">End Time</Label>
                  <Input id="add-shift-end" type="time" value={addEnd} onChange={(e) => setAddEnd(e.target.value)} className="h-11 rounded-xl" />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleAddShift} className="rounded-xl">Add Shift</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-3">
        {shiftsByDay.map(({ day, shifts: dayShifts }) => (
          <div key={day}>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide px-1 mb-1.5">
              {day}
            </h3>
            {dayShifts.length === 0 ? (
              <div className="rounded-xl border border-dashed bg-muted/20 py-3 text-center text-xs text-muted-foreground">
                No shifts
              </div>
            ) : (
              <div className="rounded-xl border bg-card">
                {dayShifts.map((shift, i) => {
                  const cg = caregivers.find((c) => c.id === shift.caregiver_id);
                  return (
                    <div key={shift.id}>
                      {i > 0 && <Separator />}
                      <div className="flex items-center gap-3 px-3 py-2.5">
                        <div
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
                          style={{ backgroundColor: cg?.color || "#6B7280" }}
                        >
                          {cg?.initials || "?"}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium">{cg?.name || shift.caregiver_name || "Unknown"}</div>
                          <div className="text-xs text-muted-foreground">
                            {formatTime(shift.start_time)} - {formatTime(shift.end_time)}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditShift(shift)}
                            className="rounded-lg p-2 hover:bg-muted transition-colors"
                            title="Edit shift"
                          >
                            <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteShift(shift)}
                            className="rounded-lg p-2 hover:bg-red-50 transition-colors"
                            title="Remove shift"
                          >
                            <Trash2 className="h-3.5 w-3.5 text-red-500" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Edit Shift Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Shift</DialogTitle>
            <DialogDescription>Update this shift assignment.</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label>Day</Label>
              <Select value={editDay} onValueChange={(val) => val && setEditDay(val)}>
                <SelectTrigger className="w-full h-11 rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DAYS_OF_WEEK.map((d) => (
                    <SelectItem key={d} value={d}>{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Caregiver</Label>
              <Select value={editCaregiverId} onValueChange={(val) => val && setEditCaregiverId(val)}>
                <SelectTrigger className="w-full h-11 rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {caregivers.map((cg) => (
                    <SelectItem key={cg.id} value={cg.id}>{cg.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="edit-shift-start">Start Time</Label>
                <Input id="edit-shift-start" type="time" value={editStart} onChange={(e) => setEditStart(e.target.value)} className="h-11 rounded-xl" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="edit-shift-end">End Time</Label>
                <Input id="edit-shift-end" type="time" value={editEnd} onChange={(e) => setEditEnd(e.target.value)} className="h-11 rounded-xl" />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleEditShift} className="rounded-xl">Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Contacts Tab ────────────────────────────────────────────────────────────

function ContactsTab() {
  const { state, addContact, deleteContact, addDoctor, deleteDoctor } = useApp();
  const { contacts, doctors } = state;

  // Contact form
  const [contactOpen, setContactOpen] = useState(false);
  const [contactName, setContactName] = useState("");
  const [contactRelation, setContactRelation] = useState("");
  const [contactPhone, setContactPhone] = useState("");

  // Doctor form
  const [doctorOpen, setDoctorOpen] = useState(false);
  const [doctorName, setDoctorName] = useState("");
  const [doctorSpecialty, setDoctorSpecialty] = useState("");
  const [doctorPhone, setDoctorPhone] = useState("");

  function handleAddContact() {
    if (!contactName.trim() || !contactRelation.trim() || !contactPhone.trim()) {
      toast.error("All fields are required");
      return;
    }
    addContact({
      name: contactName.trim(),
      relation: contactRelation.trim(),
      phone: contactPhone.trim(),
    });
    toast.success(`Added ${contactName.trim()}`);
    setContactName("");
    setContactRelation("");
    setContactPhone("");
    setContactOpen(false);
  }

  function handleDeleteContact(contact: EmergencyContact) {
    if (!confirm(`Remove ${contact.name} from emergency contacts?`)) return;
    deleteContact(contact.id);
    toast.success(`Removed ${contact.name}`);
  }

  function handleAddDoctor() {
    if (!doctorName.trim() || !doctorSpecialty.trim() || !doctorPhone.trim()) {
      toast.error("All fields are required");
      return;
    }
    addDoctor({
      name: doctorName.trim(),
      specialty: doctorSpecialty.trim(),
      phone: doctorPhone.trim(),
    });
    toast.success(`Added Dr. ${doctorName.trim()}`);
    setDoctorName("");
    setDoctorSpecialty("");
    setDoctorPhone("");
    setDoctorOpen(false);
  }

  function handleDeleteDoctor(doc: { id: string; name: string }) {
    if (!confirm(`Remove ${doc.name} from doctors?`)) return;
    deleteDoctor(doc.id);
    toast.success(`Removed ${doc.name}`);
  }

  return (
    <div className="space-y-6">
      {/* Emergency Contacts */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Emergency Contacts ({contacts.length})
          </h2>
          <Dialog open={contactOpen} onOpenChange={setContactOpen}>
            <DialogTrigger render={<Button size="sm" variant="outline" className="rounded-xl" />}>
              <Plus className="mr-1.5 h-4 w-4" />
              Add Contact
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Add Emergency Contact</DialogTitle>
                <DialogDescription>Add a new emergency contact.</DialogDescription>
              </DialogHeader>
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="ec-name">Name</Label>
                  <Input id="ec-name" value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="Full name" className="h-11 rounded-xl" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="ec-relation">Relation</Label>
                  <Input id="ec-relation" value={contactRelation} onChange={(e) => setContactRelation(e.target.value)} placeholder="e.g. Daughter, Son, Spouse" className="h-11 rounded-xl" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="ec-phone">Phone</Label>
                  <Input id="ec-phone" type="tel" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder="(555) 123-4567" className="h-11 rounded-xl" />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleAddContact} className="rounded-xl">Add Contact</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {contacts.length === 0 ? (
          <div className="rounded-xl border bg-card py-8 text-center text-sm text-muted-foreground">
            No emergency contacts added yet.
          </div>
        ) : (
          <div className="rounded-xl border bg-card">
            {contacts.map((contact, i) => (
              <div key={contact.id}>
                {i > 0 && <Separator />}
                <div className="flex items-center gap-3 px-3 py-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-700">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium">{contact.name}</div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{contact.relation}</span>
                      <span>{contact.phone}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteContact(contact)}
                    className="rounded-lg p-2 hover:bg-red-50 transition-colors"
                    title="Remove contact"
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Doctors */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Doctors ({doctors.length})
          </h2>
          <Dialog open={doctorOpen} onOpenChange={setDoctorOpen}>
            <DialogTrigger render={<Button size="sm" variant="outline" className="rounded-xl" />}>
              <Plus className="mr-1.5 h-4 w-4" />
              Add Doctor
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Add Doctor</DialogTitle>
                <DialogDescription>Add a new doctor to the care team.</DialogDescription>
              </DialogHeader>
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="doc-name">Name</Label>
                  <Input id="doc-name" value={doctorName} onChange={(e) => setDoctorName(e.target.value)} placeholder="Dr. Smith" className="h-11 rounded-xl" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="doc-specialty">Specialty</Label>
                  <Input id="doc-specialty" value={doctorSpecialty} onChange={(e) => setDoctorSpecialty(e.target.value)} placeholder="e.g. Cardiology, Primary Care" className="h-11 rounded-xl" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="doc-phone">Phone</Label>
                  <Input id="doc-phone" type="tel" value={doctorPhone} onChange={(e) => setDoctorPhone(e.target.value)} placeholder="(555) 123-4567" className="h-11 rounded-xl" />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleAddDoctor} className="rounded-xl">Add Doctor</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {doctors.length === 0 ? (
          <div className="rounded-xl border bg-card py-8 text-center text-sm text-muted-foreground">
            No doctors added yet.
          </div>
        ) : (
          <div className="rounded-xl border bg-card">
            {doctors.map((doc, i) => (
              <div key={doc.id}>
                {i > 0 && <Separator />}
                <div className="flex items-center gap-3 px-3 py-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                    <Stethoscope className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium">{doc.name}</div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{doc.specialty}</span>
                      <span>{doc.phone}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteDoctor(doc)}
                    className="rounded-lg p-2 hover:bg-red-50 transition-colors"
                    title="Remove doctor"
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main Admin Page ─────────────────────────────────────────────────────────

export default function AdminPage() {
  const { isAdmin } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>("team");

  // Redirect non-admin
  useEffect(() => {
    if (!isAdmin) {
      router.replace("/");
    }
  }, [isAdmin, router]);

  if (!isAdmin) return null;

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50">
            <Shield className="h-5 w-5 text-violet-600" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-foreground">Admin Panel</h1>
            <p className="text-sm text-muted-foreground">
              Manage your care team and settings
            </p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={cn(
                "flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px",
                activeTab === id
                  ? "border-[#0F766E] text-[#0F766E]"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:border-muted-foreground/30"
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === "team" && <TeamTab />}
        {activeTab === "patient" && <PatientTab />}
        {activeTab === "schedule" && <ScheduleTab />}
        {activeTab === "contacts" && <ContactsTab />}
      </div>
    </AppShell>
  );
}
