import { NextResponse } from "next/server";
import { hashPassword, createSession } from "@/lib/auth";
import { createAuthUser, countAuthUsers } from "@/lib/db";
import { uid } from "@/lib/utils";

export async function POST(request: Request) {
  try {
    // Only allow setup when no auth users exist
    const count = countAuthUsers();
    if (count > 0) {
      return NextResponse.json({ error: "Setup already completed" }, { status: 400 });
    }

    const { caregiver_id, password, email } = await request.json();

    if (!caregiver_id || !password) {
      return NextResponse.json({ error: "Please select yourself and set a password" }, { status: 400 });
    }

    if (password.length < 4) {
      return NextResponse.json({ error: "Password must be at least 4 characters" }, { status: 400 });
    }

    // Auto-generate email if not provided (user doesn't need to care about this)
    const userEmail = email || `${caregiver_id}@alianncare.local`;

    const passwordHash = await hashPassword(password);
    const userId = uid();

    createAuthUser(userId, caregiver_id, userEmail, passwordHash, 'admin');
    await createSession(userId);

    return NextResponse.json({
      user: { id: userId, caregiver_id, email: userEmail, role: 'admin' },
    });
  } catch (err: any) {
    if (err?.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return NextResponse.json({ error: "Account already exists" }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
