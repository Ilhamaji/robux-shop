import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Checkout Robux",
  robots: { index: false, follow: true },
};

/**
 * Checkout sekarang menyatu di beranda (daftar paket lalu form).
 * Route lama tetap hidup supaya link/iklan yang sudah beredar tidak 404.
 */
async function RedirectToOrder({
  searchParams,
}: {
  searchParams: Promise<{ amount?: string | string[] }>;
}) {
  const params = await searchParams;
  const raw = Array.isArray(params.amount) ? params.amount[0] : params.amount;
  const amount = Number(raw);
  const query =
    Number.isFinite(amount) && amount > 0 ? `?amount=${Math.round(amount)}` : "";

  redirect(`/${query}#order`);
  return null;
}

export default function CheckoutRedirectPage({
  searchParams,
}: {
  searchParams: Promise<{ amount?: string | string[] }>;
}) {
  return (
    <div className="mx-auto w-full max-w-[720px] px-4 py-16 sm:px-6">
      <div className="panel p-5 sm:p-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-soft">
          Checkout
        </p>
        <h1 className="mt-2 text-2xl font-black tracking-tight">
          Mengalihkan ke halaman order…
        </h1>
        <p className="mt-2 text-sm text-ink-soft">
          Kalau tidak berpindah otomatis,{" "}
          <Link href="/#order" className="link-underline font-semibold">
            buka halaman order
          </Link>
          .
        </p>
      </div>

      <Suspense fallback={null}>
        <RedirectToOrder searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
