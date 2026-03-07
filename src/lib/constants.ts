import type {
  Caregiver,
  Patient,
  PatientCondition,
  Medication,
  Doctor,
  EmergencyContact,
  Appointment,
  BPReading,
  Incident,
  ShiftNote,
  Shift,
  DailyChecklist,
} from "@/types/database";
import { formatRelativeDate, getBPStatus } from "./utils";

export const APP_NAME = "AliAnn Care";
export const APP_VERSION = "2.0";

export const INCIDENT_TYPES = [
  "BP Drop Episode",
  "911 Call / ER Visit",
  "Fall or Near-Fall",
  "Missed Medication",
  "Confusion / Disorientation",
  "Injury",
  "Other Emergency",
  "General Concern",
] as const;

export const INCIDENT_ICONS: Record<string, string> = {
  "BP Drop Episode": "AlertTriangle",
  "911 Call / ER Visit": "Siren",
  "Fall or Near-Fall": "PersonStanding",
  "Missed Medication": "Pill",
  "Confusion / Disorientation": "Brain",
  Injury: "Bandage",
  "Other Emergency": "CircleAlert",
  "General Concern": "Info",
};

export const CAREGIVER_COLORS: Record<string, string> = {
  alyann: "#0F766E",
  caregiver2: "#7C3AED",
  caregiver3: "#D97706",
};

export const NAV_ITEMS = [
  { id: "home", label: "Home", icon: "LayoutDashboard", href: "/" },
  { id: "client", label: "Client", icon: "User", href: "/client" },
  { id: "log", label: "Log", icon: "ClipboardList", href: "/log" },
  { id: "team", label: "Team", icon: "Users", href: "/team" },
  { id: "messages", label: "Chat", icon: "MessageCircle", href: "/messages" },
  {
    id: "checklist",
    label: "Tasks",
    icon: "CheckSquare",
    href: "/checklist",
  },
  { id: "documents", label: "Docs", icon: "FileText", href: "/documents" },
  { id: "settings", label: "More", icon: "Settings", href: "/settings" },
] as const;

// Demo data matching the MVP
export const DEFAULT_CAREGIVERS: Caregiver[] = [
  {
    id: "alyann",
    name: "AliAnn K.",
    initials: "AK",
    color: "#0F766E",
    role: "Lead Caregiver / Coordinator",
  },
  {
    id: "caregiver2",
    name: "Maria T.",
    initials: "MT",
    color: "#7C3AED",
    role: "Primary Caregiver",
  },
  {
    id: "caregiver3",
    name: "Sam J.",
    initials: "SJ",
    color: "#D97706",
    role: "Part-time Caregiver",
  },
];

export const DEFAULT_PATIENT: Patient = {
  id: "connie",
  name: "Connie",
  dob: "1944-04-15",
  weight_lbs: 120,
  mobility_aid: "Gate Belt (waist support)",
  emergency_protocol:
    "BP High → Call 911 immediately. No exceptions.",
};

export const DEFAULT_CONDITIONS: PatientCondition[] = [
  {
    id: "cond1",
    patient_id: "connie",
    condition_name: "Parkinson's Disease",
    duration: "20 years",
    notes: "Progressive motor symptoms",
  },
  {
    id: "cond2",
    patient_id: "connie",
    condition_name: "Dementia",
    duration: "Beginning to Middle Stage",
    notes: "Increasing confusion, sundowning episodes",
  },
  {
    id: "cond3",
    patient_id: "connie",
    condition_name: "Blood Pressure Issues",
    duration: "Ongoing",
    notes:
      "Unstable — Monitor closely. High = Stroke risk. Low = Fall/syncope risk.",
  },
];

export const DEFAULT_MEDICATIONS: Medication[] = [
  {
    id: "m1",
    name: "Carbidopa-Levodopa",
    dose: "25-100mg",
    schedule: "8am / 12pm / 4pm / 8pm",
    purpose: "Parkinson's symptom control",
    active: true,
  },
  {
    id: "m2",
    name: "Donepezil",
    dose: "10mg",
    schedule: "9pm",
    purpose: "Dementia / cognitive support",
    active: true,
  },
  {
    id: "m3",
    name: "Lisinopril",
    dose: "10mg",
    schedule: "8am",
    purpose: "Blood pressure control",
    active: true,
  },
  {
    id: "m4",
    name: "Aspirin",
    dose: "81mg",
    schedule: "8am with food",
    purpose: "Cardiovascular protection",
    active: true,
  },
  {
    id: "m5",
    name: "Melatonin",
    dose: "5mg",
    schedule: "9pm",
    purpose: "Sleep regulation",
    active: true,
  },
];

export const DEFAULT_DOCTORS: Doctor[] = [
  {
    id: "d1",
    name: "Dr. Pope",
    specialty: "Neurology / Parkinson's",
    phone: "(303) 555-0191",
  },
  {
    id: "d2",
    name: "Dr. Vaughn",
    specialty: "Geriatrics / Primary Care",
    phone: "(303) 555-0142",
  },
];

export const DEFAULT_CONTACTS: EmergencyContact[] = [
  {
    id: "c1",
    name: "Family Contact",
    relation: "Next of Kin",
    phone: "(303) 555-0110",
  },
  {
    id: "c2",
    name: "AliAnn K.",
    relation: "Lead Caregiver",
    phone: "(720) 555-0199",
  },
];

export function getDefaultAppointments(): Appointment[] {
  return [
    {
      id: "a1",
      scheduled_at: formatRelativeDate(5),
      time: "10:00 AM",
      doctor_name: "Dr. Pope",
      location: "Boulder Neurology Clinic",
      notes: "Follow-up on Parkinson's progression",
      status: "scheduled",
    },
    {
      id: "a2",
      scheduled_at: formatRelativeDate(12),
      time: "2:30 PM",
      doctor_name: "Dr. Vaughn",
      location: "Foothills Medical Center",
      notes: "BP review + general check-up",
      status: "scheduled",
    },
  ];
}

export function getDefaultBPReadings(): BPReading[] {
  return [
    {
      id: "bp1",
      systolic: 158,
      diastolic: 94,
      pulse: 78,
      caregiver_name: "Maria T.",
      notes: "Taken before morning meds. Appeared slightly agitated.",
      status: getBPStatus(158, 94),
      recorded_at: formatRelativeDate(-1),
    },
    {
      id: "bp2",
      systolic: 78,
      diastolic: 52,
      pulse: 62,
      caregiver_name: "AliAnn K.",
      notes:
        "BP DROPPED. Connie went limp on gate belt. Sat her down, feet up, water. Monitored 20 mins. Recovered without 911.",
      status: getBPStatus(78, 52),
      recorded_at: formatRelativeDate(-2),
    },
    {
      id: "bp3",
      systolic: 118,
      diastolic: 76,
      pulse: 72,
      caregiver_name: "AliAnn K.",
      notes: "Good reading. Connie in good spirits.",
      status: getBPStatus(118, 76),
      recorded_at: formatRelativeDate(-3),
    },
    {
      id: "bp4",
      systolic: 162,
      diastolic: 98,
      pulse: 84,
      caregiver_name: "Sam J.",
      notes: "High BP. Called Dr. Vaughn nurse line. Advised monitor closely.",
      status: getBPStatus(162, 98),
      recorded_at: formatRelativeDate(-5),
    },
    {
      id: "bp5",
      systolic: 122,
      diastolic: 78,
      pulse: 70,
      caregiver_name: "Maria T.",
      notes: "Routine morning check.",
      status: getBPStatus(122, 78),
      recorded_at: formatRelativeDate(-7),
    },
    {
      id: "bp6",
      systolic: 195,
      diastolic: 112,
      pulse: 90,
      caregiver_name: "AliAnn K.",
      notes:
        "CALLED 911. BP critically high. Ambulance dispatched. Hospital visit. Dehydration confirmed.",
      status: getBPStatus(195, 112),
      recorded_at: formatRelativeDate(-9),
    },
  ];
}

export function getDefaultIncidents(): Incident[] {
  return [
    {
      id: "i1",
      incident_type: "911 Call / ER Visit",
      caregiver_name: "AliAnn K.",
      notes:
        "Called 911 for critically high BP (195/112). Ambulance dispatched. Taken to hospital. Diagnosed with dehydration. Returned home same evening. Est. cost $1,000+",
      recorded_at: formatRelativeDate(-9),
    },
    {
      id: "i2",
      incident_type: "BP Drop Episode",
      caregiver_name: "AliAnn K.",
      notes:
        "Connie nearly fainted. BP dropped to 78/52. Was holding gate belt when she went limp (~120lbs on caregiver). Sat on couch, feet elevated, water given. Stabilized in 20 mins. No 911 needed.",
      recorded_at: formatRelativeDate(-2),
    },
    {
      id: "i3",
      incident_type: "Missed Medication",
      caregiver_name: "Maria T.",
      notes:
        "Connie refused evening Levodopa dose. Complained of nausea. Given 30 min later after small snack.",
      recorded_at: formatRelativeDate(-1),
    },
  ];
}

export function getDefaultShiftNotes(): ShiftNote[] {
  return [
    {
      id: "sn1",
      caregiver_name: "Maria T.",
      notes:
        "Quiet evening. Connie watched TV, ate well. BP stable. Spirits medium — some confusion around 5pm about where she was. Reassured her. Meds given on time except Levodopa (logged).",
      recorded_at: formatRelativeDate(-1),
    },
    {
      id: "sn2",
      caregiver_name: "AliAnn K.",
      notes:
        "Tough afternoon with BP drop episode (see incident log). Otherwise she was happy in the morning. Ate full breakfast. Did light chair exercises. Hydration push: 6 glasses water throughout day.",
      recorded_at: formatRelativeDate(-2),
    },
  ];
}

export const DEFAULT_SHIFTS: Shift[] = [
  {
    id: "s1",
    caregiver_id: "alyann",
    caregiver_name: "AliAnn K.",
    day_of_week: "Mon",
    start_time: "8:00 AM",
    end_time: "4:00 PM",
  },
  {
    id: "s2",
    caregiver_id: "caregiver2",
    caregiver_name: "Maria T.",
    day_of_week: "Mon",
    start_time: "4:00 PM",
    end_time: "10:00 PM",
  },
  {
    id: "s3",
    caregiver_id: "alyann",
    caregiver_name: "AliAnn K.",
    day_of_week: "Tue",
    start_time: "8:00 AM",
    end_time: "4:00 PM",
  },
  {
    id: "s4",
    caregiver_id: "caregiver3",
    caregiver_name: "Sam J.",
    day_of_week: "Tue",
    start_time: "4:00 PM",
    end_time: "10:00 PM",
  },
  {
    id: "s5",
    caregiver_id: "caregiver2",
    caregiver_name: "Maria T.",
    day_of_week: "Wed",
    start_time: "8:00 AM",
    end_time: "4:00 PM",
  },
  {
    id: "s6",
    caregiver_id: "alyann",
    caregiver_name: "AliAnn K.",
    day_of_week: "Wed",
    start_time: "4:00 PM",
    end_time: "10:00 PM",
  },
  {
    id: "s7",
    caregiver_id: "caregiver3",
    caregiver_name: "Sam J.",
    day_of_week: "Thu",
    start_time: "8:00 AM",
    end_time: "4:00 PM",
  },
  {
    id: "s8",
    caregiver_id: "caregiver2",
    caregiver_name: "Maria T.",
    day_of_week: "Thu",
    start_time: "4:00 PM",
    end_time: "10:00 PM",
  },
  {
    id: "s9",
    caregiver_id: "alyann",
    caregiver_name: "AliAnn K.",
    day_of_week: "Fri",
    start_time: "8:00 AM",
    end_time: "4:00 PM",
  },
  {
    id: "s10",
    caregiver_id: "caregiver3",
    caregiver_name: "Sam J.",
    day_of_week: "Fri",
    start_time: "4:00 PM",
    end_time: "10:00 PM",
  },
  {
    id: "s11",
    caregiver_id: "caregiver2",
    caregiver_name: "Maria T.",
    day_of_week: "Sat",
    start_time: "9:00 AM",
    end_time: "5:00 PM",
  },
  {
    id: "s12",
    caregiver_id: "alyann",
    caregiver_name: "AliAnn K.",
    day_of_week: "Sun",
    start_time: "9:00 AM",
    end_time: "3:00 PM",
  },
];

export const DEFAULT_CHECKLISTS: DailyChecklist[] = [
  {
    id: "cl1",
    title: "Morning Routine",
    items: [
      { id: "cli1", label: "Morning medications given", category: "meds" },
      { id: "cli2", label: "Blood pressure check", category: "vitals" },
      { id: "cli3", label: "Breakfast served", category: "meals" },
      { id: "cli4", label: "Morning hygiene (teeth, wash)", category: "hygiene" },
      { id: "cli5", label: "Light stretching / exercises", category: "exercises" },
      { id: "cli6", label: "Water - 2 glasses minimum", category: "meals" },
    ],
    created_by: "alyann",
  },
  {
    id: "cl2",
    title: "Afternoon Routine",
    items: [
      { id: "cli7", label: "Afternoon medications", category: "meds" },
      { id: "cli8", label: "Lunch served", category: "meals" },
      { id: "cli9", label: "BP check (if morning was abnormal)", category: "vitals" },
      { id: "cli10", label: "Bathroom assistance", category: "hygiene" },
      { id: "cli11", label: "Water - 2 more glasses", category: "meals" },
      { id: "cli12", label: "Short walk or chair exercises", category: "exercises" },
    ],
    created_by: "alyann",
  },
  {
    id: "cl3",
    title: "Evening Routine",
    items: [
      { id: "cli13", label: "Evening medications given", category: "meds" },
      { id: "cli14", label: "Dinner served", category: "meals" },
      { id: "cli15", label: "Evening BP check", category: "vitals" },
      { id: "cli16", label: "Evening hygiene (wash, pajamas)", category: "hygiene" },
      { id: "cli17", label: "Melatonin at 9pm", category: "meds" },
      { id: "cli18", label: "Shift handoff notes written", category: "other" },
    ],
    created_by: "alyann",
  },
];
