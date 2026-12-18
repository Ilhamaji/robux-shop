import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CheckoutForm } from "@/components/checkout-form";
import { normalizeRobuxAmount } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Checkout Robux",
  description:
    "Isi username Roblox, pilih jumlah Robux, lalu bayar lewat QRIS atau e-wallet.",
  alternates: { canonical: "/checkout" },
};

function CheckoutSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]" aria-hidden="true">
      <div className="space-y-4">
        {[0, 1, 2].map((item) => (
          <div key={item} className="panel h-56 animate-pulse bg-surface" />
        ))}
      </div>
      <div className="ticket h-72 animate-pulse bg-surface" />
    </div>
  );
}

async function AmountLoader({
  searchParams,
}: {
  searchParams: Promise<{ amount?: string | string[] }>;
}) {
  const params = await searchParams;
  const raw = Array.isArray(params.amount) ? params.amount[0] : params.amount;
  const parsed = Number(raw);
  const initialAmount =
    Number.isFinite(parsed) && parsed > 0 ? normalizeRobuxAmount(parsed) : 1000;

  return <CheckoutForm initialAmount={initialAmount} />;
}

export default function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ amount?: string | string[] }>;
}) {
  return (
    <div className="mx-auto w-full max-w-[1100px] px-4 py-10 sm:px-6 md:py-14">
      <nav aria-label="Breadcrumb" className="mb-4">
        <ol className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-soft">
          <li>
            <Link href="/" className="hover:text-ink">
              Beranda
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">Checkout</li>
        </ol>
      </nav>

      <h1 className="text-3xl font-black tracking-[-0.035em] sm:text-4xl">
        Checkout Robux
      </h1>
      <p className="mt-2 max-w-[58ch] text-sm leading-relaxed text-ink-soft sm:text-base">
        Tiga langkah saja. Username dicek otomatis ke Roblox sebelum kamu bayar,
        jadi nggak ada Robux yang nyasar.
      </p>

      <div className="mt-8">
        <Suspense fallback={<CheckoutSkeleton />}>
          <AmountLoader searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
