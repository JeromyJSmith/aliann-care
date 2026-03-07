import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// No auth gate - app is always accessible
// Admin panel at /admin still uses role checks via auth-context
export async function middleware(_request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
