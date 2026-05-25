"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Dices } from "lucide-react";

export function FinalCTA() {
  return (
    <section className="relative px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: "-120px" }}
          transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
          className="relative overflow-hidden rounded-[2rem] border border-[var(--landing-card-border)] bg-[var(--landing-card-bg)] px-6 py-16 text-center shadow-[0_36px_120px_-68px_var(--landing-primary-glow)] backdrop-blur-2xl sm:px-10"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,var(--landing-primary-soft),transparent_48%)]" />
          <div className="absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-[var(--landing-primary)] to-transparent" />

          <div className="relative mx-auto max-w-3xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--landing-card-border)] bg-white/[0.04] text-[var(--landing-primary)]">
              <Dices className="h-5 w-5" />
            </div>
            <h2 className="mt-6 font-display text-4xl text-[var(--landing-text-primary)] sm:text-6xl">
              Choose your side. Spin your fate.
            </h2>
            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <CTAButton href="/spin" primary>
                Enter Lockspin
              </CTAButton>
              <CTAButton href="/spin">
                Generate Challenge
              </CTAButton>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function CTAButton({
  href,
  children,
  primary,
}: {
  href: string;
  children: React.ReactNode;
  primary?: boolean;
}) {
  return (
    <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
      <Link
        href={href}
        className={
          primary
            ? "inline-flex h-14 items-center justify-center gap-3 rounded-2xl border border-[var(--landing-primary)] bg-[var(--landing-primary-soft)] px-7 text-sm font-bold uppercase tracking-[0.18em] text-[var(--landing-text-primary)] shadow-[0_0_42px_-13px_var(--landing-primary-glow)]"
            : "inline-flex h-14 items-center justify-center gap-3 rounded-2xl border border-white/[0.12] bg-white/[0.04] px-7 text-sm font-semibold text-[var(--landing-text-primary)] backdrop-blur-xl transition-colors hover:bg-white/[0.08]"
        }
      >
        {children}
        <ArrowRight className="h-4 w-4" />
      </Link>
    </motion.div>
  );
}
