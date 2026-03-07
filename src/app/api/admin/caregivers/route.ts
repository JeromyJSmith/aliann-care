import { NextResponse } from "next/server";
import { getSessionFromCookies } from "@/lib/auth";
import { getAllAuthUsers, createAuthUser, getAuthUserByCaregiverId } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { uid } from "@/lib/utils";

export async function GET() {
  const session = await getSessionFromCookies();
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const authUsers = getAllAuthUsers();
  return NextResponse.json({ authUsers });
}

export async function POST(request: Request) {
  const session = await getSessionFromCookies();
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  try {
    const { caregiver_id, password, role, email } = await request.json();

    if (!caregiver_id || !password) {
      return NextResponse.json({ error: "Caregiver and password are required" }, { status: 400 });
    }

    if (password.length < 4) {
      return NextResponse.json({ error: "Password must be at least 4 characters" }, { status: 400 });
    }

    // Check if caregiver already has an account
    const existing = getAuthUserByCaregiverId(caregiver_id);
    if (existing) {
      return NextResponse.json({ error: "This caregiver already has an account" }, { status: 400 });
    }

    // Auto-generate email if not provided
    const userEmail = email || `${caregiver_id}@alianncare.local`;
    const passwordHash = await hashPassword(password);
    const userId = uid();
    createAuthUser(userId, caregiver_id, userEmail, passwordHash, role || "caregiver");

    return NextResponse.json({
      authUser: { id: userId, caregiver_id, email: userEmail, role: role || "caregiver" },
    });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
