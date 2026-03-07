import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const DB_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "aliann-care.db");

// Ensure data directory exists
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

let _db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!_db) {
    _db = new Database(DB_PATH);
    _db.pragma("journal_mode = WAL");
    _db.pragma("foreign_keys = ON");
    initSchema(_db);
  }
  return _db;
}

function initSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS app_state (
      id TEXT PRIMARY KEY DEFAULT 'main',
      data TEXT NOT NULL,
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS caregivers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      initials TEXT NOT NULL,
      color TEXT NOT NULL DEFAULT '#0F766E',
      role TEXT NOT NULL DEFAULT 'Caregiver',
      email TEXT,
      phone TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS patients (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      dob TEXT,
      weight_lbs INTEGER,
      mobility_aid TEXT,
      emergency_protocol TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS patient_conditions (
      id TEXT PRIMARY KEY,
      patient_id TEXT REFERENCES patients(id) ON DELETE CASCADE,
      condition_name TEXT NOT NULL,
      duration TEXT,
      notes TEXT
    );

    CREATE TABLE IF NOT EXISTS medications (
      id TEXT PRIMARY KEY,
      patient_id TEXT REFERENCES patients(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      dose TEXT NOT NULL,
      schedule TEXT NOT NULL,
      purpose TEXT,
      active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS doctors (
      id TEXT PRIMARY KEY,
      patient_id TEXT REFERENCES patients(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      specialty TEXT,
      phone TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS emergency_contacts (
      id TEXT PRIMARY KEY,
      patient_id TEXT REFERENCES patients(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      relation TEXT,
      phone TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS appointments (
      id TEXT PRIMARY KEY,
      patient_id TEXT REFERENCES patients(id) ON DELETE CASCADE,
      doctor_id TEXT REFERENCES doctors(id),
      doctor_name TEXT,
      scheduled_at TEXT NOT NULL,
      time TEXT,
      location TEXT,
      notes TEXT,
      status TEXT DEFAULT 'scheduled',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS bp_readings (
      id TEXT PRIMARY KEY,
      patient_id TEXT REFERENCES patients(id) ON DELETE CASCADE,
      caregiver_id TEXT REFERENCES caregivers(id),
      caregiver_name TEXT,
      systolic INTEGER NOT NULL,
      diastolic INTEGER NOT NULL,
      pulse INTEGER,
      notes TEXT,
      status TEXT,
      recorded_at TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS incidents (
      id TEXT PRIMARY KEY,
      patient_id TEXT REFERENCES patients(id) ON DELETE CASCADE,
      caregiver_id TEXT REFERENCES caregivers(id),
      caregiver_name TEXT,
      incident_type TEXT NOT NULL,
      notes TEXT,
      audio_url TEXT,
      recorded_at TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS shift_notes (
      id TEXT PRIMARY KEY,
      patient_id TEXT REFERENCES patients(id) ON DELETE CASCADE,
      caregiver_id TEXT REFERENCES caregivers(id),
      caregiver_name TEXT,
      notes TEXT,
      audio_url TEXT,
      recorded_at TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS shifts (
      id TEXT PRIMARY KEY,
      patient_id TEXT REFERENCES patients(id) ON DELETE CASCADE,
      caregiver_id TEXT REFERENCES caregivers(id),
      caregiver_name TEXT,
      day_of_week TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS clock_entries (
      id TEXT PRIMARY KEY,
      caregiver_id TEXT REFERENCES caregivers(id),
      patient_id TEXT REFERENCES patients(id) ON DELETE CASCADE,
      clock_in TEXT NOT NULL,
      clock_out TEXT,
      notes TEXT
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      patient_id TEXT REFERENCES patients(id) ON DELETE CASCADE,
      caregiver_id TEXT REFERENCES caregivers(id),
      caregiver_name TEXT,
      content TEXT NOT NULL,
      image_url TEXT,
      thread_id TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS documents (
      id TEXT PRIMARY KEY,
      patient_id TEXT REFERENCES patients(id) ON DELETE CASCADE,
      caregiver_id TEXT REFERENCES caregivers(id),
      caregiver_name TEXT,
      name TEXT NOT NULL,
      file_url TEXT NOT NULL,
      file_type TEXT NOT NULL,
      category TEXT DEFAULT 'other',
      uploaded_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS daily_checklists (
      id TEXT PRIMARY KEY,
      patient_id TEXT REFERENCES patients(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      items TEXT NOT NULL DEFAULT '[]',
      created_by TEXT REFERENCES caregivers(id),
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS checklist_completions (
      id TEXT PRIMARY KEY,
      checklist_id TEXT REFERENCES daily_checklists(id) ON DELETE CASCADE,
      caregiver_id TEXT REFERENCES caregivers(id),
      completed_items TEXT NOT NULL DEFAULT '{}',
      shift_date TEXT NOT NULL,
      completed_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS medication_logs (
      id TEXT PRIMARY KEY,
      medication_id TEXT REFERENCES medications(id) ON DELETE CASCADE,
      caregiver_id TEXT REFERENCES caregivers(id),
      status TEXT NOT NULL,
      notes TEXT,
      logged_at TEXT DEFAULT (datetime('now'))
    );
  `);
}

// Simple JSON blob approach for the full app state
// This preserves the existing architecture while using SQLite for persistence
export function loadState(): string | null {
  const db = getDb();
  const row = db.prepare("SELECT data FROM app_state WHERE id = 'main'").get() as { data: string } | undefined;
  return row?.data ?? null;
}

export function saveState(data: string): void {
  const db = getDb();
  db.prepare(
    "INSERT OR REPLACE INTO app_state (id, data, updated_at) VALUES ('main', ?, datetime('now'))"
  ).run(data);
}
