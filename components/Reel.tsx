"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Small "locking reel" used in Full Challenge for build/lane/build-number.
 * It flashes through candidate strings then locks in the final value.
 */
export function Reel<T>({
  label,
  options,
  spinning,
  final,
  delay = 0,
  duration = 1700,
  format,
  accent,
}: {
  label: string;
  options: T[];
  spinning: boolean;
  final: T | null;
  delay?: number;
  duration?: number;
  format: (value: T) => string;
  accent?: string;
}) {
  const [shown, setShown] = useState<T | null>(final);
  const [locked, setLocked] = useState<boolean>(!!final && !spinning);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!spinning) return;
    setLocked(false);
    const startTime = performance.now() + delay;

    const tick = () => {
      const elapsed = performance.now() - startTime;
      if (elapsed < 0) {
        timerRef.current = window.setTimeout(tick, -elapsed);
        return;
      }
      const t = Math.min(elapsed / duration, 1);
      const interval = 55 + Math.pow(t, 2.4) * 200;
      const next = options[Math.floor(Math.random() * options.length)];
      setShown(next);
      if (elapsed < duration) {
        timerRef.current = window.setTimeout(tick, interval);
      } else {
        if (final) setShown(final);
        setLocked(true);
      }
    };
    timerRef.current = window.setTimeout(tick, delay);

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spinning]);

  // sync when not spinning
  useEffect(() => {
    if (!spinning && final) {
      setShown(final);
      setLocked(true);
    }
  }, [final, spinning]);

  const value = shown ?? final ?? options[0];
  const showValue = spinning || locked || !!final;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border bg-white/[0.025] p-4 transition-all",
        locked
          ? "border-gold-400/40 shadow-[0_0_28px_-12px_rgba(220,174,58,0.6)]"
          : "border-white/10"
      )}
    >
      {accent && (
        <div
          className={cn(
            "pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r transition-opacity",
            accent,
            locked ? "opacity-100" : "opacity-30"
          )}
        />
      )}

      <div className="text-[10px] uppercase tracking-[0.3em] text-white/45">
        {label}
      </div>

      <div className="mt-2 h-10 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={(showValue ? String(value) : "idle") + (locked ? "-lock" : "")}
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -16, opacity: 0 }}
            transition={{ duration: locked ? 0.35 : 0.08 }}
            className={cn(
              "font-display text-2xl",
              showValue ? "text-white" : "text-white/40"
            )}
          >
            {showValue ? format(value) : "—"}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* lock indicator */}
      <div className="absolute right-3 top-3">
        <span
          className={cn(
            "block h-1.5 w-1.5 rounded-full transition-all",
            locked ? "bg-gold-300 shadow-[0_0_10px_rgba(220,174,58,0.8)]" : "bg-white/20"
          )}
        />
      </div>
    </div>
  );
}
