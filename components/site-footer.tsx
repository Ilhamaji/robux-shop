import Link from "next/link";
import { siteConfig } from "@/lib/config";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t-2 border-line bg-ink text-paper">
      <div className="mx-auto grid w-full max-w-[1200px] gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Link href="/" className="mb-4 inline-flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="grid h-9 w-9 place-items-center border-2 border-paper bg-acid text-base font-black leading-none text-ink"
            >
              {siteConfig.name.slice(0, 1).toUpperCase()}
            </span>
            <span className="text-lg font-black uppercase tracking-tight">
              {siteConfig.name}
            </span>
          </Link>
          <p className="max-w-xs text-sm leading-relaxed text-paper/70">
            Top up Robux tanpa password. Cukup username Roblox, bayar otomatis,
            Robux dikirim ke akunmu.
          </p>
          <p className="mt-5 max-w-xs text-xs leading-relaxed text-paper/45">
            {siteConfig.name} bukan produk resmi Roblox dan tidak berafiliasi
            dengan Roblox Corporation.
          </p>
        </div>

        <div>
          <h2 className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-paper/50">
            Produk
          </h2>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/#paket" className="hover:text-acid">
                Paket Robux
              </Link>
            </li>
            <li>
              <Link href="/checkout" className="hover:text-acid">
                Checkout
              </Link>
            </li>
            <li>
              <Link href="/order" className="hover:text-acid">
                Cek pesanan
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-paper/50">
            Bantuan
          </h2>
          <ul className="space-y-2 text-sm">
            <li>
              <a
                href={siteConfig.whatsappGroupUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-acid"
              >
                Grup WhatsApp
              </a>
            </li>
            {siteConfig.supportWhatsapp && (
              <li>
                <a
                  href={`https://wa.me/${siteConfig.supportWhatsapp.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-acid"
                >
                  Chat admin
                </a>
              </li>
            )}
            <li>
              <a href={`mailto:${siteConfig.contactEmail}`} className="hover:text-acid">
                Email
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-paper/15">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-2 px-4 py-5 font-mono text-[11px] uppercase tracking-[0.12em] text-paper/45 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>© {siteConfig.name} · Semua harga dalam Rupiah</span>
          <span>Pembayaran aman lewat Midtrans</span>
        </div>
      </div>
    </footer>
  );
}
