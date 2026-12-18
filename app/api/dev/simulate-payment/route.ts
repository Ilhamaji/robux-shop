import { isMidtransConfigured } from "@/lib/midtrans";
import { getOrderByInvoice, updateOrder } from "@/lib/store";

/**
 * Simulator pembayaran untuk demo lokal.
 * Nonaktif di production dan nonaktif saat Midtrans sudah dikonfigurasi.
 */
export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production" || isMidtransConfigured) {
    return Response.json({ error: "Tidak tersedia." }, { status: 404 });
  }

  let body: { invoiceId?: unknown };
  try {
    body = (await request.json()) as { invoiceId?: unknown };
  } catch {
    return Response.json({ error: "Body bukan JSON." }, { status: 400 });
  }

  if (typeof body.invoiceId !== "string") {
    return Response.json({ error: "invoiceId wajib diisi." }, { status: 400 });
  }

  const order = await getOrderByInvoice(body.invoiceId);
  if (!order) {
    return Response.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
  }

  if (order.status !== "pending") {
    return Response.json({ ok: true, status: order.status });
  }

  const updated = await updateOrder(order.invoice_id, {
    status: "paid",
    paid_at: new Date().toISOString(),
  });

  return Response.json({ ok: true, status: updated?.status ?? "paid" });
}
