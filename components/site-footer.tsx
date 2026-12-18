import Link from "next/link";
import { MessageCircle, Mail, LifeBuoy } from "lucide-react";
import { siteConfig } from "@/lib/config";

export function SiteFooter() {
  return (
    <footer className="noise relative mt-24 overflow-hidden border-t border-line/70 bg-surface">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-72 w-[900px] -translate-x-1/2 rounded-full bg-acid/10 blur-[120px]"
      />
      <div className="relative mx-auto grid w-full max-w-[1200px] gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Link href="/" className="mb-4 inline-flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="grid h-9 w-9 place-items-center rounded-xl bg-acid text-base font-black leading-none text-paper shadow-[0_0_20px_-4px_rgba(198,242,78,0.7)]"
            >
              {siteConfig.name.slice(0, 1).toUpperCase()}
            </span>
            <span className="text-lg font-black uppercase tracking-tight">
              {siteConfig.name}
            </span>
          </Link>
          <p className="max-w-xs text-sm leading-relaxed text-ink-soft">
            Top up Robux tanpa password. Cukup username Roblox, bayar otomatis,
            Robux dikirim ke akunmu.
          </p>
          <p className="mt-5 max-w-xs text-xs leading-relaxed text-ink-soft/60">
            {siteConfig.name} bukan produk resmi Roblox dan tidak berafiliasi
            dengan Roblox Corporation.
          </p>
        </div>

        <div>
          <h2 className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-soft/70">
            Produk
          </h2>
          <ul className="space-y-2.5 text-sm text-ink-soft">
            <li>
              <Link href="/#paket" className="transition-colors hover:text-acid">
                Paket Robux
              </Link>
            </li>
            <li>
              <Link href="/#order" className="transition-colors hover:text-acid">
                Checkout
              </Link>
            </li>
            <li>
              <Link href="/order" className="transition-colors hover:text-acid">
                Cek pesanan
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-soft/70">
            Bantuan
          </h2>
          <ul className="space-y-2.5 text-sm text-ink-soft">
            <li>
              <a
                href={siteConfig.whatsappGroupUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 transition-colors hover:text-acid"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Grup WhatsApp
              </a>
            </li>
            {siteConfig.supportWhatsapp && (
              <li>
                <a
                  href={`https://wa.me/${siteConfig.supportWhatsapp.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 transition-colors hover:text-acid"
                >
                  <LifeBuoy className="h-4 w-4" aria-hidden="true" />
                  Chat admin
                </a>
              </li>
            )}
            <li>
              <a
                href={`mailto:${siteConfig.contactEmail}`}
                className="inline-flex items-center gap-2 transition-colors hover:text-acid"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                Email
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="relative border-t border-line/70">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-2 px-4 py-5 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-soft/60 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>© {siteConfig.name} · Semua harga dalam Rupiah</span>
          <span className="inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden="true" />
            Pembayaran aman lewat Midtrans
          </span>
        </div>
      </div>
    </footer>
  );
}
