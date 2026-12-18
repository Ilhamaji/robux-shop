export const ORDER_STATUSES = [
  "pending",
  "paid",
  "processing",
  "delivered",
  "expired",
  "cancelled",
  "failed",
  "refunded",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface Order {
  id: string;
  invoice_id: string;
  robux_amount: number;
  price_idr: number;
  status: OrderStatus;
  roblox_username: string;
  roblox_user_id: number | null;
  roblox_display_name: string | null;
  roblox_verified: boolean;
  contact_email: string | null;
  contact_whatsapp: string | null;
  payment_provider: string;
  payment_method: string | null;
  /** Biaya layanan metode pembayaran; total = price_idr + fee_idr. */
  fee_idr: number;
  payment_token: string | null;
  payment_url: string | null;
  paid_at: string | null;
  delivered_at: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateOrderInput {
  robuxAmount: number;
  robuxUsername: string;
  robloxUserId: number | null;
  robloxDisplayName: string | null;
  robloxVerified: boolean;
  contactEmail: string | null;
  contactWhatsapp: string | null;
  priceIdr: number;
  feeIdr: number;
  paymentMethod: string | null;
  invoiceId: string;
}

export interface RobloxUser {
  id: number;
  name: string;
  displayName: string;
  created: string | null;
  isBanned: boolean;
  hasVerifiedBadge: boolean;
  avatarUrl: string | null;
}

export type RobloxLookup =
  | { ok: true; user: RobloxUser }
  | { ok: false; reason: "not_found" | "unavailable"; message: string };

/** Data order yang aman dikirim ke browser. */
export interface PublicOrder {
  invoiceId: string;
  status: OrderStatus;
  robuxAmount: number;
  priceIdr: number;
  feeIdr: number;
  totalIdr: number;
  paymentMethodId: string | null;
  paymentMethodLabel: string | null;
  robloxUsername: string;
  robloxDisplayName: string | null;
  robloxUserId: number | null;
  robloxVerified: boolean;
  contactWhatsapp: string | null;
  paymentUrl: string | null;
  paidAt: string | null;
  deliveredAt: string | null;
  createdAt: string;
}
