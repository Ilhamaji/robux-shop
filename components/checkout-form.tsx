"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { robuxPackages, siteConfig } from "@/lib/config";
import {
  MAX_ROBUX,
  MIN_ROBUX,
  ROBUX_STEP,
  formatIdr,
  isValidRobuxAmount,
  normalizeRobuxAmount,
  priceIdr,
  pricePerRobux,
} from "@/lib/pricing";
import type { RobloxUser } from "@/lib/types";

type CheckState =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "ok"; user: RobloxUser }
  | { status: "error"; message: string; reason?: string };

interface CheckoutFormProps {
  initialAmount: number;
}

function StepHeader({
  number,
  title,
  hint,
}: {
  number: string;
  title: string;
  hint?: string;
}) {
  return (
    <div className="mb-5 flex items-baseline gap-3 border-b-2 border-line pb-3">
      <span className="font-mono text-xs font-bold tracking-[0.18em] text-ink-soft">
        {number}
      </span>
      <h2 className="text-lg font-bold tracking-tight">{title}</h2>
      {hint && (
        <span className="ml-auto hidden font-mono text-[10px] uppercase tracking-[0.12em] text-ink-soft sm:block">
          {hint}
        </span>
      )}
    </div>
  );
}

export function CheckoutForm({ initialAmount }: CheckoutFormProps) {
  const [username, setUsername] = useState("");
  const [amountInput, setAmountInput] = useState(String(initialAmount));
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [check, setCheck] = useState<CheckState>({ status: "idle" });
  const [attempt, setAttempt] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const sequence = useRef(0);

  const cleanUsername = username.trim().replace(/^@+/, "");
  const amount = Number(amountInput);
  const amountValid = isValidRobuxAmount(amount);
  const price = amountValid ? priceIdr(amount) : 0;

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
    amountValid &&
    check.status === "ok" &&
    agreed &&
    !submitting &&
    whatsapp.trim().length >= 9;

  const accountAge = useMemo(() => {
    if (check.status !== "ok" || !check.user.created) return null;
    const year = new Date(check.user.created).getFullYear();
    if (Number.isNaN(year)) return null;
    return year;
  }, [check]);

  function setAmount(value: number) {
    setAmountInput(String(normalizeRobuxAmount(value)));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    if (!canSubmit) {
      setFormError("Lengkapi dulu username, jumlah Robux, dan kontak kamu.");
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
          email: email.trim() || null,
          whatsapp,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setFormError(data.error ?? "Gagal membuat pesanan.");
        setSubmitting(false);
        return;
      }

      window.location.assign(data.redirectUrl as string);
    } catch {
      setFormError("Koneksi terputus. Coba lagi.");
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid items-start gap-6 lg:grid-cols-[1fr_380px] lg:gap-8"
      noValidate
    >
      <div className="space-y-4">
        <section className="panel p-5 sm:p-6">
          <StepHeader number="01" title="Akun Roblox" hint="Tanpa password" />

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
            {check.status === "checking" && (
              <p className="flex items-center gap-2 border-2 border-line bg-paper px-3 py-2 text-sm">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 animate-pulse bg-ink"
                />
                Mengecek ke sistem Roblox&hellip;
              </p>
            )}

            {check.status === "ok" && (
              <div className="flex items-center gap-3 border-2 border-line bg-acid px-3 py-2.5">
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
                    {accountAge ? ` · sejak ${accountAge}` : ""}
                    {check.user.hasVerifiedBadge ? " · verified" : ""}
                  </p>
                </div>
                <span className="stamp ml-auto hidden text-success sm:block">
                  OK
                </span>
              </div>
            )}

            {check.status === "error" && (
              <div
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
              </div>
            )}
          </div>
        </section>

        <section className="panel p-5 sm:p-6">
          <StepHeader number="02" title="Jumlah Robux" hint="Kelipatan 5" />

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {robuxPackages.map((pack) => {
              const active = amount === pack.amount;
              return (
                <button
                  key={pack.amount}
                  type="button"
                  onClick={() => setAmount(pack.amount)}
                  aria-pressed={active}
                  className={`border-2 border-line px-3 py-2 text-left transition-colors ${
                    active
                      ? "bg-ink text-paper"
                      : "bg-surface hover:bg-acid/50"
                  }`}
                >
                  <span className="block font-mono text-sm font-bold">
                    {new Intl.NumberFormat("id-ID").format(pack.amount)} R$
                  </span>
                  <span
                    className={`block text-[10px] ${
                      active ? "text-paper/70" : "text-ink-soft"
                    }`}
                  >
                    {formatIdr(priceIdr(pack.amount))}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-5">
            <label htmlFor="amount" className="field-label">
              Jumlah lain
            </label>
            <div className="flex items-stretch gap-2">
              <button
                type="button"
                onClick={() => setAmount((Number(amountInput) || MIN_ROBUX) - ROBUX_STEP)}
                className="btn btn-ghost w-12 px-0"
                aria-label="Kurangi jumlah Robux"
              >
                &minus;
              </button>
              <input
                id="amount"
                name="amount"
                type="number"
                inputMode="numeric"
                min={MIN_ROBUX}
                max={MAX_ROBUX}
                step={ROBUX_STEP}
                value={amountInput}
                onChange={(event) => setAmountInput(event.target.value)}
                aria-invalid={!amountValid}
                className="field text-center font-mono text-lg font-bold"
                required
              />
              <button
                type="button"
                onClick={() => setAmount((Number(amountInput) || MIN_ROBUX) + ROBUX_STEP)}
                className="btn btn-ghost w-12 px-0"
                aria-label="Tambah jumlah Robux"
              >
                +
              </button>
            </div>
            <div className="mt-2 flex items-baseline justify-between gap-3 text-xs">
              <span className={amountValid ? "text-ink-soft" : "text-danger"}>
                {amountValid
                  ? `${pricePerRobux(amount)} per Robux`
                  : `Minimal ${MIN_ROBUX} R$, kelipatan ${ROBUX_STEP}, maksimal ${MAX_ROBUX.toLocaleString("id-ID")} R$.`}
              </span>
              <span className="font-mono text-ink-soft">
                {formatIdr(price)}
              </span>
            </div>
          </div>
        </section>

        <section className="panel p-5 sm:p-6">
          <StepHeader number="03" title="Kontak" hint="Untuk invoice" />

          <div className="space-y-4">
            <div>
              <label htmlFor="whatsapp" className="field-label">
                Nomor WhatsApp
              </label>
              <input
                id="whatsapp"
                name="whatsapp"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={whatsapp}
                onChange={(event) => setWhatsapp(event.target.value)}
                placeholder="081234567890"
                className="field"
                required
              />
              <p className="mt-1.5 text-xs text-ink-soft">
                Dipakai admin untuk menghubungi kamu kalau ada kendala.
              </p>
            </div>

            <div>
              <label htmlFor="email" className="field-label">
                Email <span className="font-normal text-ink-soft">(opsional)</span>
              </label>
              <input
                id="email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="kamu@email.com"
                className="field"
              />
            </div>
          </div>

          <label className="mt-5 flex cursor-pointer items-start gap-3 text-sm leading-relaxed">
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

          {formError && (
            <p
              role="alert"
              className="mt-4 border-2 border-danger bg-danger/5 px-3 py-2 text-sm text-danger"
            >
              {formError}
            </p>
          )}

          <button
            type="submit"
            disabled={!canSubmit}
            className="btn btn-primary mt-5 w-full"
          >
            {submitting ? "Membuat pembayaran…" : `Bayar ${formatIdr(price)}`}
          </button>

          <p className="mt-3 text-center text-[11px] leading-relaxed text-ink-soft">
            Pembayaran aman lewat Midtrans. Setelah bayar, link grup WhatsApp
            langsung muncul di halaman pesanan.
          </p>
        </section>
      </div>

      <aside className="lg:sticky lg:top-24">
        <div className="ticket p-5">
          <div className="flex items-center justify-between border-b-2 border-line pb-3">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.18em]">
              Ringkasan
            </h2>
            <span className="chip bg-acid">Tanpa password</span>
          </div>

          <dl className="mt-4 space-y-2.5 font-mono text-[13px]">
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-ink-soft">Paket</dt>
              <dd className="font-bold">
                {amountValid
                  ? `${new Intl.NumberFormat("id-ID").format(amount)} R$`
                  : "—"}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-ink-soft">Akun</dt>
              <dd className="truncate font-bold">
                {cleanUsername ? `@${cleanUsername}` : "—"}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-ink-soft">Harga</dt>
              <dd className="font-bold">{formatIdr(price)}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-ink-soft">Biaya admin</dt>
              <dd className="font-bold">Termasuk</dd>
            </div>
            <div className="dashed-rule" />
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-ink-soft">Total</dt>
              <dd className="text-xl font-black">{formatIdr(price)}</dd>
            </div>
          </dl>

          <div className="mt-5 border-t-2 border-line pt-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-soft">
              Metode pembayaran
            </p>
            <p className="mt-1.5 text-sm font-semibold">
              QRIS, GoPay, ShopeePay, dan virtual account.
            </p>
          </div>

          <div className="mt-4 border-2 border-line bg-acid p-3">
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
        </div>

        <p className="mt-4 text-center text-[11px] leading-relaxed text-ink-soft">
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
      </aside>
    </form>
  );
}
