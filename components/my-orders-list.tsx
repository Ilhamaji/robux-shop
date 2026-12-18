"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { readSavedInvoices, removeInvoice } from "@/lib/my-orders";
import { formatIdr, formatRobux } from "@/lib/pricing";
import { statusMeta } from "@/lib/status";
import type { OrderStatus } from "@/lib/types";

type SavedOrder = {
  invoiceId: string;
  status: OrderStatus | "unknown";
  robuxAmount: number;
  totalIdr: number;
};

async function fetchSavedOrder(invoiceId: string): Promise<SavedOrder> {
  try {
    const response = await fetch(`/api/orders/${invoiceId}/status`, {
      cache: "no-store",
    });
    // 404 = invoice sudah tidak ada; tetap tampil supaya bisa dihapus.
    if (response.status === 404) {
      return { invoiceId, status: "unknown", robuxAmount: 0, totalIdr: 0 };
    }
    if (!response.ok) throw new Error(`status ${response.status}`);
    const data = await response.json();
    return {
      invoiceId,
      status: data.status as OrderStatus,
      robuxAmount: Number(data.robuxAmount) || 0,
      totalIdr: Number(data.totalIdr) || Number(data.priceIdr) || 0,
    };
  } catch {
    throw new Error("gagal memuat");
  }
}

export function MyOrdersList() {
  const [orders, setOrders] = useState<SavedOrder[] | null>(null);
  const loadSequence = useRef(0);

  useEffect(() => {
    const invoices = readSavedInvoices();
    if (invoices.length === 0) {
      // Sinkronisasi awal dengan localStorage; render pertama sengaja belum
      // tahu isinya, jadi setState dipindah ke microtask.
      queueMicrotask(() => setOrders([]));
      return;
    }

    const sequence = ++loadSequence.current;

    Promise.all(invoices.map(fetchSavedOrder))
      .then((results) => {
        if (loadSequence.current === sequence) setOrders(results);
      })
      .catch(() => {
        // Server tidak bisa dihubungi: tampilkan daftar tanpa status.
        if (loadSequence.current === sequence) {
          setOrders(
            invoices.map((invoiceId) => ({
              invoiceId,
              status: "unknown",
              robuxAmount: 0,
              totalIdr: 0,
            })),
          );
        }
      });

    return () => {
      loadSequence.current += 1;
    };
  }, []);

  function handleRemove(invoiceId: string) {
    removeInvoice(invoiceId);
    setOrders((current) =>
      (current ?? []).filter((item) => item.invoiceId !== invoiceId),
    );
  }

  if (orders === null) {
    return (
      <div className="panel mt-8 p-5 sm:p-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-soft">
          Memuat pesanan…
        </p>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="panel mt-8 p-5 sm:p-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-soft">
          Pesananmu
        </p>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          Belum ada pesanan di perangkat ini. Invoice dari order yang kamu buat
          akan tersimpan otomatis di sini.
        </p>
      </div>
    );
  }

  return (
    <div className="panel mt-8 overflow-hidden">
      <div className="flex items-baseline justify-between gap-3 border-b border-line/70 px-5 py-3.5 sm:px-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-soft">
          Pesananmu
        </p>
        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-soft">
          {orders.length} invoice
        </p>
      </div>

      <ul className="divide-y divide-line/70">
        {orders.map((order) => {
          const meta =
            order.status === "unknown" ? null : statusMeta[order.status];
          return (
            <li
              key={order.invoiceId}
              className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6"
            >
              <div className="min-w-0">
                <p className="font-mono text-sm font-bold">{order.invoiceId}</p>
                <p className="mt-0.5 font-mono text-[11px] text-ink-soft">
                  {order.robuxAmount > 0
                    ? `${formatRobux(order.robuxAmount)} · ${formatIdr(order.totalIdr)}`
                    : "Invoice tidak ditemukan di server"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`chip ${
                    meta === null
                      ? "text-ink-soft"
                      : meta.tone === "ok"
                        ? "border-acid/50 bg-acid/12 text-acid"
                        : meta.tone === "fail"
                          ? "border-danger/50 bg-danger/10 text-danger"
                          : "text-ink"
                  }`}
                >
                  {meta ? meta.label : "Tidak ditemukan"}
                </span>
                <Link
                  href={`/order/${order.invoiceId}`}
                  className="btn btn-primary btn-sm"
                >
                  Cek pesanan
                </Link>
                <button
                  type="button"
                  onClick={() => handleRemove(order.invoiceId)}
                  className="btn btn-ghost btn-sm"
                  aria-label={`Hapus ${order.invoiceId} dari daftar`}
                >
                  Hapus
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
