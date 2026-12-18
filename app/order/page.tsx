import type { Metadata } from "next";
import Link from "next/link";
import { OrderLookup } from "@/components/order-lookup";
import { MyOrdersList } from "@/components/my-orders-list";
import { siteConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: "Cek Pesanan",
  description:
    "Cek status pembayaran dan pengiriman Robux dengan invoice ID.",
  alternates: { canonical: "/order" },
};

export default function OrderSearchPage() {
  return (
    <div className="mx-auto w-full max-w-[720px] px-4 py-12 sm:px-6 md:py-20">
      <p className="chip bg-surface">Cek pesanan</p>
      <h1 className="mt-5 text-3xl font-black tracking-[-0.035em] sm:text-4xl">
        Cek pesanan kamu
      </h1>
      <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-ink-soft sm:text-base">
        Pesanan yang pernah dibuat di perangkat ini muncul di bawah. Kamu juga
        bisa memasukkan invoice ID secara manual.
      </p>

      <div className="panel mt-8 p-5 sm:p-6">
        <OrderLookup />
        <p className="mt-4 font-mono text-[10px] uppercase leading-relaxed tracking-[0.1em] text-ink-soft">
          Contoh: RBX-20260101-AB12CD &middot; Bisa tempel link halaman pesanan
        </p>
      </div>

      <MyOrdersList />

      <div className="mt-8 divide-y-2 divide-line/15 border-y-2 border-line">
        <div className="py-4">
          <h2 className="text-sm font-bold">Invoice-nya di mana?</h2>
          <p className="mt-1 text-sm text-ink-soft">
            Ada di halaman setelah kamu menekan tombol bayar. Invoice yang kamu
            buat di perangkat ini otomatis tersimpan di daftar atas.
          </p>
        </div>
        <div className="py-4">
          <h2 className="text-sm font-bold">Belum pernah order?</h2>
          <p className="mt-1 text-sm text-ink-soft">
            <Link href="/#order" className="link-underline font-semibold">
              Mulai dari sini
            </Link>{" "}
            atau masuk{" "}
            <a
              href={siteConfig.whatsappGroupUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline font-semibold"
            >
              grup WhatsApp
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
