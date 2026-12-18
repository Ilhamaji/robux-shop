import { createInvoiceId } from "@/lib/invoice";
import { createSnapTransaction } from "@/lib/midtrans";
import { isValidRobuxAmount, priceIdr } from "@/lib/pricing";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { lookupRobloxUsername, sanitizeRobloxUsername } from "@/lib/roblox";
import { getSiteUrl } from "@/lib/site-url";
import { createOrder, updateOrder } from "@/lib/store";

type OrderRequest = {
  robuxAmount?: unknown;
  username?: unknown;
  email?: unknown;
  whatsapp?: unknown;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function normalizeWhatsapp(value: unknown) {
  if (typeof value !== "string") return null;
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("0")) digits = `62${digits.slice(1)}`;
  if (!digits.startsWith("62") && digits.length <= 13) digits = `62${digits}`;
  if (digits.length < 10 || digits.length > 16) return null;
  return digits;
}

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

  const whatsapp = normalizeWhatsapp(body.whatsapp);
  if (!whatsapp) {
    return Response.json(
      { error: "Nomor WhatsApp tidak valid. Contoh: 081234567890." },
      { status: 400 },
    );
  }

  const email =
    typeof body.email === "string" && body.email.trim().length > 0
      ? body.email.trim()
      : null;

  if (email && !EMAIL_PATTERN.test(email)) {
    return Response.json({ error: "Format email tidak valid." }, { status: 400 });
  }

  const lookup = await lookupRobloxUsername(username);

  if (!lookup.ok && lookup.reason === "not_found") {
    return Response.json({ error: lookup.message }, { status: 400 });
  }

  const verified = lookup.ok;
  const siteUrl = getSiteUrl(request);
  const invoiceId = createInvoiceId();

  const order = await createOrder({
    invoiceId,
    robuxAmount,
    priceIdr: priceIdr(robuxAmount),
    robuxUsername: lookup.ok ? lookup.user.name : username,
    robloxUserId: lookup.ok ? lookup.user.id : null,
    robloxDisplayName: lookup.ok ? lookup.user.displayName : null,
    robloxVerified: verified,
    contactEmail: email,
    contactWhatsapp: whatsapp,
  });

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
