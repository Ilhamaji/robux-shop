import { createInvoiceId } from "@/lib/invoice";
import { createSnapTransaction, isMidtransProduction, MidtransAuthError } from "@/lib/midtrans";
import { getPaymentOption } from "@/lib/payment-options";
import { isValidRobuxAmount, paymentFeeIdr, priceIdr } from "@/lib/pricing";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { lookupRobloxUsername, sanitizeRobloxUsername } from "@/lib/roblox";
import { getSiteUrl } from "@/lib/site-url";
import { createOrder, updateOrder } from "@/lib/store";

type OrderRequest = {
  robuxAmount?: unknown;
  username?: unknown;
  paymentMethod?: unknown;
};

export async function POST(request: Request) {
  const limit = rateLimit(`order:${clientIp(request)}`, 6, 10 * 60_000);
  if (!limit.allowed) {
    return Response.json(
      { error: "Terlalu banyak percobaan order. Coba lagi beberapa menit lagi." },
      { status: 429 },
    );
  }

  let body: OrderRequest;
  try {
    body = (await request.json()) as OrderRequest;
  } catch {
    return Response.json({ error: "Format request tidak valid." }, { status: 400 });
  }

  const robuxAmount = Number(body.robuxAmount);
  if (!isValidRobuxAmount(robuxAmount)) {
    return Response.json(
      { error: "Jumlah Robux tidak valid. Minimal 20 dan kelipatan 5." },
      { status: 400 },
    );
  }

  const username = sanitizeRobloxUsername(body.username);
  if (!username) {
    return Response.json(
      {
        error: "Username Roblox tidak valid. Gunakan 3–20 karakter huruf, angka, atau underscore.",
      },
      { status: 400 },
    );
  }

  const paymentMethod = getPaymentOption(
    typeof body.paymentMethod === "string" ? body.paymentMethod : null,
  );
  if (!paymentMethod) {
    return Response.json(
      { error: "Pilih metode pembayaran dulu." },
      { status: 400 },
    );
  }

  const lookup = await lookupRobloxUsername(username);

  if (!lookup.ok && lookup.reason === "not_found") {
    return Response.json({ error: lookup.message }, { status: 400 });
  }

  const verified = lookup.ok;
  const siteUrl = getSiteUrl(request);
  const invoiceId = createInvoiceId();
  const basePrice = priceIdr(robuxAmount);

  const order = await createOrder({
    invoiceId,
    robuxAmount,
    priceIdr: basePrice,
    feeIdr: paymentFeeIdr(basePrice, paymentMethod),
    paymentMethod: paymentMethod.id,
    robuxUsername: lookup.ok ? lookup.user.name : username,
    robloxUserId: lookup.ok ? lookup.user.id : null,
    robloxDisplayName: lookup.ok ? lookup.user.displayName : null,
    robloxVerified: verified,
    contactEmail: null,
    contactWhatsapp: null,
  }).catch((error: unknown) => {
    console.error(
      "[orders] gagal menyimpan pesanan. Cek env Supabase dan pastikan kolom " +
        "payment_method + fee_idr sudah ada (lihat supabase/schema.sql).",
      error,
    );
    return null;
  });

  if (!order) {
    return Response.json(
      {
        error:
          "Pesanan gagal disimpan. Coba lagi sebentar lagi atau hubungi admin lewat grup WhatsApp.",
      },
      { status: 503 },
    );
  }

  try {
    const snap = await createSnapTransaction(order, siteUrl);
    await updateOrder(invoiceId, {
      payment_token: snap.token,
      payment_url: snap.redirectUrl,
    });

    return Response.json(
      {
        invoiceId,
        redirectUrl: snap.redirectUrl,
        mock: snap.mock,
        robloxVerified: verified,
        warning: lookup.ok
          ? null
          : "Sistem Roblox sedang tidak bisa dihubungi. Username akan dicek ulang oleh admin.",
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof MidtransAuthError) {
      // Bukan salah pembeli: key Midtrans salah atau tidak cocok dengan
      // MIDTRANS_IS_PRODUCTION. Catat jelas supaya pemilik toko cepat tahu.
      console.error(
        `[orders] Midtrans menolak server key (HTTP ${error.status}). ` +
          `Periksa MIDTRANS_SERVER_KEY (${isMidtransProduction ? "production" : "sandbox"}) ` +
          "dan pastikan MIDTRANS_IS_PRODUCTION sesuai. Ambil key di dashboard " +
          "Midtrans: Settings > Access Keys.",
      );
      return Response.json(
        {
          error:
            "Gateway pembayaran sedang tidak bisa dipakai. Coba lagi nanti atau hubungi admin lewat grup WhatsApp.",
          invoiceId,
        },
        { status: 500 },
      );
    }

    console.error("[orders] gagal membuat transaksi Midtrans", error);
    return Response.json(
      {
        error:
          "Gagal membuat pembayaran. Coba lagi sebentar lagi atau hubungi admin.",
        invoiceId,
      },
      { status: 502 },
    );
  }
}
