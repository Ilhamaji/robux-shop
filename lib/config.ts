function env(value: string | undefined, fallback: string) {
  return value && value.trim().length > 0 ? value.trim() : fallback;
}

export const siteConfig = {
  name: env(process.env.NEXT_PUBLIC_BRAND_NAME, "Robuxin"),
  siteUrl: env(process.env.NEXT_PUBLIC_SITE_URL, "http://localhost:3000").replace(
    /\/$/,
    "",
  ),
  /** Harga per 1 Robux dalam Rupiah. Dipakai di server dan client. */
  rateIdr: Number(env(process.env.NEXT_PUBLIC_ROBUX_RATE_IDR, "145")) || 145,
  /** Link grup WhatsApp yang dibagikan setelah pembayaran berhasil. */
  whatsappGroupUrl: env(
    process.env.NEXT_PUBLIC_WHATSAPP_GROUP_URL,
    "https://chat.whatsapp.com/GANTI-LINK-GRUP-INI",
  ),
  supportWhatsapp: env(process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP, ""),
  contactEmail: env(process.env.NEXT_PUBLIC_CONTACT_EMAIL, "halo@example.com"),
} as const;

export const robuxPackages = [
  { amount: 30, highlight: false },
  { amount: 50, highlight: false },
  { amount: 100, highlight: false },
  { amount: 400, highlight: false },
  { amount: 800, highlight: false },
  { amount: 1000, highlight: true },
  { amount: 2000, highlight: false },
  { amount: 5000, highlight: false },
] as const;

export const paymentMethods = [
  "QRIS",
  "GoPay",
  "ShopeePay",
  "BCA VA",
  "BNI VA",
  "BRI VA",
  "Mandiri Bill",
  "Permata VA",
] as const;
