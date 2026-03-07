import { NextResponse } from "next/server";
import { authenticateUser, createSession } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { password } = body;

    if (!password) {
      return NextResponse.json({ error: "Password is required" }, { status: 400 });
    }

    // Support both caregiver_id (avatar login) and email (traditional)
    const identifier = body.caregiver_id || body.email;
    const byCaregiver = !!body.caregiver_id;

    if (!identifier) {
      return NextResponse.json({ error: "Please select your profile" }, { status: 400 });
    }

    const result = await authenticateUser(identifier, password, byCaregiver);
    if (!result.success || !result.user) {
      return NextResponse.json({ error: result.error }, { status: 401 });
    }

    await createSession(result.user.id);

    return NextResponse.json({ user: result.user });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
