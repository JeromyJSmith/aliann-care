import { NextResponse } from "next/server";
import { loadState, countAuthUsers, getAllAuthUsers } from "@/lib/db";
import { DEFAULT_CAREGIVERS } from "@/lib/constants";

// Public endpoint - no auth required
// Returns caregivers for the login/setup screens
export async function GET() {
  const needsSetup = countAuthUsers() === 0;

  // Get caregivers from saved state or fall back to defaults
  let caregivers = DEFAULT_CAREGIVERS;
  const stateJson = loadState();
  if (stateJson) {
    try {
      const state = JSON.parse(stateJson);
      if (state.caregivers?.length) {
        caregivers = state.caregivers;
      }
    } catch {
      // use defaults
    }
  }

  // Get auth users to know who has accounts
  const authUsers = needsSetup ? [] : getAllAuthUsers();

  const result = caregivers.map((cg: { id: string; name: string; initials: string; color: string; role: string }) => ({
    id: cg.id,
    name: cg.name,
    initials: cg.initials,
    color: cg.color,
    role: cg.role,
    hasAccount: authUsers.some((au) => au.caregiver_id === cg.id),
  }));

  return NextResponse.json({ needsSetup, caregivers: result });
}
