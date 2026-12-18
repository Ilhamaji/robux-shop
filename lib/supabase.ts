const SUPABASE_URL = process.env.SUPABASE_URL?.trim().replace(/\/$/, "");
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);

// Key Supabase selalu JWT lama (eyJ...) atau secret/publishable key baru.
// Kalau tidak, biasanya yang tertempel key layanan lain (mis. Midtrans).
const SUPABASE_KEY_PREFIX = /^(eyJ|sb_secret_|sb_publishable_)/;

if (SUPABASE_KEY && !SUPABASE_KEY_PREFIX.test(SUPABASE_KEY)) {
  console.warn(
    "[supabase] SUPABASE_SERVICE_ROLE_KEY tidak terlihat seperti key Supabase. " +
      "Ambil di Project Settings > API Keys (sb_secret_... atau eyJ...).",
  );
}

async function supabaseRequest<T>(
  path: string,
  init: RequestInit & { headers?: Record<string, string> } = {},
): Promise<T> {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    throw new Error("Supabase belum dikonfigurasi.");
  }

  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      "Content-Type": "application/json",
      ...init.headers,
    },
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `Supabase ${response.status}: ${detail.slice(0, 300) || response.statusText}`,
    );
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export { supabaseRequest };
