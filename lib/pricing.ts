import { siteConfig } from "./config";

export const MIN_ROBUX = 20;
export const MAX_ROBUX = 50_000;
export const ROBUX_STEP = 5;

export function isValidRobuxAmount(value: number) {
  return (
    Number.isInteger(value) &&
    value >= MIN_ROBUX &&
    value <= MAX_ROBUX &&
    value % ROBUX_STEP === 0
  );
}

export function normalizeRobuxAmount(value: number) {
  const rounded = Math.round(value / ROBUX_STEP) * ROBUX_STEP;
  return Math.min(MAX_ROBUX, Math.max(MIN_ROBUX, rounded));
}

/** Harga selalu dihitung ulang di server. Jangan percaya nominal dari client. */
export function priceIdr(robuxAmount: number, rate = siteConfig.rateIdr) {
  return Math.ceil((robuxAmount * rate) / 50) * 50;
}

export function formatIdr(value: number) {
  return `Rp ${new Intl.NumberFormat("id-ID").format(value)}`;
}

export function formatRobux(value: number) {
  return `${new Intl.NumberFormat("id-ID").format(value)} R$`;
}

export function pricePerRobux(robuxAmount: number, rate = siteConfig.rateIdr) {
  if (robuxAmount <= 0) return "-";
  return formatIdr(Math.round(priceIdr(robuxAmount, rate) / robuxAmount));
}
