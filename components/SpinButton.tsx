"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function SpinButton({
  onClick,
  disabled,
  spinning,
  label = "Spin",
  size = "lg",
  variant = "primary",
}: {
  onClick: () => void;
  disabled?: boolean;
  spinning?: boolean;
  label?: string;
  size?: "md" | "lg" | "xl";
  variant?: "primary" | "ghost";
}) {
  const sizes = {
    md: "h-11 px-6 text-sm",
    lg: "h-12 px-8 text-sm",
    xl: "h-14 px-10 text-base",
  } as const;

  if (variant === "ghost") {
    return (
      <button
        onClick={onClick}
        disabled={disabled || spinning}
        className={cn(
          "relative inline-flex items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.03] font-medium text-white/80 transition-all",
          "hover:bg-white/[0.08] hover:text-white disabled:cursor-not-allowed disabled:opacity-40",
          sizes[size]
        )}
      >
        {label}
      </button>
    );
  }

  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      disabled={disabled || spinning}
      className={cn(
        "group relative isolate inline-flex items-center justify-center overflow-hidden rounded-2xl font-display tracking-[0.18em] uppercase",
        "border border-gold-400/40 bg-gradient-to-br from-gold-500/25 via-gold-600/20 to-plum-700/25",
        "text-gold-50 shadow-gold-glow",
        "transition-all hover:from-gold-500/35 hover:to-plum-700/35 hover:shadow-[0_0_48px_-4px_rgba(220,174,58,0.7)]",
        "disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none",
        sizes[size]
      )}
    >
      {/* shimmer band */}
      <span className="pointer-events-none absolute inset-0 btn-shimmer" />
      {/* inner border highlight */}
      <span className="pointer-events-none absolute inset-0 rounded-2xl border border-white/10" />
      <span className="relative z-10 flex items-center gap-3">
        {spinning && (
          <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-gold-300" />
        )}
        {spinning ? "Spinning…" : label}
      </span>
    </motion.button>
  );
}
