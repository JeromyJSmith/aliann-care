-- AliAnn Care Platform - Initial Database Schema
-- Run this in your Supabase SQL editor

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Caregivers table
CREATE TABLE caregivers (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  name TEXT NOT NULL,
  initials TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '#0F766E',
  role TEXT NOT NULL DEFAULT 'Caregiver',
  email TEXT UNIQUE,
  phone TEXT,
  auth_user_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Patients table
CREATE TABLE patients (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  name TEXT NOT NULL,
  dob DATE,
  weight_lbs INTEGER,
  mobility_aid TEXT,
  emergency_protocol TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Patient conditions
CREATE TABLE patient_conditions (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  patient_id TEXT REFERENCES patients(id) ON DELETE CASCADE,
  condition_name TEXT NOT NULL,
  duration TEXT,
  notes TEXT
);

-- Medications
CREATE TABLE medications (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  patient_id TEXT REFERENCES patients(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  dose TEXT NOT NULL,
  schedule TEXT NOT NULL,
  purpose TEXT,
  active BOOLEAN DEFAULT TRUE,
  remind_at TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Doctors
CREATE TABLE doctors (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  patient_id TEXT REFERENCES patients(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  specialty TEXT,
  phone TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Emergency contacts
CREATE TABLE emergency_contacts (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  patient_id TEXT REFERENCES patients(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  relation TEXT,
  phone TEXT NOT NULL
);

-- Appointments
CREATE TABLE appointments (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  patient_id TEXT REFERENCES patients(id) ON DELETE CASCADE,
  doctor_id TEXT REFERENCES doctors(id),
  doctor_name TEXT,
  scheduled_at TEXT NOT NULL,
  time TEXT,
  location TEXT,
  notes TEXT,
  status TEXT DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- BP Readings
CREATE TABLE bp_readings (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  patient_id TEXT REFERENCES patients(id) ON DELETE CASCADE,
  caregiver_id TEXT REFERENCES caregivers(id),
  caregiver_name TEXT,
  systolic INTEGER NOT NULL CHECK (systolic BETWEEN 40 AND 300),
  diastolic INTEGER NOT NULL CHECK (diastolic BETWEEN 20 AND 200),
  pulse INTEGER CHECK (pulse BETWEEN 30 AND 250),
  notes TEXT,
  status TEXT CHECK (status IN ('normal', 'high', 'low')),
  recorded_at TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Incidents
CREATE TABLE incidents (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  patient_id TEXT REFERENCES patients(id) ON DELETE CASCADE,
  caregiver_id TEXT REFERENCES caregivers(id),
  caregiver_name TEXT,
  incident_type TEXT NOT NULL,
  notes TEXT,
  audio_url TEXT,
  recorded_at TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Shift notes
CREATE TABLE shift_notes (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  patient_id TEXT REFERENCES patients(id) ON DELETE CASCADE,
  caregiver_id TEXT REFERENCES caregivers(id),
  caregiver_name TEXT,
  notes TEXT,
  audio_url TEXT,
  recorded_at TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Shifts (recurring schedule)
CREATE TABLE shifts (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  patient_id TEXT REFERENCES patients(id) ON DELETE CASCADE,
  caregiver_id TEXT REFERENCES caregivers(id),
  caregiver_name TEXT,
  day_of_week TEXT NOT NULL CHECK (day_of_week IN ('Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat')),
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL
);

-- Clock entries
CREATE TABLE clock_entries (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  caregiver_id TEXT REFERENCES caregivers(id),
  patient_id TEXT REFERENCES patients(id) ON DELETE CASCADE,
  clock_in TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  clock_out TIMESTAMPTZ,
  notes TEXT
);

-- Messages
CREATE TABLE messages (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  patient_id TEXT REFERENCES patients(id) ON DELETE CASCADE,
  caregiver_id TEXT REFERENCES caregivers(id),
  caregiver_name TEXT,
  content TEXT NOT NULL,
  image_url TEXT,
  thread_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Documents
CREATE TABLE documents (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  patient_id TEXT REFERENCES patients(id) ON DELETE CASCADE,
  caregiver_id TEXT REFERENCES caregivers(id),
  caregiver_name TEXT,
  name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_type TEXT NOT NULL,
  category TEXT DEFAULT 'other' CHECK (category IN ('medical', 'insurance', 'photos', 'other')),
  uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

-- Daily checklists
CREATE TABLE daily_checklists (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  patient_id TEXT REFERENCES patients(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  items JSONB NOT NULL DEFAULT '[]',
  created_by TEXT REFERENCES caregivers(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Checklist completions
CREATE TABLE checklist_completions (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  checklist_id TEXT REFERENCES daily_checklists(id) ON DELETE CASCADE,
  caregiver_id TEXT REFERENCES caregivers(id),
  completed_items JSONB NOT NULL DEFAULT '{}',
  shift_date DATE NOT NULL DEFAULT CURRENT_DATE,
  completed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Medication logs
CREATE TABLE medication_logs (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  medication_id TEXT REFERENCES medications(id) ON DELETE CASCADE,
  caregiver_id TEXT REFERENCES caregivers(id),
  status TEXT NOT NULL CHECK (status IN ('given', 'refused', 'skipped', 'late')),
  notes TEXT,
  logged_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security on all tables
ALTER TABLE caregivers ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE patient_conditions ENABLE ROW LEVEL SECURITY;
ALTER TABLE medications ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE emergency_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE bp_readings ENABLE ROW LEVEL SECURITY;
ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE shift_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE shifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE clock_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_checklists ENABLE ROW LEVEL SECURITY;
ALTER TABLE checklist_completions ENABLE ROW LEVEL SECURITY;
ALTER TABLE medication_logs ENABLE ROW LEVEL SECURITY;

-- Permissive policies for authenticated users (small team, all access)
CREATE POLICY "Authenticated users can do everything" ON caregivers FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can do everything" ON patients FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can do everything" ON patient_conditions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can do everything" ON medications FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can do everything" ON doctors FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can do everything" ON emergency_contacts FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can do everything" ON appointments FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can do everything" ON bp_readings FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can do everything" ON incidents FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can do everything" ON shift_notes FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can do everything" ON shifts FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can do everything" ON clock_entries FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can do everything" ON messages FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can do everything" ON documents FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can do everything" ON daily_checklists FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can do everything" ON checklist_completions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can do everything" ON medication_logs FOR ALL USING (true) WITH CHECK (true);

-- Enable realtime for messages table
ALTER PUBLICATION supabase_realtime ADD TABLE messages;

-- Create storage buckets
INSERT INTO storage.buckets (id, name, public) VALUES ('voice-memos', 'voice-memos', true);
INSERT INTO storage.buckets (id, name, public) VALUES ('documents', 'documents', true);
INSERT INTO storage.buckets (id, name, public) VALUES ('photos', 'photos', true);

-- Storage policies
CREATE POLICY "Public access to voice memos" ON storage.objects FOR ALL USING (bucket_id = 'voice-memos');
CREATE POLICY "Public access to documents" ON storage.objects FOR ALL USING (bucket_id = 'documents');
CREATE POLICY "Public access to photos" ON storage.objects FOR ALL USING (bucket_id = 'photos');
