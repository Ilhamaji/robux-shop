import { paymentOptionLabel } from "./payment-options";
import { isSupabaseConfigured, supabaseRequest } from "./supabase";
import type { CreateOrderInput, Order, OrderStatus, PublicOrder } from "./types";

type OrderRow = Order;

const globalForOrders = globalThis as unknown as {
  __rbxOrders?: Map<string, OrderRow>;
};

const memoryOrders = (globalForOrders.__rbxOrders ??= new Map<string, OrderRow>());

export const orderBackend = isSupabaseConfigured ? "supabase" : "memory";

function sortByNewest(orders: OrderRow[]) {
  return [...orders].sort((a, b) =>
    a.created_at < b.created_at ? 1 : a.created_at > b.created_at ? -1 : 0,
  );
}

export async function createOrder(input: CreateOrderInput): Promise<Order> {
  const now = new Date().toISOString();
  const row = {
    invoice_id: input.invoiceId,
    robux_amount: input.robuxAmount,
    price_idr: input.priceIdr,
    status: "pending" as OrderStatus,
    roblox_username: input.robuxUsername,
    roblox_user_id: input.robloxUserId,
    roblox_display_name: input.robloxDisplayName,
    roblox_verified: input.robloxVerified,
    contact_email: input.contactEmail,
    contact_whatsapp: input.contactWhatsapp,
    payment_provider: "midtrans",
    payment_method: input.paymentMethod,
    fee_idr: input.feeIdr,
    payment_token: null,
    payment_url: null,
    paid_at: null,
    delivered_at: null,
    notes: null,
    created_at: now,
    updated_at: now,
  };

  if (isSupabaseConfigured) {
    const [created] = await supabaseRequest<OrderRow[]>("orders", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(row),
    });
    if (!created) throw new Error("Gagal menyimpan order ke database.");
    return created;
  }

  const created: OrderRow = {
    ...row,
    id: crypto.randomUUID(),
  };
  memoryOrders.set(created.invoice_id, created);
  return created;
}

export async function getOrderByInvoice(invoiceId: string): Promise<Order | null> {
  if (isSupabaseConfigured) {
    const rows = await supabaseRequest<OrderRow[]>(
      `orders?invoice_id=eq.${encodeURIComponent(invoiceId)}&select=*&limit=1`,
      { method: "GET" },
    );
    return rows[0] ?? null;
  }

  return memoryOrders.get(invoiceId) ?? null;
}

export async function listOrders(limit = 60): Promise<Order[]> {
  if (isSupabaseConfigured) {
    return supabaseRequest<OrderRow[]>(
      `orders?select=*&order=created_at.desc&limit=${limit}`,
      { method: "GET" },
    );
  }

  return sortByNewest([...memoryOrders.values()]).slice(0, limit);
}

export async function updateOrder(
  invoiceId: string,
  patch: Partial<
    Pick<
      Order,
      | "status"
      | "payment_token"
      | "payment_url"
      | "paid_at"
      | "delivered_at"
      | "notes"
      | "roblox_user_id"
      | "roblox_display_name"
      | "roblox_verified"
    >
  >,
): Promise<Order | null> {
  const body = { ...patch, updated_at: new Date().toISOString() };

  if (isSupabaseConfigured) {
    const rows = await supabaseRequest<OrderRow[]>(
      `orders?invoice_id=eq.${encodeURIComponent(invoiceId)}`,
      {
        method: "PATCH",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify(body),
      },
    );
    return rows[0] ?? null;
  }

  const current = memoryOrders.get(invoiceId);
  if (!current) return null;
  const next = { ...current, ...body };
  memoryOrders.set(invoiceId, next);
  return next;
}

export function toPublicOrder(order: Order): PublicOrder {
  const feeIdr = order.fee_idr ?? 0;
  return {
    invoiceId: order.invoice_id,
    status: order.status,
    robuxAmount: order.robux_amount,
    priceIdr: order.price_idr,
    feeIdr,
    totalIdr: order.price_idr + feeIdr,
    paymentMethodId: order.payment_method,
    paymentMethodLabel: paymentOptionLabel(order.payment_method),
    robloxUsername: order.roblox_username,
    robloxDisplayName: order.roblox_display_name,
    robloxUserId: order.roblox_user_id,
    robloxVerified: order.roblox_verified,
    contactWhatsapp: order.contact_whatsapp,
    paymentUrl: order.payment_url,
    paidAt: order.paid_at,
    deliveredAt: order.delivered_at,
    createdAt: order.created_at,
  };
}
