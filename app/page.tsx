import Link from "next/link";
import {
  paymentMethods,
  robuxPackages,
  siteConfig,
} from "@/lib/config";
import { formatIdr, priceIdr, pricePerRobux } from "@/lib/pricing";

const steps = [
  {
    number: "01",
    title: "Pilih paket Robux",
    body: "Dari 30 sampai 5.000 Robux, atau ketik jumlah sendiri. Harga per Robux ditampilkan jelas.",
  },
  {
    number: "02",
    title: "Isi username Roblox",
    body: "Tanpa password. Username langsung dicek ke sistem Roblox, lengkap dengan avatar dan display name.",
  },
  {
    number: "03",
    title: "Bayar, lalu pantau",
    body: "QRIS atau e-wallet lewat Midtrans. Setelah dibayar, link grup WhatsApp muncul di halaman pesanan.",
  },
];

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
      "QRIS, GoPay, ShopeePay, dan virtual account beberapa bank. Semua transaksi diproses oleh Midtrans, jadi data pembayaran tidak disimpan di situs ini.",
  },
];

export default function HomePage() {
  const marqueeItems = paymentMethods;

  return (
    <>
      <section className="grid-paper border-b-2 border-line">
        <div className="mx-auto grid w-full max-w-[1200px] items-center gap-10 px-4 py-10 sm:px-6 md:py-14 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <p className="chip bg-surface">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 bg-success"
              />
              Tanpa password · Auto-check username
            </p>

            <h1 className="mt-5 text-[2.6rem] font-black leading-[0.95] tracking-[-0.045em] sm:text-6xl lg:text-[4rem]">
              Robux masuk,
              <br />
              <span className="relative inline-block">
                tanpa password.
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-1 -z-10 h-3 bg-acid sm:h-4"
                />
              </span>
            </h1>

            <p className="mt-5 max-w-[46ch] text-base leading-relaxed text-ink-soft sm:text-lg">
              Cukup username Roblox. Pilih paket, bayar otomatis, lalu pantau
              status pengiriman Robux ke akunmu.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/#paket" className="btn btn-primary">
                Pilih paket Robux
              </Link>
              <Link href="/order" className="btn btn-ghost">
                Cek pesanan
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="ticket relative mx-auto max-w-sm p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3 border-b-2 border-line pb-3">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft">
                    Struk order
                  </p>
                  <p className="mt-1 font-mono text-base font-bold">
                    RBX-2026-7K3M9Q
                  </p>
                </div>
                <span className="stamp text-success">Username OK</span>
              </div>

              <dl className="mt-4 space-y-2.5 font-mono text-[13px]">
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-ink-soft">Akun</dt>
                  <dd className="font-bold">@builderman</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-ink-soft">Paket</dt>
                  <dd className="font-bold">1.000 R$</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-ink-soft">Metode</dt>
                  <dd className="font-bold">QRIS</dd>
                </div>
                <div className="dashed-rule" />
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-ink-soft">Total</dt>
                  <dd className="text-lg font-black">
                    {formatIdr(priceIdr(1000))}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 border-2 border-line bg-acid p-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em]">
                  Setelah bayar
                </p>
                <p className="mt-1 text-sm font-semibold leading-snug">
                  Link grup WhatsApp langsung muncul di halaman pesanan.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="paket" className="scroll-mt-20">
        <div className="mx-auto w-full max-w-[1200px] px-4 py-16 sm:px-6 md:py-20">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-3xl font-black tracking-[-0.03em] sm:text-4xl">
                Pilih paket Robux
              </h2>
              <p className="mt-2 max-w-[52ch] text-sm leading-relaxed text-ink-soft sm:text-base">
                Harga sudah termasuk semua biaya. Butuh jumlah lain? Ketuk
                &ldquo;ubah jumlah&rdquo; di halaman checkout.
              </p>
            </div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-ink-soft">
              {formatIdr(siteConfig.rateIdr)} / Robux
            </p>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {robuxPackages.map((pack) => {
              const price = priceIdr(pack.amount);
              return (
                <Link
                  key={pack.amount}
                  href={`/checkout?amount=${pack.amount}`}
                  className={`group relative flex flex-col border-2 border-line p-4 transition-[transform,box-shadow,background-color] duration-150 hover:-translate-y-1 hover:shadow-[6px_6px_0_0_var(--color-ink)] sm:p-5 ${
                    pack.highlight ? "bg-acid" : "bg-surface hover:bg-acid/50"
                  }`}
                >
                  {pack.highlight && (
                    <span className="chip absolute -top-3 right-3 bg-ink text-paper">
                      Paling laris
                    </span>
                  )}
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-soft">
                    Paket
                  </span>
                  <span className="mt-2 font-mono text-3xl font-black tracking-tight sm:text-4xl">
                    {new Intl.NumberFormat("id-ID").format(pack.amount)}
                  </span>
                  <span className="text-sm font-bold">Robux</span>
                  <span className="mt-4 text-sm font-bold sm:text-base">
                    {formatIdr(price)}
                  </span>
                  <span className="mt-0.5 text-[11px] text-ink-soft">
                    {pricePerRobux(pack.amount)} / R$
                  </span>
                  <span className="mt-4 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.16em]">
                    Pilih
                    <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                      &rarr;
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <div className="marquee overflow-hidden border-y-2 border-line bg-acid py-3">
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
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 bg-ink"
                    />
                  )}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      <section id="cara-order" className="scroll-mt-20">
        <div className="mx-auto w-full max-w-[1200px] px-4 py-16 sm:px-6 md:py-20">
          <h2 className="max-w-[18ch] text-3xl font-black tracking-[-0.03em] sm:text-4xl">
            Order selesai dalam tiga langkah.
          </h2>

          <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-6">
            {steps.map((step) => (
              <li key={step.number} className="border-t-2 border-line pt-5">
                <span className="font-mono text-xs font-bold tracking-[0.18em] text-ink-soft">
                  {step.number}
                </span>
                <h3 className="mt-3 text-xl font-bold tracking-tight">
                  {step.title}
                </h3>
                <p className="mt-2 max-w-[38ch] text-sm leading-relaxed text-ink-soft">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>

          <div className="mt-14 grid gap-6 border-2 border-line bg-surface p-6 sm:p-8 lg:grid-cols-[1fr_1.1fr] lg:gap-10">
            <div>
              <span className="chip bg-acid">Auto-check</span>
              <h3 className="mt-4 text-2xl font-black tracking-[-0.02em]">
                Username dicek dulu, sebelum kamu bayar.
              </h3>
              <p className="mt-3 max-w-[42ch] text-sm leading-relaxed text-ink-soft">
                Satu salah ketik bisa bikin Robux nyasar. Karena itu username
                divalidasi langsung ke sistem Roblox saat kamu mengisi form.
              </p>
            </div>
            <ul className="divide-y-2 divide-line/15">
              {[
                ["Akun benar-benar ada", "Dicek lewat API resmi Roblox, bukan tebakan."],
                ["Bukan akun banned", "Akun yang dibanned tidak bisa menerima Robux."],
                ["Display name cocok", "Kamu lihat avatar dan nama tampilan sebelum bayar."],
                ["Bisa dicek ulang", "Tombol cek ulang tersedia di halaman pesanan."],
              ].map(([title, body]) => (
                <li key={title} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-2 w-2 shrink-0 bg-acid-deep"
                  />
                  <div>
                    <p className="text-sm font-bold">{title}</p>
                    <p className="text-sm text-ink-soft">{body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="border-y-2 border-line bg-surface">
        <div className="mx-auto grid w-full max-w-[1200px] gap-10 px-4 py-16 sm:px-6 md:py-20 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <h2 className="text-3xl font-black tracking-[-0.03em] sm:text-4xl">
              Yang bikin tenang.
            </h2>
            <p className="mt-3 max-w-[40ch] text-sm leading-relaxed text-ink-soft sm:text-base">
              Transparan dari harga sampai status pengiriman. Nggak ada biaya
              kejutan di akhir.
            </p>

            <dl className="mt-8 divide-y-2 divide-line/15">
              {[
                ["Tanpa password", "Cukup username. Kredensial akun tetap milikmu."],
                ["Harga sudah final", "Nominal yang muncul di checkout adalah yang dibayar."],
                ["Status bisa dilacak", "Pembayaran, pemrosesan, dan pengiriman tampil terpisah."],
              ].map(([title, body]) => (
                <div key={title} className="py-4 first:pt-0">
                  <dt className="text-base font-bold">{title}</dt>
                  <dd className="mt-1 text-sm text-ink-soft">{body}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div>
            <h2 className="text-3xl font-black tracking-[-0.03em] sm:text-4xl">
              Pertanyaan yang sering muncul.
            </h2>
            <div className="mt-6 divide-y-2 divide-line/15 border-y-2 border-line">
              {faqs.map((faq) => (
                <details key={faq.question} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left text-sm font-bold sm:text-base [&::-webkit-details-marker]:hidden">
                    {faq.question}
                    <span
                      aria-hidden="true"
                      className="font-mono text-lg leading-none text-ink-soft transition-transform group-open:rotate-45"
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
        </div>
      </section>

      <section className="border-b-2 border-line">
        <div className="mx-auto grid w-full max-w-[1200px] items-center gap-6 px-4 py-14 sm:px-6 md:grid-cols-[1.3fr_0.7fr] md:py-16">
          <div>
            <h2 className="max-w-[24ch] text-3xl font-black tracking-[-0.03em] sm:text-4xl">
              Kalau ada kendala, jangan diem aja.
            </h2>
            <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-ink-soft sm:text-base">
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
              Lacak pesanan
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
