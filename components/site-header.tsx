import Link from "next/link";
import { Logo } from "./logo";

const links = [
  { href: "/#paket", label: "Paket" },
  { href: "/#cara-order", label: "Cara order" },
  { href: "/order", label: "Cek pesanan" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-line bg-paper/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-6 md:flex"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-semibold text-ink-soft transition-colors hover:text-ink"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/order"
            className="whitespace-nowrap text-sm font-semibold text-ink-soft hover:text-ink md:hidden"
          >
            Cek order
          </Link>
          <Link
            href="/checkout"
            className="btn btn-primary btn-sm whitespace-nowrap sm:px-4 sm:py-2.5"
          >
            <span className="sm:hidden">Beli</span>
            <span className="hidden sm:inline">Beli Robux</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
