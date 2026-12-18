"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * 21st.dev "spotlight card": border glow yang mengikuti kursor.
 * `children` tetap dirender di server; interaksi hanya di client.
 */
export function SpotlightCard({
  children,
  className,
  active = false,
}: {
  children: ReactNode;
  className?: string;
  active?: boolean;
}) {
  return (
    <div
      className={cn("spotlight-border", className)}
      data-active={active ? "true" : "false"}
      onMouseMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        event.currentTarget.style.setProperty(
          "--mx",
          `${event.clientX - rect.left}px`,
        );
        event.currentTarget.style.setProperty(
          "--my",
          `${event.clientY - rect.top}px`,
        );
      }}
    >
      {children}
    </div>
  );
}

/** 21st.dev "glare card": kilau halus mengikuti kursor. */
export function GlareCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn("glare", className)}
      onMouseMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        event.currentTarget.style.setProperty(
          "--mx",
          `${event.clientX - rect.left}px`,
        );
        event.currentTarget.style.setProperty(
          "--my",
          `${event.clientY - rect.top}px`,
        );
      }}
    >
      {children}
    </div>
  );
}

/** 21st.dev "reveal": fade + slide saat masuk viewport. */
export function Reveal({
  children,
  delay = 0,
  y = 20,
  className,
  once = true,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  once?: boolean;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, amount: 0.2, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
