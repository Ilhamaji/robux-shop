import { createHash, timingSafeEqual } from "node:crypto";
import { getPaymentOption } from "./payment-options";
import { updateOrder } from "./store";
import type { Order, OrderStatus } from "./types";

const SERVER_KEY = process.env.MIDTRANS_SERVER_KEY?.trim();

export const isMidtransConfigured = Boolean(SERVER_KEY);

export const isMidtransProduction =
  process.env.MIDTRANS_IS_PRODUCTION === "true";

const SNAP_BASE = isMidtransProduction
  ? "https://app.midtrans.com"
  : "https://app.sandbox.midtrans.com";

// Server key Midtrans selalu berawalan ini. Kalau tidak, biasanya yang
// ditempel adalah Client Key / Merchant ID / key dari layanan lain.
const SERVER_KEY_PREFIX = /^(SB-Mid-server-|Mid-server-)/;

if (SERVER_KEY && !SERVER_KEY_PREFIX.test(SERVER_KEY)) {
  console.warn(
    "[midtrans] MIDTRANS_SERVER_KEY tidak berawalan SB-Mid-server- atau Mid-server-. " +
      "Ambil Server Key dari dashboard Midtrans: Settings > Access Keys.",
  );
}

/** Kredensial Midtrans ditolak: server key salah atau beda sandbox/production. */
export class MidtransAuthError extends Error {
  readonly status: number;

  constructor(status: number) {
    super(`Midtrans menolak kredensial (HTTP ${status}).`);
    this.name = "MidtransAuthError";
    this.status = status;
  }
}

// Fallback kalau order lama tidak punya payment_method. Sengaja tidak
// memasukkan gopay/shopeepay: keduanya sudah tercakup QRIS dan lebih mahal.
const DEFAULT_PAYMENTS = [
  "other_qris",
  "bca_va",
  "bni_va",
  "bri_va",
  "permata_va",
  "echannel",
];

function enabledPayments() {
  const configured = process.env.MIDTRANS_ENABLED_PAYMENTS?.trim();
  if (!configured) return DEFAULT_PAYMENTS;
  return configured
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export interface SnapResult {
  mock: boolean;
  token: string | null;
  redirectUrl: string;
}

export async function createSnapTransaction(
  order: Order,
  siteUrl: string,
): Promise<SnapResult> {
  if (!SERVER_KEY) {
    return {
      mock: true,
      token: null,
      redirectUrl: `${siteUrl}/order/${order.invoice_id}?mock=1`,
    };
  }

  const authorization = Buffer.from(`${SERVER_KEY}:`).toString("base64");

  const option = getPaymentOption(order.payment_method);
  const feeIdr = order.fee_idr ?? 0;
  const grossAmount = order.price_idr + feeIdr;

  const itemDetails = [
    {
      id: `robux-${order.robux_amount}`,
      price: order.price_idr,
      quantity: 1,
      name: `Robux ${order.robux_amount} via username`,
    },
  ];

  // Biaya layanan dikirim sebagai baris terpisah supaya pembeli melihat
  // rinciannya dan jumlah item_details tetap sama dengan gross_amount.
  if (feeIdr > 0) {
    itemDetails.push({
      id: "biaya-layanan",
      price: feeIdr,
      quantity: 1,
      name: `Biaya layanan ${option?.label ?? "pembayaran"}`,
    });
  }

  const payload = {
    transaction_details: {
      order_id: order.invoice_id,
      gross_amount: grossAmount,
    },
    item_details: itemDetails,
    customer_details: {
      first_name: order.roblox_username,
      email: order.contact_email ?? undefined,
      phone: order.contact_whatsapp ?? undefined,
    },
    callbacks: {
      finish: `${siteUrl}/order/${order.invoice_id}`,
      unfinish: `${siteUrl}/order/${order.invoice_id}`,
      error: `${siteUrl}/order/${order.invoice_id}`,
    },
    expiry: { unit: "minutes", duration: 60 },
    // Pembeli sudah memilih metode di web, jadi Snap hanya menampilkan itu.
    enabled_payments: option ? option.snapPayments : enabledPayments(),
  };

  const response = await fetch(`${SNAP_BASE}/snap/v1/transactions`, {
    method: "POST",
    cache: "no-store",
    headers: {
      Authorization: `Basic ${authorization}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new MidtransAuthError(response.status);
    }

    const detail = await response.text().catch(() => "");
    throw new Error(
      `Midtrans ${response.status}: ${detail.slice(0, 300) || response.statusText}`,
    );
  }

  const data = (await response.json()) as {
    token?: string;
    redirect_url?: string;
  };

  if (!data.redirect_url) {
    throw new Error("Midtrans tidak mengembalikan URL pembayaran.");
  }

  return {
    mock: false,
    token: data.token ?? null,
    redirectUrl: data.redirect_url,
  };
}

export interface MidtransNotification {
  order_id?: string;
  status_code?: string;
  gross_amount?: string;
  signature_key?: string;
  transaction_status?: string;
  fraud_status?: string;
  transaction_id?: string;
  payment_type?: string;
}

export function verifyMidtransSignature(payload: MidtransNotification) {
  if (!SERVER_KEY) return false;
  if (
    !payload.order_id ||
    !payload.status_code ||
    !payload.gross_amount ||
    !payload.signature_key
  ) {
    return false;
  }

  const expected = createHash("sha512")
    .update(
      `${payload.order_id}${payload.status_code}${payload.gross_amount}${SERVER_KEY}`,
    )
    .digest("hex");

  const expectedBuffer = Buffer.from(expected, "utf8");
  const receivedBuffer = Buffer.from(payload.signature_key, "utf8");

  if (expectedBuffer.length !== receivedBuffer.length) return false;
  return timingSafeEqual(expectedBuffer, receivedBuffer);
}

export function mapMidtransStatus(
  payload: MidtransNotification,
): OrderStatus | null {
  const transaction = payload.transaction_status;
  const fraud = payload.fraud_status;

  switch (transaction) {
    case "capture":
      if (fraud === "challenge") return null;
      return "paid";
    case "settlement":
      return "paid";
    case "pending":
      return "pending";
    case "deny":
      return "failed";
    case "cancel":
      return "cancelled";
    case "expire":
      return "expired";
    case "refund":
    case "partial_refund":
      return "refunded";
    case "chargeback":
    case "partial_chargeback":
      return "failed";
    default:
      return null;
  }
}

/**
 * Ambil status terbaru langsung dari Midtrans. Dipakai sebagai fallback
 * ketika webhook tidak masuk (misalnya saat deploy baru atau jaringan putus).
 */
export async function syncMidtransStatus(order: Order): Promise<Order | null> {
  if (!SERVER_KEY) return null;

  const apiBase = isMidtransProduction
    ? "https://api.midtrans.com"
    : "https://api.sandbox.midtrans.com";

  try {
    const response = await fetch(
      `${apiBase}/v2/${encodeURIComponent(order.invoice_id)}/status`,
      {
        method: "GET",
        cache: "no-store",
        headers: {
          Authorization: `Basic ${Buffer.from(`${SERVER_KEY}:`).toString("base64")}`,
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(8000),
      },
    );

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        console.warn(
          "[midtrans] sinkronisasi status ditolak. Periksa MIDTRANS_SERVER_KEY " +
            "dan MIDTRANS_IS_PRODUCTION.",
        );
      }
      return null;
    }

    const payload = (await response.json()) as MidtransNotification;
    const nextStatus = mapMidtransStatus(payload);
    if (!nextStatus || nextStatus === order.status) return null;

    return updateOrder(order.invoice_id, {
      status: nextStatus,
      paid_at:
        nextStatus === "paid" && !order.paid_at
          ? new Date().toISOString()
          : order.paid_at,
    });
  } catch {
    return null;
  }
}
