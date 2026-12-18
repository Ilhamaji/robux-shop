import { cookies } from "next/headers";
import { ADMIN_COOKIE, verifyAdminSession } from "@/lib/admin";
import { getOrderByInvoice, updateOrder } from "@/lib/store";
import type { OrderStatus } from "@/lib/types";

const ALLOWED: OrderStatus[] = ["processing", "paid", "delivered", "cancelled"];

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ invoice: string }> },
) {
  const cookieStore = await cookies();
  if (!verifyAdminSession(cookieStore.get(ADMIN_COOKIE)?.value)) {
    return Response.json({ error: "Tidak punya akses." }, { status: 401 });
  }

  const { invoice } = await params;
  const order = await getOrderByInvoice(invoice);
  if (!order) {
    return Response.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
  }

  let body: { status?: unknown };
  try {
    body = (await request.json()) as { status?: unknown };
  } catch {
    return Response.json({ error: "Body bukan JSON." }, { status: 400 });
  }

  const status = body.status as OrderStatus;
  if (!ALLOWED.includes(status)) {
    return Response.json({ error: "Status tidak diizinkan." }, { status: 400 });
  }

  const now = new Date().toISOString();
  const updated = await updateOrder(invoice, {
    status,
    paid_at:
      status === "paid" && !order.paid_at ? now : order.paid_at,
    delivered_at: status === "delivered" ? now : order.delivered_at,
  });

  return Response.json({ ok: true, status: updated?.status ?? status });
}
