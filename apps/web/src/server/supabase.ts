export interface RuntimeBackendCapabilities {
  supabaseConfigured: boolean;
  postgresConfigured: boolean;
  payosConfigured: boolean;
  modeLabel: string;
}

export function getBackendCapabilities(): RuntimeBackendCapabilities {
  const supabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  );
  const postgresConfigured = Boolean(process.env.DATABASE_URL?.trim());
  const payosConfigured = Boolean(
    process.env.PAYOS_CLIENT_ID?.trim() &&
      process.env.PAYOS_API_KEY?.trim() &&
      process.env.PAYOS_CHECKSUM_KEY?.trim()
  );

  const modeLabel =
    supabaseConfigured && postgresConfigured
      ? "Supabase Auth + Postgres Production"
      : "Server-Authoritative Sandbox (Local HMAC + Persist)";

  return {
    supabaseConfigured,
    postgresConfigured,
    payosConfigured,
    modeLabel,
  };
}

export async function signInWithSupabasePassword(
  email: string,
  password: string
): Promise<{ ok: true; userId: string; email: string } | { ok: false; error: string }> {
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!baseUrl || !anonKey) {
    return { ok: false, error: "Supabase Auth chưa được cấu hình env." };
  }

  try {
    const res = await fetch(
      `${baseUrl.replace(/\/$/, "")}/auth/v1/token?grant_type=password`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: anonKey,
        },
        body: JSON.stringify({ email, password }),
      }
    );
    const data = (await res.json()) as {
      user?: { id?: string; email?: string };
      error_description?: string;
      msg?: string;
    };
    if (!res.ok || !data.user?.id || !data.user?.email) {
      return {
        ok: false,
        error: data.error_description || data.msg || "Đăng nhập Supabase thất bại.",
      };
    }
    return { ok: true, userId: data.user.id, email: data.user.email };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Lỗi kết nối Supabase Auth.",
    };
  }
}
