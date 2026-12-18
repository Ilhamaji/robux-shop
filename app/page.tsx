import Link from "next/link";
import { Suspense } from "react";
import { OrderFlow } from "@/components/order-flow";
import { Reveal } from "@/components/reveal";
import { StepTicker } from "@/components/step-ticker";
import { paymentMethods, siteConfig } from "@/lib/config";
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

function OrderFlowSkeleton() {
  return (
    <div className="mt-7" aria-hidden="true">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((item) => (
          <div
            key={item}
            className="h-36 animate-pulse border-2 border-line bg-surface"
          />
        ))}
      </div>
      <div className="mt-10 grid gap-4 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <div className="h-52 animate-pulse border-2 border-line bg-surface" />
          <div className="h-40 animate-pulse border-2 border-line bg-surface" />
        </div>
        <div className="ticket h-80 animate-pulse bg-surface" />
      </div>
    </div>
  );
}

const steps = [
  {
    number: "01",
    title: "Pilih paket & jumlah",
    body: "Tentukan paket Robux, lalu kalikan dengan jumlah beli. Harga dan biaya metode langsung terlihat.",
  },
  {
    number: "02",
    title: "Cek username",
    body: "Masukkan username Roblox. Sistem mengecek ke Roblox dan menampilkan avatar serta umur akun.",
  },
  {
    number: "03",
    title: "Bayar & pantau",
    body: "Scan QRIS atau transfer VA di Midtrans. Status pembayaran dan pengiriman tampil live di halaman pesanan.",
  },
];

const trustPoints = [
  {
    title: "Tanpa password",
    body: "Cukup username. Kredensial akun tetap milikmu dan tidak pernah diminta.",
  },
  {
    title: "Harga transparan",
    body: "Nominal di checkout sudah termasuk biaya layanan metode. Tidak ada kejutan di akhir.",
  },
  {
    title: "Status bisa dicek",
    body: "Pembayaran, pemrosesan, dan pengiriman tampil terpisah di halaman pesanan.",
  },
];

export default function HomePage() {
  const marqueeItems = paymentMethods;

  return (
    <>
      <section className="grid-paper border-b-2 border-line">
        <div className="mx-auto w-full max-w-[1200px] px-4 pt-7 pb-12 sm:px-6 md:pt-9">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
            <div>
              <p className="chip bg-surface">
                <span aria-hidden="true" className="h-1.5 w-1.5 bg-success" />
                Tanpa password · Auto-check username
              </p>
              <h1 className="mt-4 max-w-[20ch] text-3xl font-black leading-[1.02] tracking-[-0.04em] sm:text-4xl lg:text-[2.9rem]">
                Pilih Robux-nya,
                <br />
                lalu cek username.
              </h1>
            </div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-ink-soft">
              {formatIdr(siteConfig.rateIdr)} / Robux
            </p>
          </div>

          <Suspense fallback={<OrderFlowSkeleton />}>
            <OrderFlow />
          </Suspense>
        </div>
      </section>

      <StepTicker />

      <div className="marquee overflow-hidden border-b-2 border-line bg-acid py-2.5">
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
                    <span aria-hidden="true" className="h-1.5 w-1.5 bg-ink" />
                  )}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      <section className="border-b-2 border-line bg-surface">
        <div className="mx-auto grid w-full max-w-[1200px] gap-12 px-4 py-14 sm:px-6 md:py-16 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
          <Reveal>
            <div>
              <h2 className="text-2xl font-black tracking-[-0.03em] sm:text-3xl">
                Yang bikin tenang.
              </h2>
              <p className="mt-3 max-w-[40ch] text-sm leading-relaxed text-ink-soft">
                Transparan dari harga sampai status pengiriman. Nggak ada biaya
                kejutan di akhir.
              </p>

              <dl className="mt-7 grid gap-3">
                {trustPoints.map((point, index) => (
                  <div
                    key={point.title}
                    className="flex items-start gap-3 border-2 border-line bg-paper p-4"
                  >
                    <span className="stamp shrink-0 text-success">
                      0{index + 1}
                    </span>
                    <div>
                      <dt className="text-base font-bold">{point.title}</dt>
                      <dd className="mt-1 text-sm text-ink-soft">{point.body}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div id="faq" className="scroll-mt-24">
              <h2 className="text-2xl font-black tracking-[-0.03em] sm:text-3xl">
                Pertanyaan yang sering muncul.
              </h2>
              <div className="mt-6 divide-y-2 divide-line/15 border-y-2 border-line">
                {faqs.map((faq) => (
                  <details key={faq.question} className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left text-sm font-bold sm:text-base [&::-webkit-details-marker]:hidden">
                      {faq.question}
                      <span
                        aria-hidden="true"
                        className="font-mono text-lg leading-none text-ink-soft transition-transform duration-300 group-open:rotate-45"
                      >
                        +
                      </span>
                    </summary>
                    <p className="pb-4 pr-8 text-sm leading-relaxed text-ink-soft">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-b-2 border-line">
        <Reveal>
          <div className="mx-auto grid w-full max-w-[1200px] items-center gap-6 px-4 py-12 sm:px-6 md:grid-cols-[1.3fr_0.7fr]">
            <div>
              <h2 className="max-w-[24ch] text-2xl font-black tracking-[-0.03em] sm:text-3xl">
                Kalau ada kendala, jangan diem aja.
              </h2>
              <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-ink-soft">
                Masuk grup WhatsApp untuk info, komplain, dan bantuan order.
                Link-nya juga muncul otomatis setelah pembayaran berhasil.
              </p>
            </div>
            <div className="flex flex-col gap-3 md:items-end">
              <a
                href={siteConfig.whatsappGroupUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary w-full md:w-auto"
              >
                Gabung grup WhatsApp
              </a>
              <Link href="/order" className="btn btn-ghost w-full md:w-auto">
                Cek pesanan
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
