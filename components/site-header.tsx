"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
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
      initial={reduce ? false : { y: -12, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="glass-bar sticky top-0 z-40 border-b-2 border-line"
    >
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
              className="relative text-sm font-semibold text-ink-soft transition-colors after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-0 after:bg-ink after:transition-all after:duration-300 hover:text-ink hover:after:w-full"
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
            Cek pesanan
          </Link>
          <Link
            href="/#paket"
            className="btn btn-primary btn-sm whitespace-nowrap sm:px-4 sm:py-2.5"
          >
            <span className="sm:hidden">Beli</span>
            <span className="hidden sm:inline">Beli Robux</span>
          </Link>
        </div>
      </div>
    </motion.header>
  );
}
