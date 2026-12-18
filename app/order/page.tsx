import type { Metadata } from "next";
import Link from "next/link";
import { Search, MessageCircle, ArrowRight } from "lucide-react";
import { OrderLookup } from "@/components/order-lookup";
import { MyOrdersList } from "@/components/my-orders-list";
import { Reveal } from "@/components/reveal";
import { siteConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: "Cek Pesanan",
  description:
    "Cek status pembayaran dan pengiriman Robux dengan invoice ID.",
  alternates: { canonical: "/order" },
};

export default function OrderSearchPage() {
  return (
    <div className="aurora noise relative min-h-[70vh]">
      <div className="relative mx-auto w-full max-w-[720px] px-4 py-12 sm:px-6 md:py-20">
        <Reveal y={14}>
          <span className="chip chip-acid">
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            Cek pesanan
          </span>
          <h1 className="mt-5 text-3xl font-black tracking-[-0.04em] sm:text-4xl">
            Cek pesanan kamu
          </h1>
          <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-ink-soft sm:text-base">
            Pesanan yang pernah dibuat di perangkat ini muncul di bawah. Kamu
            juga bisa memasukkan invoice ID secara manual.
          </p>
        </Reveal>

        <Reveal delay={0.06}>
          <div className="panel mt-8 p-5 sm:p-6">
            <OrderLookup />
            <p className="mt-4 font-mono text-[10px] uppercase leading-relaxed tracking-[0.1em] text-ink-soft">
              Contoh: RBX-20260101-AB12CD &middot; Bisa tempel link halaman
              pesanan
            </p>
          </div>
        </Reveal>

        <MyOrdersList />

        <Reveal delay={0.1}>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <div className="panel-soft p-4">
              <h2 className="text-sm font-bold">Invoice-nya di mana?</h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                Ada di halaman setelah kamu menekan tombol bayar. Invoice yang
                kamu buat di perangkat ini otomatis tersimpan di daftar atas.
              </p>
            </div>
            <div className="panel-soft p-4">
              <h2 className="text-sm font-bold">Belum pernah order?</h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                <Link href="/#order" className="link-underline font-semibold">
                  Mulai dari sini
                </Link>{" "}
                atau masuk{" "}
                <a
                  href={siteConfig.whatsappGroupUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline inline-flex items-center gap-1 font-semibold"
                >
                  grup WhatsApp
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </a>
                .
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.12}>
          <a
            href={siteConfig.whatsappGroupUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost btn-sm mt-6"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Butuh bantuan? Chat admin di grup
          </a>
        </Reveal>
      </div>
    </div>
  );
}
