import type { AuthUserSession } from "@mochimate/shared";
import { NextResponse } from "next/server";
import {
  createSessionCookiePayload,
  getServerSession,
  resolveRoleForEmail,
  SESSION_COOKIE_NAME,
} from "@/server/auth";
import {
  getBackendCapabilities,
  signInWithSupabasePassword,
} from "@/server/supabase";

export async function GET() {
  const session = await getServerSession();
  const capabilities = getBackendCapabilities();
  return NextResponse.json({ session, capabilities });
}

export async function POST(request: Request) {
  const capabilities = getBackendCapabilities();
  let body: {
    mode?: "demo-user" | "demo-admin" | "email";
    email?: string;
    password?: string;
    displayName?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Payload JSON không hợp lệ." },
      { status: 400 }
    );
  }

  let session: AuthUserSession;

  if (body.mode === "demo-admin") {
    const email = "admin@mochimate.app";
    session = {
      userId: "admin-mochimate-studio",
      email,
      displayName: "Admin MochiMate",
      role: resolveRoleForEmail(email),
      authMode: "local-demo",
    };
  } else if (body.mode === "email" && body.email?.trim()) {
    const cleanEmail = body.email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return NextResponse.json(
        { error: "Địa chỉ email không hợp lệ." },
        { status: 400 }
      );
    }

    if (capabilities.supabaseConfigured) {
      if (!body.password) {
        return NextResponse.json(
          { error: "Vui lòng nhập mật khẩu Supabase." },
          { status: 400 }
        );
      }
      const sb = await signInWithSupabasePassword(cleanEmail, body.password);
      if (!sb.ok) {
        return NextResponse.json({ error: sb.error }, { status: 401 });
      }
      session = {
        userId: sb.userId,
        email: sb.email,
        displayName:
          body.displayName?.trim() || sb.email.split("@")[0] || "Player",
        role: resolveRoleForEmail(sb.email),
        authMode: "supabase",
      };
    } else {
      const normalizedId =
        cleanEmail === "demo@mochimate.app"
          ? "user-demo-mochimate"
          : `user-${cleanEmail.replace(/[^a-z0-9]/g, "-")}`;
      session = {
        userId: normalizedId,
        email: cleanEmail,
        displayName:
          body.displayName?.trim() || cleanEmail.split("@")[0] || "Player",
        role: resolveRoleForEmail(cleanEmail),
        authMode: "local-demo",
      };
    }
  } else {
    const email = "demo@mochimate.app";
    session = {
      userId: "user-demo-mochimate",
      email,
      displayName: "Bạn Đồng Hành Demo",
      role: resolveRoleForEmail(email),
      authMode: "local-demo",
    };
  }

  const response = NextResponse.json({ ok: true, session, capabilities });
  response.cookies.set(
    SESSION_COOKIE_NAME,
    createSessionCookiePayload(session),
    {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      secure: process.env.NODE_ENV === "production",
    }
  );
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(SESSION_COOKIE_NAME);
  return response;
}
