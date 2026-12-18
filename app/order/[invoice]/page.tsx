import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { Suspense } from "react";
import { OrderReceipt } from "@/components/order-receipt";
import { siteConfig } from "@/lib/config";
import { isValidInvoiceId } from "@/lib/invoice";
import { isMidtransConfigured } from "@/lib/midtrans";
import { getOrderByInvoice, toPublicOrder } from "@/lib/store";

export const metadata: Metadata = {
  title: "Status Pesanan",
  description: "Status pembayaran dan pengiriman Robux untuk invoice kamu.",
  robots: { index: false, follow: false },
};

function PanelSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]" aria-hidden="true">
      <div className="h-[520px] animate-pulse rounded-[var(--radius-card)] border border-line/70 bg-surface/60" />
      <div className="panel h-56 animate-pulse" />
    </div>
  );
}

function InvoiceNotFound({ invoice }: { invoice: string }) {
  return (
    <div className="panel mx-auto max-w-xl p-6 sm:p-8">
      <span className="chip border-danger/50 bg-danger/10 text-danger">
        Tidak ditemukan
      </span>
      <h1 className="mt-4 text-2xl font-black tracking-tight">
        Pesanan tidak ada.
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">
        Invoice{" "}
        <span className="font-mono font-bold text-ink">{invoice}</span> tidak
        ditemukan. Cek lagi huruf dan angkanya, atau cari lewat halaman cek
        pesanan.
      </p>
      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <Link href="/order" className="btn btn-primary">
          Cek invoice lain
        </Link>
        <a
          href={siteConfig.whatsappGroupUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-ghost"
        >
          Tanya admin
        </a>
      </div>
    </div>
  );
}

async function OrderDetail({
  params,
}: {
  params: Promise<{ invoice: string }>;
}) {
  const { invoice } = await params;
  // Status pesanan harus diambil saat request, bukan di-prerender.
  await connection();

  if (!isValidInvoiceId(invoice)) {
    return <InvoiceNotFound invoice={invoice} />;
  }

  let order;
  try {
    order = await getOrderByInvoice(invoice);
  } catch (error) {
    console.error("[order] gagal membaca pesanan", error);
    return (
      <div className="panel mx-auto max-w-xl p-6">
        <h1 className="text-xl font-black">Database sedang tidak bisa diakses.</h1>
        <p className="mt-2 text-sm text-ink-soft">
          Coba refresh beberapa saat lagi. Kalau tetap gagal, hubungi admin
          lewat grup WhatsApp.
        </p>
      </div>
    );
  }

  if (!order) {
    return <InvoiceNotFound invoice={invoice} />;
  }

  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-4">
        <ol className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-soft">
          <li>
            <Link href="/" className="hover:text-ink">
              Beranda
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/order" className="hover:text-ink">
              Cek pesanan
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">{invoice}</li>
        </ol>
      </nav>

      <h1 className="text-3xl font-black tracking-[-0.035em] sm:text-4xl">
        Status pesanan
      </h1>
      <p className="mt-2 max-w-[56ch] text-sm leading-relaxed text-ink-soft sm:text-base">
        Halaman ini update otomatis. Simpan link-nya supaya bisa cek kapan saja.
      </p>

      <div className="mt-8">
        <OrderReceipt
          initialOrder={toPublicOrder(order)}
          mockMode={!isMidtransConfigured}
          whatsappGroupUrl={siteConfig.whatsappGroupUrl}
        />
      </div>
    </>
  );
}

export default function OrderStatusPage({
  params,
}: {
  params: Promise<{ invoice: string }>;
}) {
  return (
    <div className="mx-auto w-full max-w-[1000px] px-4 py-10 sm:px-6 md:py-14">
      <Suspense fallback={<PanelSkeleton />}>
        <OrderDetail params={params} />
      </Suspense>
    </div>
  );
}
