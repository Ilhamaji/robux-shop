"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Search, Gem } from "lucide-react";
import { Logo } from "./logo";

const links = [
  { href: "/#paket", label: "Paket" },
  { href: "/#faq", label: "FAQ" },
  { href: "/order", label: "Cek pesanan" },
];

export function SiteHeader() {
  const reduce = useReducedMotion();

  return (
    <motion.header
      initial={reduce ? false : { y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="glass-bar sticky top-0 z-40 border-b border-line/70"
    >
      <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-1 rounded-full border border-line/70 bg-surface/60 px-1.5 py-1.5 md:flex"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full px-3.5 py-1.5 text-sm font-medium text-ink-soft transition-colors duration-200 hover:bg-ink/10 hover:text-ink"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/order"
            className="flex items-center gap-1.5 rounded-full border border-line/70 bg-surface/60 px-3 py-2 text-xs font-semibold text-ink-soft transition-colors hover:text-ink md:hidden"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            Cek
          </Link>
          <Link href="/#paket" className="btn btn-primary btn-sm">
            <Gem className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="sm:hidden">Beli</span>
            <span className="hidden sm:inline">Beli Robux</span>
          </Link>
        </div>
      </div>
    </motion.header>
  );
}
