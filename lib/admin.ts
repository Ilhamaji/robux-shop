import { createHash, timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE = "rbx_admin";

function adminToken() {
  const configured = process.env.ADMIN_TOKEN?.trim();
  if (configured) return configured;
  return process.env.NODE_ENV !== "production" ? "dev-admin" : "";
}

export const isAdminEnabled = Boolean(adminToken());

function sessionValue() {
  const token = adminToken();
  if (!token) return "";
  return createHash("sha256").update(`rbx-admin-session:${token}`).digest("hex");
}

export function adminCookieValue() {
  return sessionValue();
}

export function verifyAdminSession(value: string | undefined | null) {
  const expected = sessionValue();
  if (!value || !expected) return false;
  const a = Buffer.from(value, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function verifyAdminToken(value: string) {
  const token = adminToken();
  if (!token) return false;
  const a = Buffer.from(value, "utf8");
  const b = Buffer.from(token, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
