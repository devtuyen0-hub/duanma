import type { AuthUserSession, UserRole } from "@mochimate/shared";
import { cookies } from "next/headers";
import { signSessionCookieValue, verifySessionCookieValue } from "./crypto";

export const SESSION_COOKIE_NAME = "mochimate_session";

const DEFAULT_ADMIN_EMAILS = ["admin@mochimate.app"];

export function resolveRoleForEmail(email: string): UserRole {
  const configured = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  const allowlist = new Set([...DEFAULT_ADMIN_EMAILS, ...configured]);
  return allowlist.has(email.trim().toLowerCase()) ? "ADMIN" : "USER";
}

export async function getServerSession(): Promise<AuthUserSession | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const decoded = verifySessionCookieValue(raw);
  if (!decoded) return null;

  try {
    const parsed = JSON.parse(decoded) as AuthUserSession;
    if (!parsed?.userId || !parsed?.email) return null;
    return {
      ...parsed,
      role: resolveRoleForEmail(parsed.email),
    };
  } catch {
    return null;
  }
}

export function createSessionCookiePayload(session: AuthUserSession): string {
  return signSessionCookieValue(JSON.stringify(session));
}
