import type { OrderStatus } from "./types";

export const statusMeta: Record<
  OrderStatus,
  { label: string; description: string; tone: "wait" | "progress" | "ok" | "fail" }
> = {
  pending: {
    label: "Menunggu pembayaran",
    description: "Selesaikan pembayaran sebelum batas waktu.",
    tone: "wait",
  },
  paid: {
    label: "Pembayaran diterima",
    description: "Robux sedang diproses ke username kamu.",
    tone: "progress",
  },
  processing: {
    label: "Sedang diproses",
    description: "Robux sedang dikirim ke akun Roblox kamu.",
    tone: "progress",
  },
  delivered: {
    label: "Robux terkirim",
    description: "Robux sudah masuk ke akun Roblox kamu.",
    tone: "ok",
  },
  expired: {
    label: "Kedaluwarsa",
    description: "Batas waktu pembayaran habis. Silakan order ulang.",
    tone: "fail",
  },
  cancelled: {
    label: "Dibatalkan",
    description: "Order ini dibatalkan.",
    tone: "fail",
  },
  failed: {
    label: "Pembayaran gagal",
    description: "Pembayaran tidak berhasil. Silakan order ulang.",
    tone: "fail",
  },
  refunded: {
    label: "Dana dikembalikan",
    description: "Pembayaran sudah direfund.",
    tone: "fail",
  },
};

export const isFinalStatus = (status: OrderStatus) =>
  status === "delivered" ||
  status === "expired" ||
  status === "cancelled" ||
  status === "failed" ||
  status === "refunded";

export const hasPaid = (status: OrderStatus) =>
  status === "paid" || status === "processing" || status === "delivered";
