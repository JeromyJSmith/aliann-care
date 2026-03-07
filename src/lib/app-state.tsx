"use client";

import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from "react";
import type { AppState, Caregiver, Patient, PatientCondition, BPReading, Incident, ShiftNote, Medication, Doctor, Appointment, EmergencyContact, Shift, Message, Document as DocType, DailyChecklist, ChecklistCompletion, ClockEntry, MedicationLog } from "@/types/database";
import {
  DEFAULT_CAREGIVERS,
  DEFAULT_PATIENT,
  DEFAULT_CONDITIONS,
  DEFAULT_MEDICATIONS,
  DEFAULT_DOCTORS,
  DEFAULT_CONTACTS,
  DEFAULT_SHIFTS,
  DEFAULT_CHECKLISTS,
  getDefaultAppointments,
  getDefaultBPReadings,
  getDefaultIncidents,
  getDefaultShiftNotes,
} from "@/lib/constants";
import { uid } from "@/lib/utils";

function getDefaultState(): AppState {
  return {
    caregivers: DEFAULT_CAREGIVERS,
    currentCaregiverId: "alyann",
    patient: DEFAULT_PATIENT,
    conditions: DEFAULT_CONDITIONS,
    medications: DEFAULT_MEDICATIONS,
    doctors: DEFAULT_DOCTORS,
    contacts: DEFAULT_CONTACTS,
    appointments: getDefaultAppointments(),
    bpReadings: getDefaultBPReadings(),
    incidents: getDefaultIncidents(),
    shiftNotes: getDefaultShiftNotes(),
    shifts: DEFAULT_SHIFTS,
    clockEntries: [],
    messages: [],
    documents: [],
    checklists: DEFAULT_CHECKLISTS,
    checklistCompletions: [],
    medicationLogs: [],
    shiftActive: false,
  };
}

interface AppContextType {
  state: AppState;
  currentCaregiver: Caregiver;
  switchCaregiver: (id: string) => void;

  // BP
  addBPReading: (reading: Omit<BPReading, "id" | "created_at">) => void;
  deleteBPReading: (id: string) => void;

  // Incidents
  addIncident: (incident: Omit<Incident, "id" | "created_at">) => void;
  deleteIncident: (id: string) => void;

  // Shift Notes
  addShiftNote: (note: Omit<ShiftNote, "id" | "created_at">) => void;
  deleteShiftNote: (id: string) => void;

  // Medications
  addMedication: (med: Omit<Medication, "id" | "created_at">) => void;
  deleteMedication: (id: string) => void;

  // Doctors
  addDoctor: (doc: Omit<Doctor, "id" | "created_at">) => void;
  deleteDoctor: (id: string) => void;

  // Appointments
  addAppointment: (appt: Omit<Appointment, "id" | "created_at">) => void;
  deleteAppointment: (id: string) => void;

  // Clock
  toggleShift: () => void;

  // Messages
  addMessage: (msg: Omit<Message, "id" | "created_at">) => void;

  // Documents
  addDocument: (doc: Omit<DocType, "id">) => void;
  deleteDocument: (id: string) => void;

  // Checklists
  addChecklist: (cl: Omit<DailyChecklist, "id" | "created_at">) => void;
  completeChecklistItem: (checklistId: string, itemId: string, completed: boolean) => void;
  getChecklistCompletion: (checklistId: string, date: string) => ChecklistCompletion | undefined;

  // Medication logs
  logMedication: (log: Omit<MedicationLog, "id">) => void;

  // Patient
  updatePatient: (updates: Partial<Patient>) => void;

  // Emergency Contacts
  addContact: (contact: Omit<EmergencyContact, "id">) => void;
  deleteContact: (id: string) => void;

  // Patient Conditions
  addCondition: (condition: Omit<PatientCondition, "id">) => void;
  deleteCondition: (id: string) => void;

  // Shifts
  addShift: (shift: Omit<Shift, "id">) => void;
  updateShift: (id: string, updates: Partial<Shift>) => void;
  deleteShift: (id: string) => void;

  // Caregivers
  addCaregiver: (caregiver: Omit<Caregiver, "id" | "created_at">) => void;
  updateCaregiver: (id: string, updates: Partial<Caregiver>) => void;
  removeCaregiver: (id: string) => void;

  // Reset
  resetData: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(getDefaultState);
  const [hydrated, setHydrated] = useState(false);
  const saveTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Hydrate from SQLite on mount
  useEffect(() => {
    fetch("/api/state")
      .then((res) => res.json())
      .then((data) => {
        if (data) setState(data);
        setHydrated(true);
      })
      .catch(() => {
        setHydrated(true); // use defaults on error
      });
  }, []);

  // Persist to SQLite on state change (debounced 500ms)
  useEffect(() => {
    if (!hydrated) return;
    if (saveTimeout.current) clearTimeout(saveTimeout.current);
    saveTimeout.current = setTimeout(() => {
      fetch("/api/state", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(state),
      }).catch(() => {
        // silent fail - data stays in memory
      });
    }, 500);
  }, [state, hydrated]);

  const update = useCallback((updater: (prev: AppState) => AppState) => {
    setState(updater);
  }, []);

  const currentCaregiver = state.caregivers.find(c => c.id === state.currentCaregiverId) || state.caregivers[0];

  const switchCaregiver = useCallback((id: string) => {
    update(s => ({ ...s, currentCaregiverId: id }));
  }, [update]);

  // BP
  const addBPReading = useCallback((reading: Omit<BPReading, "id" | "created_at">) => {
    update(s => ({ ...s, bpReadings: [{ ...reading, id: uid() } as BPReading, ...s.bpReadings] }));
  }, [update]);

  const deleteBPReading = useCallback((id: string) => {
    update(s => ({ ...s, bpReadings: s.bpReadings.filter(b => b.id !== id) }));
  }, [update]);

  // Incidents
  const addIncident = useCallback((incident: Omit<Incident, "id" | "created_at">) => {
    update(s => ({ ...s, incidents: [{ ...incident, id: uid() } as Incident, ...s.incidents] }));
  }, [update]);

  const deleteIncident = useCallback((id: string) => {
    update(s => ({ ...s, incidents: s.incidents.filter(i => i.id !== id) }));
  }, [update]);

  // Shift Notes
  const addShiftNote = useCallback((note: Omit<ShiftNote, "id" | "created_at">) => {
    update(s => ({ ...s, shiftNotes: [{ ...note, id: uid() } as ShiftNote, ...s.shiftNotes] }));
  }, [update]);

  const deleteShiftNote = useCallback((id: string) => {
    update(s => ({ ...s, shiftNotes: s.shiftNotes.filter(n => n.id !== id) }));
  }, [update]);

  // Medications
  const addMedication = useCallback((med: Omit<Medication, "id" | "created_at">) => {
    update(s => ({ ...s, medications: [...s.medications, { ...med, id: uid() } as Medication] }));
  }, [update]);

  const deleteMedication = useCallback((id: string) => {
    update(s => ({ ...s, medications: s.medications.filter(m => m.id !== id) }));
  }, [update]);

  // Doctors
  const addDoctor = useCallback((doc: Omit<Doctor, "id" | "created_at">) => {
    update(s => ({ ...s, doctors: [...s.doctors, { ...doc, id: uid() } as Doctor] }));
  }, [update]);

  const deleteDoctor = useCallback((id: string) => {
    update(s => ({ ...s, doctors: s.doctors.filter(d => d.id !== id) }));
  }, [update]);

  // Appointments
  const addAppointment = useCallback((appt: Omit<Appointment, "id" | "created_at">) => {
    update(s => ({ ...s, appointments: [{ ...appt, id: uid() } as Appointment, ...s.appointments] }));
  }, [update]);

  const deleteAppointment = useCallback((id: string) => {
    update(s => ({ ...s, appointments: s.appointments.filter(a => a.id !== id) }));
  }, [update]);

  // Clock
  const toggleShift = useCallback(() => {
    update(s => {
      if (s.shiftActive) {
        // Clock out - update the latest entry
        const entries = [...s.clockEntries];
        const latest = entries.find(e => e.caregiver_id === s.currentCaregiverId && !e.clock_out);
        if (latest) latest.clock_out = new Date().toISOString();
        return { ...s, shiftActive: false, clockEntries: entries };
      } else {
        // Clock in
        const entry: ClockEntry = {
          id: uid(),
          caregiver_id: s.currentCaregiverId,
          clock_in: new Date().toISOString(),
        };
        return { ...s, shiftActive: true, clockEntries: [...s.clockEntries, entry] };
      }
    });
  }, [update]);

  // Messages
  const addMessage = useCallback((msg: Omit<Message, "id" | "created_at">) => {
    update(s => ({
      ...s,
      messages: [...s.messages, { ...msg, id: uid(), created_at: new Date().toISOString() } as Message],
    }));
  }, [update]);

  // Documents
  const addDocument = useCallback((doc: Omit<DocType, "id">) => {
    update(s => ({ ...s, documents: [{ ...doc, id: uid() } as DocType, ...s.documents] }));
  }, [update]);

  const deleteDocument = useCallback((id: string) => {
    update(s => ({ ...s, documents: s.documents.filter(d => d.id !== id) }));
  }, [update]);

  // Checklists
  const addChecklist = useCallback((cl: Omit<DailyChecklist, "id" | "created_at">) => {
    update(s => ({ ...s, checklists: [...s.checklists, { ...cl, id: uid() } as DailyChecklist] }));
  }, [update]);

  const completeChecklistItem = useCallback((checklistId: string, itemId: string, completed: boolean) => {
    const today = new Date().toISOString().split("T")[0];
    update(s => {
      const existing = s.checklistCompletions.find(
        c => c.checklist_id === checklistId && c.shift_date === today && c.caregiver_id === s.currentCaregiverId
      );
      if (existing) {
        return {
          ...s,
          checklistCompletions: s.checklistCompletions.map(c =>
            c.id === existing.id
              ? { ...c, completed_items: { ...c.completed_items, [itemId]: completed }, completed_at: new Date().toISOString() }
              : c
          ),
        };
      }
      const completion: ChecklistCompletion = {
        id: uid(),
        checklist_id: checklistId,
        caregiver_id: s.currentCaregiverId,
        completed_items: { [itemId]: completed },
        shift_date: today,
        completed_at: new Date().toISOString(),
      };
      return { ...s, checklistCompletions: [...s.checklistCompletions, completion] };
    });
  }, [update]);

  const getChecklistCompletion = useCallback((checklistId: string, date: string) => {
    return state.checklistCompletions.find(
      c => c.checklist_id === checklistId && c.shift_date === date && c.caregiver_id === state.currentCaregiverId
    );
  }, [state.checklistCompletions, state.currentCaregiverId]);

  // Medication logs
  const logMedication = useCallback((log: Omit<MedicationLog, "id">) => {
    update(s => ({ ...s, medicationLogs: [...s.medicationLogs, { ...log, id: uid() } as MedicationLog] }));
  }, [update]);

  // Patient
  const updatePatient = useCallback((updates: Partial<Patient>) => {
    update(s => ({ ...s, patient: { ...s.patient, ...updates } }));
  }, [update]);

  // Emergency Contacts
  const addContact = useCallback((contact: Omit<EmergencyContact, "id">) => {
    update(s => ({ ...s, contacts: [...s.contacts, { ...contact, id: uid() } as EmergencyContact] }));
  }, [update]);

  const deleteContact = useCallback((id: string) => {
    update(s => ({ ...s, contacts: s.contacts.filter(c => c.id !== id) }));
  }, [update]);

  // Patient Conditions
  const addCondition = useCallback((condition: Omit<PatientCondition, "id">) => {
    update(s => ({ ...s, conditions: [...s.conditions, { ...condition, id: uid() } as PatientCondition] }));
  }, [update]);

  const deleteCondition = useCallback((id: string) => {
    update(s => ({ ...s, conditions: s.conditions.filter(c => c.id !== id) }));
  }, [update]);

  // Shifts
  const addShift = useCallback((shift: Omit<Shift, "id">) => {
    update(s => ({ ...s, shifts: [...s.shifts, { ...shift, id: uid() } as Shift] }));
  }, [update]);

  const updateShift = useCallback((id: string, updates: Partial<Shift>) => {
    update(s => ({
      ...s,
      shifts: s.shifts.map(sh => sh.id === id ? { ...sh, ...updates } : sh),
    }));
  }, [update]);

  const deleteShift = useCallback((id: string) => {
    update(s => ({ ...s, shifts: s.shifts.filter(sh => sh.id !== id) }));
  }, [update]);

  // Caregivers
  const addCaregiver = useCallback((caregiver: Omit<Caregiver, "id" | "created_at">) => {
    update(s => ({ ...s, caregivers: [...s.caregivers, { ...caregiver, id: uid() } as Caregiver] }));
  }, [update]);

  const updateCaregiver = useCallback((id: string, updates: Partial<Caregiver>) => {
    update(s => ({
      ...s,
      caregivers: s.caregivers.map(c => c.id === id ? { ...c, ...updates } : c),
    }));
  }, [update]);

  const removeCaregiver = useCallback((id: string) => {
    update(s => ({ ...s, caregivers: s.caregivers.filter(c => c.id !== id) }));
  }, [update]);

  // Reset
  const resetData = useCallback(() => {
    const fresh = getDefaultState();
    setState(fresh);
  }, []);

  if (!hydrated) {
    return null; // Avoid hydration mismatch
  }

  return (
    <AppContext.Provider
      value={{
        state,
        currentCaregiver,
        switchCaregiver,
        addBPReading,
        deleteBPReading,
        addIncident,
        deleteIncident,
        addShiftNote,
        deleteShiftNote,
        addMedication,
        deleteMedication,
        addDoctor,
        deleteDoctor,
        addAppointment,
        deleteAppointment,
        toggleShift,
        addMessage,
        addDocument,
        deleteDocument,
        addChecklist,
        completeChecklistItem,
        getChecklistCompletion,
        logMedication,
        updatePatient,
        addContact,
        deleteContact,
        addCondition,
        deleteCondition,
        addShift,
        updateShift,
        deleteShift,
        addCaregiver,
        updateCaregiver,
        removeCaregiver,
        resetData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
