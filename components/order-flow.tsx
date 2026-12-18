"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { robuxPackages, siteConfig } from "@/lib/config";
import {
  MAX_QTY,
  formatIdr,
  isValidQuantity,
  isValidRobuxAmount,
  normalizeRobuxAmount,
  paymentFeeIdr,
  priceIdr,
  pricePerRobux,
  totalIdr,
} from "@/lib/pricing";
import { feeSummary, getPaymentOption, paymentOptions } from "@/lib/payment-options";
import { saveInvoice } from "@/lib/my-orders";
import type { RobloxUser } from "@/lib/types";

type CheckState =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "ok"; user: RobloxUser }
  | { status: "error"; message: string; reason?: string };

const formatNumber = (value: number) => new Intl.NumberFormat("id-ID").format(value);
const spring = { type: "spring" as const, stiffness: 380, damping: 30 };

function StepHeader({
  number,
  title,
  hint,
  done = false,
}: {
  number: string;
  title: string;
  hint: string;
  done?: boolean;
}) {
  return (
    <div className="mb-4 flex items-center gap-3 border-b-2 border-line pb-3">
      <span
        className={`grid h-7 w-7 shrink-0 place-items-center border-2 border-line font-mono text-[11px] font-bold transition-colors duration-300 ${
          done ? "bg-acid text-ink" : "bg-paper text-ink-soft"
        }`}
      >
        {done ? "✓" : number}
      </span>
      <h2 className="text-lg font-bold tracking-tight">{title}</h2>
      <span className="ml-auto hidden font-mono text-[10px] uppercase tracking-[0.12em] text-ink-soft sm:block">
        {hint}
      </span>
    </div>
  );
}

export function OrderFlow() {
  const searchParams = useSearchParams();
  const reduce = useReducedMotion();
  const amountParam = Number(searchParams.get("amount"));
  const initialAmount =
    Number.isFinite(amountParam) && amountParam > 0
      ? normalizeRobuxAmount(amountParam)
      : 1000;

  const [username, setUsername] = useState("");
  const [packageAmount, setPackageAmount] = useState(initialAmount);
  const [qtyInput, setQtyInput] = useState("1");
  const [methodId, setMethodId] = useState<string | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [check, setCheck] = useState<CheckState>({ status: "idle" });
  const [attempt, setAttempt] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const sequence = useRef(0);

  const cleanUsername = username.trim().replace(/^@+/, "");
  const quantity = Number(qtyInput);
  const quantityValid = isValidQuantity(quantity);
  const amount = quantityValid ? packageAmount * quantity : 0;
  const amountValid = quantityValid && isValidRobuxAmount(amount);
  const price = amountValid ? priceIdr(amount) : 0;
  const method = getPaymentOption(methodId);
  const fee = amountValid ? paymentFeeIdr(price, method) : 0;
  const total = amountValid ? totalIdr(price, method) : 0;

  useEffect(() => {
    if (cleanUsername.length < 3) return;

    const current = ++sequence.current;
    const timer = setTimeout(
      async () => {
        setCheck({ status: "checking" });
        try {
          const response = await fetch(
            `/api/roblox/check?username=${encodeURIComponent(cleanUsername)}`,
          );
          const data = await response.json();
          if (sequence.current !== current) return;

          if (data.ok) {
            setCheck({ status: "ok", user: data.user as RobloxUser });
          } else {
            setCheck({
              status: "error",
              message: data.message ?? "Username tidak bisa dicek.",
              reason: data.reason,
            });
          }
        } catch {
          if (sequence.current !== current) return;
          setCheck({
            status: "error",
            message: "Gagal menghubungi server. Coba lagi.",
            reason: "unavailable",
          });
        }
      },
      attempt > 0 ? 0 : 650,
    );

    return () => clearTimeout(timer);
  }, [cleanUsername, attempt]);

  const canSubmit =
    amountValid && Boolean(method) && check.status === "ok" && agreed && !submitting;

  const accountYear = useMemo(() => {
    if (check.status !== "ok" || !check.user.created) return null;
    const year = new Date(check.user.created).getFullYear();
    return Number.isNaN(year) ? null : year;
  }, [check]);

  const fadeUp = reduce
    ? {}
    : {
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] as const },
      };

  function selectPackage(value: number) {
    setPackageAmount(normalizeRobuxAmount(value));
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      document
        .getElementById("order")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function changeQuantity(delta: number) {
    const current = Number(qtyInput);
    const base = Number.isFinite(current) && current >= 1 ? current : 1;
    setQtyInput(String(Math.min(MAX_QTY, Math.max(1, Math.trunc(base) + delta))));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    if (!canSubmit) {
      setFormError(
        "Lengkapi username Roblox, jumlah beli, dan metode pembayaran dulu.",
      );
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          robuxAmount: amount,
          username: cleanUsername,
          paymentMethod: methodId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setFormError(data.error ?? "Gagal membuat pesanan.");
        setSubmitting(false);
        return;
      }

      if (data.invoiceId) saveInvoice(data.invoiceId as string);
      window.location.assign(data.redirectUrl as string);
    } catch {
      setFormError("Koneksi terputus. Coba lagi.");
      setSubmitting(false);
    }
  }

  return (
    <>
      <div id="paket" className="mt-7 scroll-mt-24">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="text-base font-bold">Daftar paket Robux</h2>
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-soft">
            Harga paket, belum termasuk biaya metode
          </p>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {robuxPackages.map((pack, index) => {
            const active = packageAmount === pack.amount;
            return (
              <motion.button
                key={pack.amount}
                type="button"
                onClick={() => selectPackage(pack.amount)}
                aria-pressed={active}
                initial={reduce ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.35,
                  delay: Math.min(index * 0.045, 0.3),
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={reduce ? undefined : { y: -3 }}
                whileTap={reduce ? undefined : { scale: 0.985 }}
                className={`card-select relative flex flex-col border-2 border-line p-4 text-left ${
                  active
                    ? "bg-ink text-paper shadow-[6px_6px_0_0_var(--color-acid)]"
                    : pack.highlight
                      ? "bg-acid shadow-[4px_4px_0_0_var(--color-line)] hover:bg-acid-deep"
                      : "bg-surface shadow-[4px_4px_0_0_rgba(20,23,26,0.12)] hover:bg-acid/40"
                }`}
              >
                {pack.highlight && !active && (
                  <span className="chip absolute -top-3 right-3 bg-ink text-paper">
                    Paling laris
                  </span>
                )}
                <span
                  className={`font-mono text-[10px] uppercase tracking-[0.18em] ${
                    active ? "text-paper/60" : "text-ink-soft"
                  }`}
                >
                  Paket
                </span>
                <span className="mt-1 font-mono text-2xl font-black tracking-tight sm:text-3xl">
                  {formatNumber(pack.amount)}
                </span>
                <span className="text-xs font-bold">Robux</span>
                <span className="mt-3 text-sm font-bold">
                  {formatIdr(priceIdr(pack.amount))}
                </span>
                <span
                  className={`text-[11px] ${
                    active ? "text-paper/60" : "text-ink-soft"
                  }`}
                >
                  {pricePerRobux(pack.amount)} / R$
                </span>
                <AnimatePresence initial={false}>
                  {active && quantityValid && quantity > 1 && (
                    <motion.span
                      key="qty-total"
                      initial={reduce ? false : { opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden font-mono text-[10px] uppercase tracking-[0.08em] text-acid md:mt-1"
                    >
                      × {quantity} = {formatIdr(price)}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="sm:w-72">
            <label htmlFor="quantity" className="field-label">
              Jumlah beli
            </label>
            <div className="flex items-stretch gap-2">
              <button
                type="button"
                onClick={() => changeQuantity(-1)}
                className="btn btn-ghost w-11 shrink-0 px-0 text-base"
                aria-label="Kurangi jumlah beli"
              >
                &minus;
              </button>
              <input
                id="quantity"
                name="quantity"
                type="number"
                inputMode="numeric"
                min={1}
                max={MAX_QTY}
                step={1}
                value={qtyInput}
                onChange={(event) => setQtyInput(event.target.value)}
                aria-invalid={!quantityValid}
                aria-describedby="quantity-help"
                className="field text-center font-mono text-lg font-bold"
                required
              />
              <button
                type="button"
                onClick={() => changeQuantity(1)}
                className="btn btn-ghost w-11 shrink-0 px-0 text-base"
                aria-label="Tambah jumlah beli"
              >
                +
              </button>
            </div>
          </div>

          <p id="quantity-help" className="text-xs leading-relaxed text-ink-soft">
            <span className={quantityValid ? "" : "font-semibold text-danger"}>
              Paket {formatNumber(packageAmount)} R$ dikali jumlah beli (1–{MAX_QTY}).
            </span>
            <span className="mt-1 block font-mono text-[11px] text-ink">
              {amountValid
                ? `${formatNumber(quantity)} × ${formatNumber(packageAmount)} R$ = ${formatNumber(amount)} R$ · ${formatIdr(price)}`
                : "—"}
            </span>
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-10 grid scroll-mt-24 items-start gap-4 lg:grid-cols-[1fr_360px] lg:gap-6"
        id="order"
        noValidate
      >
        <div className="space-y-4">
          <section className="panel p-5 sm:p-6">
            <StepHeader
              number="01"
              title="Cek username Roblox"
              hint="Tanpa password"
              done={check.status === "ok"}
            />

            <label htmlFor="username" className="field-label">
              Username Roblox
            </label>
            <input
              id="username"
              name="username"
              type="text"
              inputMode="text"
              autoComplete="off"
              spellCheck={false}
              value={username}
              onChange={(event) => {
                setUsername(event.target.value);
                setCheck({ status: "idle" });
                setAttempt(0);
              }}
              placeholder="builderman"
              aria-invalid={check.status === "error"}
              aria-describedby="username-help"
              className="field"
              required
            />
            <p id="username-help" className="mt-2 text-xs text-ink-soft">
              Pakai username, bukan display name. Boleh diawali @.
            </p>

            <div className="mt-3" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                {check.status === "checking" && (
                  <motion.p
                    key="checking"
                    {...fadeUp}
                    className="flex items-center gap-2 border-2 border-line bg-paper px-3 py-2 text-sm"
                  >
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 animate-pulse bg-ink"
                    />
                    Mengecek ke sistem Roblox&hellip;
                  </motion.p>
                )}

                {check.status === "ok" && (
                  <motion.div
                    key="ok"
                    {...fadeUp}
                    className="flex items-center gap-3 border-2 border-line bg-acid px-3 py-2.5"
                  >
                    {check.user.avatarUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={check.user.avatarUrl}
                        alt={`Avatar ${check.user.name}`}
                        width={40}
                        height={40}
                        className="h-10 w-10 border-2 border-line bg-surface"
                        referrerPolicy="no-referrer"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">
                        {check.user.displayName}
                        <span className="ml-1 font-mono text-xs font-normal text-ink-soft">
                          @{check.user.name}
                        </span>
                      </p>
                      <p className="font-mono text-[10px] uppercase tracking-[0.1em]">
                        Akun ditemukan
                        {accountYear ? ` · sejak ${accountYear}` : ""}
                        {check.user.hasVerifiedBadge ? " · verified" : ""}
                      </p>
                    </div>
                    <span className="stamp ml-auto hidden text-success sm:block">
                      OK
                    </span>
                  </motion.div>
                )}

                {check.status === "error" && (
                  <motion.div
                    key="error"
                    {...fadeUp}
                    className={`border-2 px-3 py-2.5 text-sm ${
                      check.reason === "unavailable"
                        ? "border-line bg-paper text-ink"
                        : "border-danger bg-danger/5 text-danger"
                    }`}
                  >
                    <p>{check.message}</p>
                    {check.reason === "unavailable" && (
                      <button
                        type="button"
                        onClick={() => {
                          setCheck({ status: "checking" });
                          setAttempt((value) => value + 1);
                        }}
                        className="btn btn-ghost btn-sm mt-2"
                      >
                        Coba cek lagi
                      </button>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </section>

          <section className="panel p-5 sm:p-6">
            <StepHeader
              number="02"
              title="Pembayaran"
              hint="Otomatis lewat Midtrans"
              done={Boolean(method)}
            />

            <fieldset>
              <legend className="field-label">Metode pembayaran</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {paymentOptions.map((option) => {
                  const active = option.id === methodId;
                  const optionFee = amountValid
                    ? paymentFeeIdr(price, option)
                    : 0;

                  return (
                    <label
                      key={option.id}
                      className={`card-select relative flex cursor-pointer items-start gap-2.5 border-2 border-line p-3 ${
                        active
                          ? "bg-acid shadow-[4px_4px_0_0_var(--color-line)]"
                          : "bg-paper hover:bg-acid/30"
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={option.id}
                        checked={active}
                        onChange={() => setMethodId(option.id)}
                        className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--color-ink)]"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-2">
                          <span className="text-sm font-bold">{option.label}</span>
                          <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-soft">
                            {feeSummary(option)}
                          </span>
                        </span>
                        <span className="mt-0.5 block text-[11px] leading-snug text-ink-soft">
                          {option.hint}
                        </span>
                        {optionFee > 0 && (
                          <span className="mt-1 block font-mono text-[11px] font-bold">
                            + {formatIdr(optionFee)}
                          </span>
                        )}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">
              Setelah menekan bayar, kamu diarahkan ke halaman Midtrans khusus
              metode yang dipilih. Biaya layanan sudah masuk ke total, jadi
              nominal di Midtrans sama dengan yang tertera di sini. Data
              pembayaran tidak disimpan di situs ini.
            </p>

            <label className="mt-4 flex cursor-pointer items-start gap-3 border-t-2 border-line pt-4 text-sm leading-relaxed">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(event) => setAgreed(event.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--color-ink)]"
                required
              />
              <span>
                Saya sudah cek username dan tipe akun Roblox saya. Robux dikirim
                ke username di atas dan tidak bisa dibatalkan setelah diproses.
              </span>
            </label>

            <AnimatePresence initial={false}>
              {formError && (
                <motion.p
                  key="form-error"
                  role="alert"
                  {...fadeUp}
                  className="mt-4 border-2 border-danger bg-danger/5 px-3 py-2 text-sm text-danger"
                >
                  {formError}
                </motion.p>
              )}
            </AnimatePresence>

            <motion.button
              type="submit"
              disabled={!canSubmit}
              whileHover={canSubmit && !reduce ? { y: -2 } : undefined}
              whileTap={canSubmit && !reduce ? { scale: 0.985 } : undefined}
              className="btn btn-primary mt-4 w-full"
            >
              {submitting ? "Membuat pembayaran…" : `Bayar ${formatIdr(total)}`}
            </motion.button>

            <p className="mt-3 text-center text-[11px] leading-relaxed text-ink-soft">
              Pembayaran aman lewat Midtrans. Link grup WhatsApp langsung muncul
              di halaman pesanan setelah pembayaran diterima.
            </p>
          </section>
        </div>

        <aside className="lg:sticky lg:top-24">
          <div className="ticket p-5">
            <div className="flex items-center justify-between gap-3 border-b-2 border-line pb-3">
              <h2 className="font-mono text-[11px] uppercase tracking-[0.18em]">
                Ringkasan
              </h2>
              <span className="chip bg-acid">Tanpa password</span>
            </div>

            <dl className="mt-4 space-y-2.5 font-mono text-[13px]">
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-ink-soft">Paket</dt>
                <dd className="font-bold">{formatNumber(packageAmount)} R$</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-ink-soft">Jumlah beli</dt>
                <dd className="font-bold">
                  {quantityValid ? `× ${formatNumber(quantity)}` : "—"}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-ink-soft">Total Robux</dt>
                <dd className="font-bold">
                  {amountValid ? `${formatNumber(amount)} R$` : "—"}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-ink-soft">Akun</dt>
                <dd className="truncate font-bold">
                  {cleanUsername ? `@${cleanUsername}` : "—"}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-ink-soft">
                  Harga ({quantityValid ? `${quantity}×` : "—"})
                </dt>
                <dd className="font-bold">{formatIdr(price)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-ink-soft">
                  Biaya {method ? method.label : "layanan"}
                </dt>
                <dd className="font-bold">
                  {method ? formatIdr(fee) : "Pilih metode"}
                </dd>
              </div>
              <div className="dashed-rule" />
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-ink-soft">Total</dt>
                <dd className="text-xl font-black">{formatIdr(total)}</dd>
              </div>
            </dl>

            <div className="mt-5 border-2 border-line bg-acid p-3">
              <p className="text-sm font-bold leading-snug">
                Robux dikirim ke username{" "}
                <span className="font-mono">
                  {cleanUsername ? `@${cleanUsername}` : "kamu"}
                </span>
                .
              </p>
              <p className="mt-1 text-xs leading-relaxed">
                Pastikan username benar. Salah username berarti Robux nyasar.
              </p>
            </div>

            <p className="mt-4 text-[11px] leading-relaxed text-ink-soft">
              Butuh bantuan sebelum bayar?{" "}
              <a
                href={siteConfig.whatsappGroupUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline font-semibold"
              >
                Masuk grup WhatsApp
              </a>
            </p>
          </div>
        </aside>
      </form>
    </>
  );
}
