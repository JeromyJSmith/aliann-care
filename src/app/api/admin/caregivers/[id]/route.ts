import { NextResponse } from "next/server";
import { getSessionFromCookies, hashPassword } from "@/lib/auth";
import { updateAuthUser, deleteAuthUser, getAuthUserByEmail } from "@/lib/db";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSessionFromCookies();
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const updates: { email?: string; password_hash?: string; role?: string } = {};

    if (body.email) {
      const existing = getAuthUserByEmail(body.email);
      if (existing && existing.id !== id) {
        return NextResponse.json({ error: "Email already in use" }, { status: 400 });
      }
      updates.email = body.email;
    }

    if (body.password && body.password.length >= 6) {
      updates.password_hash = await hashPassword(body.password);
    }

    if (body.role) {
      // Don't allow demoting yourself
      if (id === session.user.id && body.role !== "admin") {
        return NextResponse.json({ error: "Cannot change your own role" }, { status: 400 });
      }
      updates.role = body.role;
    }

    updateAuthUser(id, updates);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSessionFromCookies();
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const { id } = await params;

  // Don't allow deleting yourself
  if (id === session.user.id) {
    return NextResponse.json({ error: "Cannot delete your own account" }, { status: 400 });
  }

  deleteAuthUser(id);
  return NextResponse.json({ ok: true });
}
