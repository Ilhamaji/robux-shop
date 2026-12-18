"use client";

import { motion, useReducedMotion } from "motion/react";

const messages = [
  { label: "Pembayaran diterima", detail: "Status terverifikasi otomatis" },
  { label: "Robux diproses", detail: "Dikirim ke username kamu" },
  { label: "Robux terkirim", detail: "Cek di akun Roblox" },
];

/** Strip tiga langkah tipis di bawah header: memberi gambaran alur. */
export function StepTicker() {
  const reduce = useReducedMotion();

  return (
    <div aria-hidden="true" className="border-b-2 border-line bg-surface">
      <div className="mx-auto flex w-full max-w-[1200px] flex-wrap items-center gap-x-6 gap-y-1.5 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.13em] text-ink-soft sm:px-6">
        <span className="hidden font-bold text-ink sm:inline">Alur singkat</span>
        <ol className="flex flex-wrap items-center gap-x-4 gap-y-1">
          {messages.map((item, index) => (
            <li key={item.label} className="flex items-center gap-1.5">
              <motion.span
                initial={reduce ? false : { scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.35, delay: 0.08 * index }}
              >
                <span
                  className={`block h-1.5 w-1.5 ${index === 0 ? "bg-ink" : "bg-ink/25"}`}
                />
              </motion.span>
              <span className={index === 0 ? "font-bold text-ink" : undefined}>
                {item.label}
              </span>
              <span className="hidden text-ink-soft/70 md:inline">
                · {item.detail}
              </span>
              {index < messages.length - 1 && (
                <span className="ml-2 text-ink-soft/40">→</span>
              )}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
