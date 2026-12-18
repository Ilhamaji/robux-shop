export interface PaymentOption {
  /** ID internal, disimpan di order (`payment_method`). */
  id: string;
  label: string;
  hint: string;
  /** Kode kanal Midtrans untuk `enabled_payments`. */
  snapPayments: string[];
  /** Biaya layanan persentase dari harga paket, mis. 0.007 = 0,7%. */
  feePercent: number;
  /** Biaya layanan nominal tetap dalam Rupiah. */
  feeFlatIdr: number;
}

/**
 * Metode pembayaran yang bisa dipilih pembeli. Biaya di bawah ini adalah
 * tarif Midtrans yang dibebankan ke pembeli, jadi angka bisa berubah:
 * tarif untuk merchant gaming/produk digital berbeda dari tarif publik.
 * Perbarui angka di sini setelah konfirmasi ke Midtrans.
 */
export const paymentOptions: PaymentOption[] = [
  {
    id: "qris",
    label: "QRIS",
    hint: "Scan dari m-banking atau e-wallet apa pun",
    snapPayments: ["other_qris"],
    feePercent: 0.007,
    feeFlatIdr: 0,
  },
  {
    id: "gopay",
    label: "GoPay",
    hint: "Bayar lewat aplikasi Gojek",
    snapPayments: ["gopay"],
    feePercent: 0.02,
    feeFlatIdr: 0,
  },
  {
    id: "shopeepay",
    label: "ShopeePay",
    hint: "Bayar lewat aplikasi Shopee",
    snapPayments: ["shopeepay"],
    feePercent: 0.02,
    feeFlatIdr: 0,
  },
  {
    id: "va",
    label: "Virtual account",
    hint: "BCA, BNI, BRI, Mandiri, Permata",
    snapPayments: ["bca_va", "bni_va", "bri_va", "permata_va", "echannel"],
    feePercent: 0,
    feeFlatIdr: 4000,
  },
];

export function getPaymentOption(id: string | null | undefined) {
  if (!id) return null;
  return paymentOptions.find((option) => option.id === id) ?? null;
}

export function paymentOptionLabel(id: string | null | undefined) {
  return getPaymentOption(id)?.label ?? null;
}

/** Teks tarif untuk ditampilkan ke pembeli, mis. "0,7%" atau "Rp4.000". */
export function feeSummary(option: PaymentOption) {
  const parts: string[] = [];
  if (option.feePercent > 0) {
    const percent = Math.round(option.feePercent * 1000) / 10;
    parts.push(`${percent.toLocaleString("id-ID")}%`);
  }
  if (option.feeFlatIdr > 0) {
    parts.push(`Rp${option.feeFlatIdr.toLocaleString("id-ID")}`);
  }
  return parts.length > 0 ? parts.join(" + ") : "Gratis";
}
