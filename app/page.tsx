import Link from "next/link";
import { Suspense } from "react";
import {
  ShieldCheck,
  QrCode,
  Landmark,
  Coins,
  Zap,
  MessageCircle,
  ArrowRight,
  Gem,
  Clock,
  BadgeCheck,
  Sparkles,
} from "lucide-react";
import { OrderFlow } from "@/components/order-flow";
import { Reveal, SpotlightCard } from "@/components/reveal";
import { StepTicker } from "@/components/step-ticker";
import { paymentMethods, siteConfig } from "@/lib/config";
import { paymentOptions, feeSummary } from "@/lib/payment-options";
import { formatIdr } from "@/lib/pricing";

const faqs = [
  {
    question: "Perlu kasih password Roblox?",
    answer:
      "Tidak. Pengiriman hanya butuh username Roblox. Kami tidak pernah meminta password, backup code, atau kode verifikasi.",
  },
  {
    question: "Berapa lama Robux masuk?",
    answer:
      "Setelah pembayaran terverifikasi, Robux diproses ke username yang kamu isi. Waktu pengiriman bisa berbeda tergantung antrean. Semua perubahan status tampil di halaman pesanan.",
  },
  {
    question: "Bagaimana cara cek Robux sudah masuk?",
    answer:
      "Buka halaman pesanan lewat invoice yang kamu terima. Di sana ada status pembayaran, status pengiriman, dan tombol untuk mengecek ulang username kamu di sistem Roblox.",
  },
  {
    question: "Username sudah benar tapi Robux belum masuk?",
    answer:
      "Cek dulu halaman pesanan. Kalau status sudah terkirim tetapi Robux belum terlihat, masuk grup WhatsApp dan kirim invoice kamu. Admin akan bantu cek.",
  },
  {
    question: "Akun Roblox Kids bisa menerima Robux?",
    answer:
      "Bisa, tetapi Robux bisa tertahan sampai orang tua menyetujui lewat aplikasi Roblox. Robux yang tertahan karena pengaturan akun bukan kendala pengiriman dari kami.",
  },
  {
    question: "Metode pembayaran apa saja yang tersedia?",
    answer:
      "QRIS (scan dari bank atau e-wallet apa pun) atau virtual account beberapa bank. Semua transaksi diproses oleh Midtrans, jadi data pembayaran tidak disimpan di situs ini.",
  },
];

const trustPoints = [
  {
    title: "Tanpa password",
    body: "Cukup username. Kredensial akun tetap milikmu dan tidak pernah diminta.",
    icon: ShieldCheck,
    color: "text-acid",
  },
  {
    title: "Harga transparan",
    body: "Nominal di checkout sudah termasuk biaya layanan metode. Tidak ada kejutan di akhir.",
    icon: Coins,
    color: "text-gold",
  },
  {
    title: "Cek pesanan real-time",
    body: "Pembayaran, pemrosesan, dan pengiriman tampil terpisah di halaman pesanan.",
    icon: Zap,
    color: "text-cyan",
  },
  {
    title: "Proses cepat",
    body: "Verifikasi pembayaran otomatis, Robux langsung diproses ke username kamu.",
    icon: Clock,
    color: "text-violet",
  },
];

const steps = [
  {
    number: "01",
    title: "Pilih paket & jumlah",
    body: "Tentukan paket Robux, lalu kalikan dengan jumlah beli. Harga dan biaya metode langsung terlihat.",
    icon: Gem,
  },
  {
    number: "02",
    title: "Cek username",
    body: "Masukkan username Roblox. Sistem mengecek ke Roblox dan menampilkan avatar serta umur akun.",
    icon: BadgeCheck,
  },
  {
    number: "03",
    title: "Bayar & pantau",
    body: "Scan QRIS atau transfer VA di Midtrans. Status pembayaran dan pengiriman tampil live di halaman pesanan.",
    icon: QrCode,
  },
];

function OrderFlowSkeleton() {
  return (
    <div className="mt-8" aria-hidden="true">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((item) => (
          <div
            key={item}
            className="h-36 animate-pulse rounded-[var(--radius-card)] border border-line/70 bg-surface/60"
          />
        ))}
      </div>
      <div className="mt-10 grid gap-4 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <div className="h-52 animate-pulse rounded-[var(--radius-card)] border border-line/70 bg-surface/60" />
          <div className="h-40 animate-pulse rounded-[var(--radius-card)] border border-line/70 bg-surface/60" />
        </div>
        <div className="h-80 animate-pulse rounded-[var(--radius-card)] border border-line/70 bg-surface/60" />
      </div>
    </div>
  );
}

export default function HomePage() {
  const marqueeItems = paymentMethods;

  return (
    <>
      <section className="aurora noise relative overflow-hidden border-b border-line/70">
        <div
          aria-hidden="true"
          className="grid-lines pointer-events-none absolute inset-0"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[-18rem] h-[34rem] w-[64rem] -translate-x-1/2 rounded-full bg-acid/10 blur-[130px]"
        />

        <div className="relative mx-auto w-full max-w-[1200px] px-4 pb-14 pt-10 sm:px-6 md:pt-14">
          <Reveal y={14}>
            <div className="flex flex-col items-start gap-4">
              <span className="chip chip-acid">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-acid shadow-[0_0_10px_2px_rgba(198,242,78,0.9)]"
                />
                Tanpa password · Auto-check username
              </span>
              <h1 className="max-w-[21ch] text-4xl font-black leading-[1.02] tracking-[-0.045em] sm:text-5xl lg:text-6xl">
                Pilih Robux-nya,
                <br />
                lalu <span className="shimmer-text">cek username</span>.
              </h1>
              <p className="max-w-[52ch] text-sm leading-relaxed text-ink-soft sm:text-base">
                Cukup username Roblox, tanpa password. Pilih paket, cek akun,
                bayar lewat QRIS atau VA, lalu cek status pengiriman di halaman
                pesanan.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <span className="ticker-pill">
                <Coins className="h-3.5 w-3.5 text-acid" aria-hidden="true" />
                {formatIdr(siteConfig.rateIdr)} / Robux
              </span>
              <span className="ticker-pill">
                <QrCode className="h-3.5 w-3.5 text-cyan" aria-hidden="true" />
                QRIS
              </span>
              <span className="ticker-pill">
                <Landmark className="h-3.5 w-3.5 text-violet" aria-hidden="true" />
                Virtual account
              </span>
              <span className="ticker-pill">
                <Sparkles className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                Bayar otomatis
              </span>
            </div>
          </Reveal>

          <Suspense fallback={<OrderFlowSkeleton />}>
            <OrderFlow />
          </Suspense>
        </div>
      </section>

      <StepTicker />

      <div className="marquee border-b border-line/70 bg-acid/95 py-3 text-paper">
        <div className="marquee-track items-center">
          {[0, 1].map((copy) => (
            <ul
              key={copy}
              aria-hidden={copy === 1}
              className="flex shrink-0 items-center"
            >
              {marqueeItems.map((method, index) => (
                <li
                  key={`${copy}-${method}`}
                  className="flex items-center gap-6 px-6 font-mono text-[11px] font-bold uppercase tracking-[0.18em]"
                >
                  {method}
                  {index < marqueeItems.length - 1 && (
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-paper/70" />
                  )}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      {/* Trust + payment methods */}
      <section className="relative border-b border-line/70">
        <div className="mx-auto w-full max-w-[1200px] px-4 py-16 sm:px-6 md:py-20">
          <Reveal>
            <div className="max-w-[40ch]">
              <h2 className="text-3xl font-black tracking-[-0.04em] sm:text-4xl">
                Yang bikin tenang.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft sm:text-base">
                Transparan dari harga sampai status pengiriman. Nggak ada biaya
                kejutan di akhir.
              </p>
            </div>
          </Reveal>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {trustPoints.map((point, index) => {
              const Icon = point.icon;
              return (
                <Reveal key={point.title} delay={index * 0.06}>
                  <SpotlightCard className="h-full">
                    <div className="flex h-full flex-col gap-4 bg-surface/80 p-5">
                      <span
                        className={`grid h-11 w-11 place-items-center rounded-xl border border-line/70 bg-paper/60 ${point.color}`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="text-base font-bold">{point.title}</h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                          {point.body}
                        </p>
                      </div>
                    </div>
                  </SpotlightCard>
                </Reveal>
              );
            })}
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {paymentOptions.map((option, index) => {
              const Icon = option.id === "qris" ? QrCode : Landmark;
              return (
                <Reveal key={option.id} delay={index * 0.08}>
                  <SpotlightCard>
                    <div className="flex items-center gap-4 bg-surface/80 p-5">
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-acid/10 text-acid">
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-base font-bold">{option.label}</h3>
                        <p className="mt-0.5 text-sm text-ink-soft">{option.hint}</p>
                      </div>
                      <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-soft">
                        Biaya {feeSummary(option)}
                      </span>
                    </div>
                  </SpotlightCard>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Steps */}
      <section className="border-b border-line/70 bg-surface/40">
        <div className="mx-auto w-full max-w-[1200px] px-4 py-16 sm:px-6 md:py-20">
          <Reveal>
            <div className="max-w-[40ch]">
              <h2 className="text-3xl font-black tracking-[-0.04em] sm:text-4xl">
                Tiga langkah, beres.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft sm:text-base">
                Alurnya sengaja dibuat pendek supaya kamu cepat selesai.
              </p>
            </div>
          </Reveal>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <Reveal key={step.number} delay={index * 0.08}>
                  <SpotlightCard className="h-full">
                    <div className="relative flex h-full flex-col gap-4 bg-surface/80 p-5 sm:p-6">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold tracking-[0.2em] text-acid">
                          {step.number}
                        </span>
                        <Icon className="h-5 w-5 text-ink-soft" aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold tracking-tight">
                          {step.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                          {step.body}
                        </p>
                      </div>
                    </div>
                  </SpotlightCard>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-b border-line/70" id="faq">
        <div className="mx-auto w-full max-w-[1200px] px-4 py-16 sm:px-6 md:py-20">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <Reveal>
              <div className="scroll-mt-24">
                <span className="chip">
                  <Sparkles className="h-3.5 w-3.5 text-acid" aria-hidden="true" />
                  FAQ
                </span>
                <h2 className="mt-4 text-3xl font-black tracking-[-0.04em] sm:text-4xl">
                  Pertanyaan yang sering muncul.
                </h2>
                <p className="mt-3 max-w-[40ch] text-sm leading-relaxed text-ink-soft">
                  Belum terjawab? Masuk grup WhatsApp, admin siap bantu sebelum
                  dan sesudah order.
                </p>
                <a
                  href={siteConfig.whatsappGroupUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost btn-sm mt-5"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Tanya di grup WhatsApp
                </a>
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <div className="divide-y divide-line/70 overflow-hidden rounded-[var(--radius-card)] border border-line/70 bg-surface/60">
                {faqs.map((faq) => (
                  <details key={faq.question} className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold sm:text-base [&::-webkit-details-marker]:hidden">
                      {faq.question}
                      <span
                        aria-hidden="true"
                        className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line/70 bg-paper/60 text-ink-soft transition-transform duration-300 group-open:rotate-45"
                      >
                        +
                      </span>
                    </summary>
                    <p className="px-5 pb-5 pr-10 text-sm leading-relaxed text-ink-soft">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative">
        <div className="mx-auto w-full max-w-[1200px] px-4 py-16 sm:px-6 md:py-20">
          <Reveal>
            <SpotlightCard>
              <div className="aurora noise relative overflow-hidden bg-surface/90 px-6 py-10 sm:px-10 md:px-12 md:py-12">
                <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h2 className="max-w-[22ch] text-3xl font-black leading-[1.05] tracking-[-0.04em] sm:text-4xl">
                      Kalau ada kendala, jangan diem aja.
                    </h2>
                    <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-ink-soft sm:text-base">
                      Masuk grup WhatsApp untuk info, komplain, dan bantuan
                      order. Link-nya juga muncul otomatis setelah pembayaran
                      berhasil.
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col gap-3 sm:flex-row md:flex-col">
                    <a
                      href={siteConfig.whatsappGroupUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      Gabung grup WhatsApp
                    </a>
                    <Link href="/order" className="btn btn-ghost">
                      Cek pesanan
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </SpotlightCard>
          </Reveal>
        </div>
      </section>
    </>
  );
}
