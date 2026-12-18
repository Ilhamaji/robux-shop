"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { formatIdr, formatRobux } from "@/lib/pricing";
import { paymentOptionLabel } from "@/lib/payment-options";
import { statusMeta } from "@/lib/status";
import type { Order, OrderStatus } from "@/lib/types";

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Jakarta",
});

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date);
}

function badgeClass(status: OrderStatus) {
  const tone = statusMeta[status].tone;
  if (tone === "ok") return "bg-acid text-ink";
  if (tone === "fail") return "bg-danger text-paper";
  if (tone === "progress") return "bg-ink text-paper";
  return "bg-paper text-ink";
}

type Filter = "all" | "pending" | "paid" | "delivered";

export function AdminOrders({ orders }: { orders: Order[] }) {
  const router = useRouter();
  const [isRefreshing, startTransition] = useTransition();
  const [filter, setFilter] = useState<Filter>("all");
  const [busyInvoice, setBusyInvoice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const stats = useMemo(() => {
    const pendingCount = orders.filter((order) => order.status === "pending").length;
    const paidCount = orders.filter(
      (order) => order.status === "paid" || order.status === "processing",
    ).length;
    const deliveredCount = orders.filter(
      (order) => order.status === "delivered",
    ).length;
    const revenue = orders
      .filter(
        (order) =>
          order.status === "paid" ||
          order.status === "processing" ||
          order.status === "delivered",
      )
      .reduce((total, order) => total + order.price_idr + (order.fee_idr ?? 0), 0);

    return { pendingCount, paidCount, deliveredCount, revenue };
  }, [orders]);

  const filtered = useMemo(() => {
    if (filter === "all") return orders;
    if (filter === "paid") {
      return orders.filter(
        (order) => order.status === "paid" || order.status === "processing",
      );
    }
    return orders.filter((order) => order.status === filter);
  }, [filter, orders]);

  async function updateStatus(invoice: string, status: OrderStatus) {
    setBusyInvoice(invoice);
    setError(null);

    try {
      const response = await fetch(`/api/admin/orders/${invoice}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        setError(data.error ?? "Gagal mengubah status.");
        return;
      }

      startTransition(() => router.refresh());
    } catch {
      setError("Koneksi terputus.");
    } finally {
      setBusyInvoice(null);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/session", { method: "DELETE" });
    router.refresh();
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Menunggu bayar", String(stats.pendingCount)],
          ["Perlu dikirim", String(stats.paidCount)],
          ["Terkirim", String(stats.deliveredCount)],
          ["Total masuk", formatIdr(stats.revenue)],
        ].map(([label, value]) => (
          <div key={label} className="panel p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-soft">
              {label}
            </p>
            <p className="mt-1 font-mono text-xl font-black">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2 border-y-2 border-line py-3">
        {(
          [
            ["all", "Semua"],
            ["pending", "Menunggu bayar"],
            ["paid", "Perlu dikirim"],
            ["delivered", "Terkirim"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setFilter(value)}
            aria-pressed={filter === value}
            className={`btn btn-sm ${
              filter === value ? "btn-primary" : "btn-ghost"
            }`}
          >
            {label}
          </button>
        ))}

        <div className="ml-auto flex gap-2">
          <button
            type="button"
            onClick={() => startTransition(() => router.refresh())}
            disabled={isRefreshing}
            className="btn btn-ghost btn-sm"
          >
            {isRefreshing ? "Memuat…" : "Refresh"}
          </button>
          <button type="button" onClick={handleLogout} className="btn btn-ghost btn-sm">
            Keluar
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-4 border-2 border-danger bg-danger/5 px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}

      <div className="mt-4 space-y-3 md:hidden">
        {filtered.length === 0 && (
          <p className="panel p-5 text-sm text-ink-soft">Belum ada pesanan.</p>
        )}
        {filtered.map((order) => (
          <article key={order.id} className="panel p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-sm font-bold">{order.invoice_id}</p>
                <p className="font-mono text-[11px] text-ink-soft">
                  {formatDate(order.created_at)}
                </p>
              </div>
              <span className={`chip ${badgeClass(order.status)}`}>
                {statusMeta[order.status].label}
              </span>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-2 font-mono text-[12px]">
              <div>
                <dt className="text-ink-soft">Akun</dt>
                <dd className="font-bold">@{order.roblox_username}</dd>
              </div>
              <div>
                <dt className="text-ink-soft">Paket</dt>
                <dd className="font-bold">{formatRobux(order.robux_amount)}</dd>
              </div>
              <div>
                <dt className="text-ink-soft">Total</dt>
                <dd className="font-bold">
                  {formatIdr(order.price_idr + (order.fee_idr ?? 0))}
                </dd>
                {paymentOptionLabel(order.payment_method) && (
                  <dd className="text-[11px] text-ink-soft">
                    {paymentOptionLabel(order.payment_method)}
                  </dd>
                )}
              </div>
              {order.contact_whatsapp && (
                <div>
                  <dt className="text-ink-soft">WA</dt>
                  <dd className="font-bold">{order.contact_whatsapp}</dd>
                </div>
              )}
            </dl>
            <div className="mt-3 flex flex-wrap gap-2">
              {order.status === "pending" && (
                <button
                  type="button"
                  onClick={() => updateStatus(order.invoice_id, "paid")}
                  disabled={busyInvoice === order.invoice_id}
                  className="btn btn-primary btn-sm"
                >
                  Tandai lunas
                </button>
              )}
              {(order.status === "paid" || order.status === "processing") && (
                <button
                  type="button"
                  onClick={() => updateStatus(order.invoice_id, "delivered")}
                  disabled={busyInvoice === order.invoice_id}
                  className="btn btn-primary btn-sm"
                >
                  Tandai terkirim
                </button>
              )}
              {order.status !== "delivered" && order.status !== "cancelled" && (
                <button
                  type="button"
                  onClick={() => updateStatus(order.invoice_id, "cancelled")}
                  disabled={busyInvoice === order.invoice_id}
                  className="btn btn-ghost btn-sm"
                >
                  Batalkan
                </button>
              )}
            </div>
          </article>
        ))}
      </div>

      <div className="mt-4 hidden overflow-x-auto md:block">
        <table className="w-full overflow-hidden rounded-2xl border border-line/70 bg-surface text-left text-sm">
          <thead className="border-b border-line/70 bg-paper/60 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-soft">
            <tr>
              <th className="px-3 py-2.5">Invoice</th>
              <th className="px-3 py-2.5">Akun</th>
              <th className="px-3 py-2.5">Paket</th>
              <th className="px-3 py-2.5">Total</th>
              <th className="px-3 py-2.5">Status</th>
              <th className="px-3 py-2.5">Dibuat</th>
              <th className="px-3 py-2.5">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/70">
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-6 text-center text-ink-soft">
                  Belum ada pesanan.
                </td>
              </tr>
            )}
            {filtered.map((order) => (
              <tr key={order.id} className="align-top">
                <td className="px-3 py-3 font-mono text-[12px] font-bold">
                  {order.invoice_id}
                </td>
                <td className="px-3 py-3">
                  <span className="font-mono text-[12px] font-bold">
                    @{order.roblox_username}
                  </span>
                  {order.contact_whatsapp && (
                    <span className="block font-mono text-[11px] text-ink-soft">
                      {order.contact_whatsapp}
                    </span>
                  )}
                </td>
                <td className="px-3 py-3 font-mono text-[12px]">
                  {formatRobux(order.robux_amount)}
                </td>
                <td className="px-3 py-3 font-mono text-[12px] font-bold">
                  {formatIdr(order.price_idr + (order.fee_idr ?? 0))}
                  {paymentOptionLabel(order.payment_method) && (
                    <span className="block text-[11px] font-normal text-ink-soft">
                      {paymentOptionLabel(order.payment_method)}
                    </span>
                  )}
                </td>
                <td className="px-3 py-3">
                  <span className={`chip ${badgeClass(order.status)}`}>
                    {statusMeta[order.status].label}
                  </span>
                </td>
                <td className="px-3 py-3 font-mono text-[11px] text-ink-soft">
                  {formatDate(order.created_at)}
                </td>
                <td className="px-3 py-3">
                  <div className="flex flex-wrap gap-1.5">
                    {order.status === "pending" && (
                      <button
                        type="button"
                        onClick={() => updateStatus(order.invoice_id, "paid")}
                        disabled={busyInvoice === order.invoice_id}
                        className="btn btn-primary btn-sm"
                      >
                        Lunas
                      </button>
                    )}
                    {(order.status === "paid" || order.status === "processing") && (
                      <button
                        type="button"
                        onClick={() => updateStatus(order.invoice_id, "delivered")}
                        disabled={busyInvoice === order.invoice_id}
                        className="btn btn-primary btn-sm"
                      >
                        Terkirim
                      </button>
                    )}
                    {order.status !== "delivered" && order.status !== "cancelled" && (
                      <button
                        type="button"
                        onClick={() => updateStatus(order.invoice_id, "cancelled")}
                        disabled={busyInvoice === order.invoice_id}
                        className="btn btn-ghost btn-sm"
                      >
                        Batal
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
