import { compare, hash } from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { uid } from "@/lib/utils";
import {
  getAuthUserByEmail,
  getAuthUserByCaregiverId,
  getAuthUserById,
  createSessionRow,
  getSessionRow,
  deleteSessionRow,
  deleteExpiredSessions,
  getAuthSecret,
  setAuthSecret,
} from "@/lib/db";

const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const COOKIE_NAME = "aliann_session";

async function getJwtSecret(): Promise<Uint8Array> {
  let secret = getAuthSecret();
  if (!secret) {
    secret = uid() + uid() + uid(); // random 60+ char string
    setAuthSecret(secret);
  }
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string): Promise<string> {
  return hash(password, 12);
}

export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return compare(password, hashedPassword);
}

export async function createSession(userId: string): Promise<string> {
  // Clean up expired sessions periodically
  deleteExpiredSessions();

  const sessionId = uid();
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS).toISOString();

  // Store session in DB
  createSessionRow(sessionId, userId, expiresAt);

  // Create JWT containing session ID
  const secret = await getJwtSecret();
  const token = await new SignJWT({ sessionId })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("30d")
    .sign(secret);

  // Set cookie
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_DURATION_MS / 1000,
    path: "/",
  });

  return sessionId;
}

export async function getSessionFromCookies(): Promise<{
  user: { id: string; caregiver_id: string; email: string; role: string };
} | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) return null;

    const secret = await getJwtSecret();
    const { payload } = await jwtVerify(token, secret);
    const sessionId = payload.sessionId as string;
    if (!sessionId) return null;

    const session = getSessionRow(sessionId);
    if (!session) return null;

    // Check expiration
    if (new Date(session.expires_at) < new Date()) {
      deleteSessionRow(sessionId);
      return null;
    }

    const user = getAuthUserById(session.user_id);
    if (!user) return null;

    return {
      user: {
        id: user.id,
        caregiver_id: user.caregiver_id,
        email: user.email,
        role: user.role,
      },
    };
  } catch {
    return null;
  }
}

export async function clearSession(): Promise<void> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (token) {
      const secret = await getJwtSecret();
      try {
        const { payload } = await jwtVerify(token, secret);
        const sessionId = payload.sessionId as string;
        if (sessionId) deleteSessionRow(sessionId);
      } catch {
        // Token invalid, just clear cookie
      }
    }
    cookieStore.delete(COOKIE_NAME);
  } catch {
    // Ignore errors during cleanup
  }
}

export async function authenticateUser(identifier: string, password: string, byCaregiver = false): Promise<{
  success: boolean;
  user?: { id: string; caregiver_id: string; email: string; role: string };
  error?: string;
}> {
  const user = byCaregiver
    ? getAuthUserByCaregiverId(identifier)
    : getAuthUserByEmail(identifier);
  if (!user) {
    return { success: false, error: "Wrong password" };
  }

  const valid = await verifyPassword(password, user.password_hash);
  if (!valid) {
    return { success: false, error: "Wrong password" };
  }

  return {
    success: true,
    user: {
      id: user.id,
      caregiver_id: user.caregiver_id,
      email: user.email,
      role: user.role,
    },
  };
}
