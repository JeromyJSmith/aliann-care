import { NextResponse } from "next/server";
import { loadState, saveState } from "@/lib/db";

export async function GET() {
  const data = loadState();
  if (data) {
    return NextResponse.json(JSON.parse(data));
  }
  return NextResponse.json(null);
}

export async function PUT(request: Request) {
  const body = await request.json();
  saveState(JSON.stringify(body));
  return NextResponse.json({ ok: true });
}
