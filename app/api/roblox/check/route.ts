import { connection } from "next/server";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { lookupRobloxUsername, sanitizeRobloxUsername } from "@/lib/roblox";

export async function GET(request: Request) {
  await connection();

  const { searchParams } = new URL(request.url);
  const username = sanitizeRobloxUsername(searchParams.get("username"));

  if (!username) {
    return Response.json(
      {
        ok: false,
        reason: "invalid",
        message: "Username Roblox harus 3–20 karakter: huruf, angka, atau underscore.",
      },
      { status: 400 },
    );
  }

  const limit = rateLimit(`roblox:${clientIp(request)}`, 40, 60_000);
  if (!limit.allowed) {
    return Response.json(
      {
        ok: false,
        reason: "rate_limited",
        message: "Terlalu banyak pengecekan. Tunggu sebentar lalu coba lagi.",
      },
      { status: 429, headers: { "Retry-After": "30" } },
    );
  }

  const result = await lookupRobloxUsername(username);

  return Response.json(result, {
    headers: { "Cache-Control": "no-store" },
  });
}
