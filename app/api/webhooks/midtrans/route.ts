import { connection } from "next/server";
import {
  mapMidtransStatus,
  verifyMidtransSignature,
  type MidtransNotification,
} from "@/lib/midtrans";
import { getOrderByInvoice, updateOrder } from "@/lib/store";

export async function POST(request: Request) {
  await connection();

  let payload: MidtransNotification;
  try {
    payload = (await request.json()) as MidtransNotification;
  } catch {
    return Response.json({ error: "Body bukan JSON." }, { status: 400 });
  }

  if (!verifyMidtransSignature(payload)) {
    console.warn("[midtrans] signature tidak valid", payload.order_id);
    return Response.json({ error: "Signature tidak valid." }, { status: 401 });
  }

  if (!payload.order_id) {
    return Response.json({ error: "order_id kosong." }, { status: 400 });
  }

  const order = await getOrderByInvoice(payload.order_id);
  if (!order) {
    // Balas 200 supaya Midtrans tidak mengulang notifikasi selamanya.
    return Response.json({ ok: true, ignored: "order_not_found" });
  }

  const expectedAmount = order.price_idr + (order.fee_idr ?? 0);

  if (Number(payload.gross_amount) !== expectedAmount) {
    console.error("[midtrans] nominal tidak cocok", {
      invoice: order.invoice_id,
      expected: expectedAmount,
      received: payload.gross_amount,
    });
    return Response.json({ error: "Nominal tidak sesuai." }, { status: 400 });
  }

  const nextStatus = mapMidtransStatus(payload);
  if (!nextStatus) {
    return Response.json({ ok: true, ignored: "status_ignored" });
  }

  if (order.status === nextStatus) {
    return Response.json({ ok: true, ignored: "duplicate" });
  }

  // Jangan pernah menurunkan status yang sudah lanjut jadi pending lagi
  // (notifikasi Midtrans bisa datang tidak berurutan).
  if (nextStatus === "pending" && order.status !== "pending") {
    return Response.json({ ok: true, ignored: "stale_pending" });
  }

  // Status final hanya boleh berubah karena kegagalan pembayaran.
  if (
    (order.status === "delivered" || order.status === "refunded") &&
    nextStatus !== "failed" &&
    nextStatus !== "refunded"
  ) {
    return Response.json({ ok: true, ignored: "final_status" });
  }

  await updateOrder(order.invoice_id, {
    status: nextStatus,
    paid_at:
      nextStatus === "paid" && !order.paid_at
        ? new Date().toISOString()
        : order.paid_at,
  });

  return Response.json({ ok: true });
}
