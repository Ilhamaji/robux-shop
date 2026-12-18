"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  BadgeCheck,
  Check,
  CircleAlert,
  Copy,
  LoaderCircle,
  MessageCircle,
  PartyPopper,
  ReceiptText,
  RefreshCw,
  Search,
} from "lucide-react";
import { saveInvoice } from "@/lib/my-orders";
import { formatIdr, formatRobux } from "@/lib/pricing";
import { hasPaid, isFinalStatus, statusMeta } from "@/lib/status";
import type { PublicOrder, RobloxUser } from "@/lib/types";
import { cn } from "@/lib/utils";

interface OrderReceiptProps {
  initialOrder: PublicOrder;
  mockMode: boolean;
  whatsappGroupUrl: string;
}

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Jakarta",
});

function formatDate(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return dateFormatter.format(date);
}

type CheckResult =
  | { state: "loading" }
  | { state: "ok"; user: RobloxUser }
  | { state: "error"; message: string };

export function OrderReceipt({
  initialOrder,
  mockMode,
  whatsappGroupUrl,
}: OrderReceiptProps) {
  const [order, setOrder] = useState(initialOrder);
  const [refreshing, setRefreshing] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [checking, setChecking] = useState(false);
  const [checkResult, setCheckResult] = useState<CheckResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    saveInvoice(initialOrder.invoiceId);
  }, [initialOrder.invoiceId]);

  const refresh = useCallback(async () => {
    try {
      const response = await fetch(
        `/api/orders/${order.invoiceId}/status?t=${Date.now()}`,
        { cache: "no-store" },
      );
      if (!response.ok) return;
      const data = (await response.json()) as PublicOrder;
      setOrder(data);
    } catch {
      // Biarkan status lama tampil; polling akan mencoba lagi.
    }
  }, [order.invoiceId]);

  useEffect(() => {
    if (isFinalStatus(order.status)) return;

    const interval = setInterval(() => {
      void refresh();
    }, 8000);

    return () => clearInterval(interval);
  }, [order.status, refresh]);

  const meta = statusMeta[order.status];
  const paid = hasPaid(order.status);

  async function handleRefresh() {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }

  async function handleSimulate() {
    setSimulating(true);
    setError(null);
    try {
      const response = await fetch("/api/dev/simulate-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invoiceId: order.invoiceId }),
      });
      if (!response.ok) {
        setError("Simulator pembayaran tidak tersedia.");
        return;
      }
      await refresh();
    } finally {
      setSimulating(false);
    }
  }

  async function handleCheckUsername() {
    setChecking(true);
    setCheckResult({ state: "loading" });
    try {
      const response = await fetch(
        `/api/roblox/check?username=${encodeURIComponent(order.robloxUsername)}`,
      );
      const data = await response.json();
      if (data.ok) {
        setCheckResult({ state: "ok", user: data.user as RobloxUser });
      } else {
        setCheckResult({
          state: "error",
          message: data.message ?? "Username tidak bisa dicek.",
        });
      }
    } catch {
      setCheckResult({ state: "error", message: "Gagal menghubungi server." });
    } finally {
      setChecking(false);
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(order.invoiceId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Browser tidak mengizinkan salin otomatis.");
    }
  }

  const toneClass =
    meta.tone === "ok"
      ? "border-success/50 bg-success/10 text-success"
      : meta.tone === "fail"
        ? "border-danger/50 bg-danger/10 text-danger"
        : "border-acid/50 bg-acid/10 text-acid";

  const statusBanner =
    meta.tone === "ok"
      ? "border-acid/50 bg-acid/10"
      : meta.tone === "fail"
        ? "border-danger/50 bg-danger/10"
        : "border-line/70 bg-paper/50";

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px] lg:gap-8">
      <div className="panel p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line/70 pb-4">
          <div>
            <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-soft">
              <ReceiptText className="h-3.5 w-3.5" aria-hidden="true" />
              Invoice
            </p>
            <p className="mt-1 font-mono text-lg font-bold tracking-tight">
              {order.invoiceId}
            </p>
          </div>
          <span className={cn("chip", toneClass)}>
            <span
              aria-hidden="true"
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                meta.tone === "ok"
                  ? "bg-success"
                  : meta.tone === "fail"
                    ? "bg-danger"
                    : "bg-acid",
              )}
            />
            {meta.label}
          </span>
        </div>

        <div className={cn("mt-5 rounded-2xl border p-4", statusBanner)}>
          <p className="text-lg font-black tracking-tight">{meta.label}</p>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">
            {meta.description}
          </p>

          {!mockMode && order.status === "pending" && order.paymentUrl && (
            <a
              href={order.paymentUrl}
              className="btn btn-primary mt-4 w-full sm:w-auto"
            >
              Lanjutkan pembayaran
            </a>
          )}

          {mockMode && order.status === "pending" && (
            <button
              type="button"
              onClick={handleSimulate}
              disabled={simulating}
              className="btn btn-ghost mt-3 w-full sm:ml-2 sm:w-auto"
            >
              {simulating ? "Memproses…" : "Simulasikan pembayaran"}
            </button>
          )}

          {mockMode && (
            <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-soft">
              Mode demo: Midtrans belum dikonfigurasi
            </p>
          )}
        </div>

        <ol className="mt-6 space-y-0">
          {[
            {
              label: "Pesanan dibuat",
              at: order.createdAt,
              done: true,
            },
            {
              label: "Pembayaran diterima",
              at: order.paidAt,
              done: paid,
            },
            {
              label: "Robux dikirim",
              at: order.deliveredAt,
              done: order.status === "delivered",
            },
          ].map((step, index, list) => (
            <li key={step.label} className="flex gap-4">
              <div className="flex flex-col items-center">
                <span
                  aria-hidden="true"
                  className={cn(
                    "grid h-8 w-8 shrink-0 place-items-center rounded-full border font-mono text-[11px] font-bold transition-colors",
                    step.done
                      ? "border-acid bg-acid text-paper shadow-[0_0_16px_-4px_rgba(198,242,78,0.9)]"
                      : "border-line/70 bg-paper/60 text-ink-soft",
                  )}
                >
                  {step.done ? <Check className="h-4 w-4" /> : index + 1}
                </span>
                {index < list.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "my-1 w-0.5 flex-1 rounded-full",
                      list[index + 1]?.done ? "bg-acid/70" : "bg-line/60",
                    )}
                    style={{ minHeight: 28 }}
                  />
                )}
              </div>
              <div className="pb-5">
                <p
                  className={cn(
                    "text-sm font-bold",
                    step.done ? "text-ink" : "text-ink-soft",
                  )}
                >
                  {step.label}
                </p>
                <p className="font-mono text-[11px] text-ink-soft">
                  {step.done ? formatDate(step.at) : "Menunggu"}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <dl className="mt-2 space-y-2.5 border-t border-line/70 pt-4 font-mono text-[13px]">
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-ink-soft">Akun Roblox</dt>
            <dd className="text-right font-bold">
              @{order.robloxUsername}
              {order.robloxDisplayName && (
                <span className="block text-[11px] font-normal text-ink-soft">
                  {order.robloxDisplayName}
                </span>
              )}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-ink-soft">Paket</dt>
            <dd className="font-bold">{formatRobux(order.robuxAmount)}</dd>
          </div>
          {order.contactWhatsapp && (
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-ink-soft">WhatsApp</dt>
              <dd className="font-bold">+{order.contactWhatsapp}</dd>
            </div>
          )}
          {order.paymentMethodLabel && (
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-ink-soft">Metode</dt>
              <dd className="font-bold">{order.paymentMethodLabel}</dd>
            </div>
          )}
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-ink-soft">Harga paket</dt>
            <dd className="font-bold">{formatIdr(order.priceIdr)}</dd>
          </div>
          {order.feeIdr > 0 && (
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-ink-soft">Biaya layanan</dt>
              <dd className="font-bold">{formatIdr(order.feeIdr)}</dd>
            </div>
          )}
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-ink-soft">Dibuat</dt>
            <dd className="text-right">{formatDate(order.createdAt)}</dd>
          </div>
        </dl>

        <div className="mt-4 flex items-baseline justify-between gap-4 rounded-xl border border-acid/40 bg-acid/10 px-4 py-3">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-soft">
            Total
          </span>
          <span className="font-mono text-2xl font-black text-acid">
            {formatIdr(order.totalIdr)}
          </span>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="btn btn-ghost btn-sm"
          >
            <RefreshCw
              className={cn("h-3.5 w-3.5", refreshing && "animate-spin")}
              aria-hidden="true"
            />
            {refreshing ? "Memuat…" : "Refresh status"}
          </button>
          <button
            type="button"
            onClick={handleCheckUsername}
            disabled={checking}
            className="btn btn-ghost btn-sm"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            {checking ? "Mengecek…" : "Cek ulang username"}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="btn btn-ghost btn-sm"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-acid" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {copied ? "Tersalin" : "Salin invoice"}
          </button>
        </div>

        {checkResult && (
          <div
            aria-live="polite"
            className={cn(
              "mt-4 rounded-xl border px-3.5 py-3 text-sm",
              checkResult.state === "ok"
                ? "border-acid/50 bg-acid/10"
                : checkResult.state === "error"
                  ? "border-danger/50 bg-danger/10 text-danger"
                  : "border-line/70 bg-paper/50 text-ink-soft",
            )}
          >
            {checkResult.state === "loading" && (
              <span className="flex items-center gap-2">
                <LoaderCircle
                  className="h-4 w-4 animate-spin text-acid"
                  aria-hidden="true"
                />
                Mengecek ulang ke sistem Roblox…
              </span>
            )}
            {checkResult.state === "ok" && (
              <>
                <span className="flex items-center gap-2 font-bold">
                  <BadgeCheck className="h-4 w-4 text-acid" aria-hidden="true" />
                  Username sesuai: @{checkResult.user.name}
                </span>
                <span className="mt-1 block font-mono text-[11px] text-ink-soft">
                  Display name {checkResult.user.displayName} · User ID{" "}
                  {checkResult.user.id}
                </span>
              </>
            )}
            {checkResult.state === "error" && (
              <span className="flex items-start gap-2">
                <CircleAlert
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                {checkResult.message}
              </span>
            )}
          </div>
        )}

        {error && (
          <p
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-danger/60 bg-danger/10 px-3 py-2.5 text-sm text-danger"
          >
            <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {error}
          </p>
        )}
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24">
        {paid ? (
          <div className="aurora noise relative overflow-hidden rounded-[var(--radius-card)] border border-acid/50 bg-surface p-5 shadow-[0_24px_60px_-30px_rgba(198,242,78,0.7)]">
            <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-acid">
              <PartyPopper className="h-3.5 w-3.5" aria-hidden="true" />
              Grup WhatsApp
            </p>
            <h2 className="mt-2 text-xl font-black tracking-tight">
              Pembayaran diterima. Gabung grup.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              Info pengiriman, komplain, dan bantuan order semuanya lewat grup.
              Sertakan invoice saat chat.
            </p>
            <a
              href={whatsappGroupUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary mt-4 w-full"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Gabung grup WhatsApp
            </a>
          </div>
        ) : (
          <div className="panel p-5">
            <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-soft">
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              Setelah bayar
            </p>
            <h2 className="mt-2 text-lg font-bold tracking-tight">
              Link grup WhatsApp muncul di sini.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              Simpan halaman ini. Status Robux juga bisa dicek ulang kapan saja
              lewat invoice kamu.
            </p>
          </div>
        )}

        <div className="panel p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-soft">
            Butuh bantuan?
          </p>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            Kirim invoice dan username Roblox kamu ke admin lewat grup. Jangan
            kirim password atau kode verifikasi ke siapa pun.
          </p>
          <Link href="/#order" className="btn btn-ghost btn-sm mt-4 w-full">
            Order lagi
          </Link>
        </div>
      </aside>
    </div>
  );
}
