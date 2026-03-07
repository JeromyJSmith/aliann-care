export type BPStatus = 'normal' | 'high' | 'low';

export interface Caregiver {
  id: string;
  name: string;
  initials: string;
  color: string;
  role: string;
  email?: string;
  phone?: string;
  auth_user_id?: string;
  created_at?: string;
}

export interface Patient {
  id: string;
  name: string;
  dob?: string;
  weight_lbs?: number;
  mobility_aid?: string;
  emergency_protocol?: string;
  created_at?: string;
}

export interface PatientCondition {
  id: string;
  patient_id: string;
  condition_name: string;
  duration?: string;
  notes?: string;
}

export interface Medication {
  id: string;
  patient_id?: string;
  name: string;
  dose: string;
  schedule: string;
  purpose: string;
  active: boolean;
  remind_at?: string[];
  created_at?: string;
}

export interface Doctor {
  id: string;
  patient_id?: string;
  name: string;
  specialty: string;
  phone: string;
  created_at?: string;
}

export interface EmergencyContact {
  id: string;
  patient_id?: string;
  name: string;
  relation: string;
  phone: string;
}

export interface Appointment {
  id: string;
  patient_id?: string;
  doctor_id?: string;
  doctor_name?: string;
  scheduled_at: string;
  time?: string;
  location: string;
  notes: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  created_at?: string;
}

export interface BPReading {
  id: string;
  patient_id?: string;
  caregiver_id?: string;
  caregiver_name?: string;
  systolic: number;
  diastolic: number;
  pulse: number;
  notes: string;
  status: BPStatus;
  recorded_at: string;
  created_at?: string;
}

export interface Incident {
  id: string;
  patient_id?: string;
  caregiver_id?: string;
  caregiver_name?: string;
  incident_type: string;
  notes: string;
  audio_url?: string;
  recorded_at: string;
  created_at?: string;
}

export interface ShiftNote {
  id: string;
  patient_id?: string;
  caregiver_id?: string;
  caregiver_name?: string;
  notes: string;
  audio_url?: string;
  recorded_at: string;
  created_at?: string;
}

export interface Shift {
  id: string;
  patient_id?: string;
  caregiver_id: string;
  caregiver_name?: string;
  day_of_week: string;
  start_time: string;
  end_time: string;
}

export interface ClockEntry {
  id: string;
  caregiver_id: string;
  patient_id?: string;
  clock_in: string;
  clock_out?: string;
  notes?: string;
}

export interface Message {
  id: string;
  patient_id?: string;
  caregiver_id: string;
  caregiver_name?: string;
  content: string;
  image_url?: string;
  thread_id?: string;
  created_at: string;
}

export interface Document {
  id: string;
  patient_id?: string;
  caregiver_id?: string;
  caregiver_name?: string;
  name: string;
  file_url: string;
  file_type: string;
  category: 'medical' | 'insurance' | 'photos' | 'other';
  uploaded_at: string;
}

export interface DailyChecklist {
  id: string;
  patient_id?: string;
  title: string;
  items: ChecklistItem[];
  created_by?: string;
  created_at?: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
  category: 'meals' | 'hygiene' | 'meds' | 'exercises' | 'vitals' | 'other';
}

export interface ChecklistCompletion {
  id: string;
  checklist_id: string;
  caregiver_id: string;
  completed_items: Record<string, boolean>;
  shift_date: string;
  completed_at: string;
}

export interface MedicationLog {
  id: string;
  medication_id: string;
  caregiver_id: string;
  status: 'given' | 'refused' | 'skipped' | 'late';
  notes?: string;
  logged_at: string;
}

export interface AuthUser {
  id: string;
  caregiver_id: string;
  email: string;
  password_hash?: string; // never sent to client
  role: 'admin' | 'caregiver';
  created_at: string;
  updated_at: string;
}

export interface Session {
  id: string;
  user_id: string;
  expires_at: string;
  created_at: string;
}

// App state for local-first architecture
export interface AppState {
  caregivers: Caregiver[];
  currentCaregiverId: string;
  patient: Patient;
  conditions: PatientCondition[];
  medications: Medication[];
  doctors: Doctor[];
  contacts: EmergencyContact[];
  appointments: Appointment[];
  bpReadings: BPReading[];
  incidents: Incident[];
  shiftNotes: ShiftNote[];
  shifts: Shift[];
  clockEntries: ClockEntry[];
  messages: Message[];
  documents: Document[];
  checklists: DailyChecklist[];
  checklistCompletions: ChecklistCompletion[];
  medicationLogs: MedicationLog[];
  shiftActive: boolean;
}
