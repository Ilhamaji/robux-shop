import Link from "next/link";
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
        className="grid h-9 w-9 place-items-center border-2 border-line bg-acid text-base font-black leading-none text-ink transition-transform duration-150 group-hover:-rotate-6"
      >
        {initial}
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
