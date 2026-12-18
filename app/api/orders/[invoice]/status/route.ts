import { connection } from "next/server";
import { isMidtransConfigured, syncMidtransStatus } from "@/lib/midtrans";
import { siteConfig } from "@/lib/config";
import { getOrderByInvoice, toPublicOrder } from "@/lib/store";
import { isValidInvoiceId } from "@/lib/invoice";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ invoice: string }> },
) {
  await connection();

  const { invoice } = await params;

  if (!isValidInvoiceId(invoice)) {
    return Response.json({ error: "Invoice tidak valid." }, { status: 400 });
  }

  let order = await getOrderByInvoice(invoice);

  if (!order) {
    return Response.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
  }

  // Jaring pengaman kalau webhook Midtrans telat atau gagal masuk.
  if (order.status === "pending" && isMidtransConfigured) {
    const lastUpdate = new Date(order.updated_at).getTime();
    if (Date.now() - lastUpdate > 20_000) {
      const synced = await syncMidtransStatus(order);
      if (synced) order = synced;
    }
  }

  return Response.json(
    {
      ...toPublicOrder(order),
      mockMode: !isMidtransConfigured,
      whatsappGroupUrl: siteConfig.whatsappGroupUrl,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
