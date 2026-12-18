import { cookies } from "next/headers";
import {
  ADMIN_COOKIE,
  adminCookieValue,
  verifyAdminToken,
} from "@/lib/admin";

export async function POST(request: Request) {
  let body: { token?: unknown };
  try {
    body = (await request.json()) as { token?: unknown };
  } catch {
    return Response.json({ error: "Body bukan JSON." }, { status: 400 });
  }

  if (typeof body.token !== "string" || !verifyAdminToken(body.token)) {
    return Response.json({ error: "Token admin salah." }, { status: 401 });
  }

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE, adminCookieValue(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });

  return Response.json({ ok: true });
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE);
  return Response.json({ ok: true });
}
