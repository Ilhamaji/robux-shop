const STORAGE_KEY = "rbx-my-orders";
const MAX_SAVED = 30;

/** Daftar invoice yang pernah dibuat di browser ini (terbaru dulu). */
export function readSavedInvoices(): string[] {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === "string")
      .slice(0, MAX_SAVED);
  } catch {
    return [];
  }
}

export function saveInvoice(invoiceId: string) {
  try {
    const next = [
      invoiceId,
      ...readSavedInvoices().filter((item) => item !== invoiceId),
    ].slice(0, MAX_SAVED);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // localStorage bisa diblokir (mode privat); penyimpanan lokal opsional.
  }
}

export function removeInvoice(invoiceId: string) {
  try {
    const next = readSavedInvoices().filter((item) => item !== invoiceId);
    if (next.length === 0) {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    }
  } catch {
    // abaikan
  }
}
