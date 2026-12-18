import Link from "next/link";
import { Gem } from "lucide-react";
import { siteConfig } from "@/lib/config";

export function Logo({ compact = false }: { compact?: boolean }) {
  const initial = siteConfig.name.slice(0, 1).toUpperCase();

  return (
    <Link
      href="/"
      className="group inline-flex items-center gap-2.5"
      aria-label={`${siteConfig.name} — beranda`}
    >
      <span
        aria-hidden="true"
        className="relative grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-b from-acid to-acid-deep text-base font-black leading-none text-paper shadow-[0_0_22px_-6px_rgba(198,242,78,0.9)] transition-transform duration-200 group-hover:-rotate-6"
      >
        {initial}
        <Gem
          className="absolute -right-1 -top-1 h-3 w-3 text-acid drop-shadow-[0_0_6px_rgba(198,242,78,0.9)]"
          aria-hidden="true"
        />
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-lg font-black uppercase tracking-tight">
          {siteConfig.name}
        </span>
        {!compact && (
          <span className="mt-1 hidden font-mono text-[10px] uppercase tracking-[0.16em] text-ink-soft sm:block">
            Robux via username
          </span>
        )}
      </span>
    </Link>
  );
}
