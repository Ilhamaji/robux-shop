import type { RobloxLookup, RobloxUser } from "./types";

const USERNAME_PATTERN = /^[A-Za-z0-9_]{3,20}$/;

/** Roblox kadang butuh >6 detik untuk request pertama (cold cache). */
const LOOKUP_TIMEOUT_MS = 12_000;

/** Cache singkat supaya cek ulang di halaman order tidak memanggil API lagi. */
const LOOKUP_TTL_MS = 60_000;
const lookupCache = new Map<
  string,
  { at: number; value: RobloxLookup }
>();

export function sanitizeRobloxUsername(input: unknown) {
  if (typeof input !== "string") return null;
  const username = input.trim().replace(/^@+/, "");
  if (!USERNAME_PATTERN.test(username)) return null;
  return username;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T | null> {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetch(url, {
        ...init,
        cache: "no-store",
        signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS),
        headers: {
          Accept: "application/json",
          "User-Agent": "rbxstore/1.0 (+https://github.com/Ilhamaji/robux-shop)",
          ...init?.headers,
        },
      });

      if (!response.ok) {
        // 5xx / 429 biasanya sementara: sekali lagi setelah jeda pendek.
        if ((response.status >= 500 || response.status === 429) && attempt === 0) {
          await sleep(350);
          continue;
        }
        return null;
      }

      return (await response.json()) as T;
    } catch {
      if (attempt === 0) {
        await sleep(350);
        continue;
      }
      return null;
    }
  }

  return null;
}

type UsernameResponse = {
  data?: Array<{
    requestedUsername: string;
    id: number;
    name: string;
    displayName: string;
    hasVerifiedBadge: boolean;
  }>;
};

type ProfileResponse = {
  id: number;
  name: string;
  displayName: string;
  description?: string;
  created?: string;
  isBanned?: boolean;
  hasVerifiedBadge?: boolean;
};

type ThumbnailResponse = {
  data?: Array<{ targetId: number; state: string; imageUrl?: string }>;
};

/**
 * Validasi username Roblox lewat API publik (server-side, tanpa cookie).
 * Dipakai untuk auto-check: username harus benar-benar ada sebelum order dibuat.
 */
export async function lookupRobloxUsername(
  username: string,
): Promise<RobloxLookup> {
  const key = username.toLowerCase();
  const cached = lookupCache.get(key);

  if (cached && Date.now() - cached.at < LOOKUP_TTL_MS) {
    return cached.value;
  }

  const result = await lookupRobloxUsernameUncached(username);

  // Hanya simpan hasil sukses: jangan sampai "tidak ditemukan" ikut menempel.
  if (result.ok) {
    if (lookupCache.size > 500) lookupCache.clear();
    lookupCache.set(key, { at: Date.now(), value: result });
  } else {
    lookupCache.delete(key);
  }

  return result;
}

async function lookupRobloxUsernameUncached(
  username: string,
): Promise<RobloxLookup> {
  const byUsername = await fetchJson<UsernameResponse>(
    "https://users.roblox.com/v1/usernames/users",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        usernames: [username],
        excludeBannedUsers: false,
      }),
    },
  );

  if (!byUsername) {
    return {
      ok: false,
      reason: "unavailable",
      message:
        "Sistem Roblox tidak bisa dihubungi sekarang. Coba lagi beberapa saat lagi.",
    };
  }

  const match = byUsername.data?.find(
    (user) => user.requestedUsername.toLowerCase() === username.toLowerCase(),
  );

  if (!match) {
    return {
      ok: false,
      reason: "not_found",
      message: "Username tidak ditemukan di Roblox. Cek lagi ejaannya.",
    };
  }

  const [profile, thumbnails] = await Promise.all([
    fetchJson<ProfileResponse>(
      `https://users.roblox.com/v1/users/${match.id}`,
    ),
    fetchJson<ThumbnailResponse>(
      `https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${match.id}&size=150x150&format=Png&isCircular=false`,
    ),
  ]);

  const user: RobloxUser = {
    id: match.id,
    name: match.name,
    displayName: match.displayName,
    created: profile?.created ?? null,
    isBanned: profile?.isBanned ?? false,
    hasVerifiedBadge: match.hasVerifiedBadge,
    avatarUrl:
      thumbnails?.data?.find((item) => item.state === "Completed")?.imageUrl ??
      null,
  };

  if (user.isBanned) {
    return {
      ok: false,
      reason: "not_found",
      message: "Akun Roblox ini sedang dibanned dan tidak bisa menerima Robux.",
    };
  }

  return { ok: true, user };
}
