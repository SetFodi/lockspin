"use client";

import { motion } from "framer-motion";
import { Crosshair, Layers3, Route, Sparkles } from "lucide-react";

const FEATURES = [
  {
    title: "Hero Wheel",
    description: "Pick your hero pool, set priority levels, and spin a weighted wheel.",
    icon: Sparkles,
  },
  {
    title: "Full Challenge",
    description: "Generate hero, lane, build direction, and public build number in one click.",
    icon: Layers3,
  },
  {
    title: "Build Mode",
    description: "Spin between Spirit, Gun, Hybrid, or Whatever You Want.",
    icon: Crosshair,
  },
  {
    title: "Lane Spinner",
    description: "Randomly choose Left, Middle, or Right Lane.",
    icon: Route,
  },
];

export function FeatureCards() {
  return (
    <section id="features" className="relative px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-120px" }}
          transition={{ duration: 0.65, ease: [0.2, 0.8, 0.2, 1] }}
          className="max-w-2xl"
        >
          <div className="text-[10px] uppercase tracking-[0.34em] text-[var(--landing-primary)]">
            Spin System
          </div>
          <h2 className="mt-3 font-display text-4xl text-[var(--landing-text-primary)] sm:text-5xl">
            Four ways to hand the match to fate.
          </h2>
        </motion.div>

        <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {FEATURES.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.article
                key={feature.title}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.5, delay: index * 0.06, ease: [0.2, 0.8, 0.2, 1] }}
                whileHover={{ y: -8 }}
                className="group relative min-h-64 overflow-hidden rounded-3xl border border-[var(--landing-card-border)] bg-[var(--landing-card-bg)] p-6 shadow-[0_28px_90px_-62px_var(--landing-primary-glow)] backdrop-blur-xl"
              >
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,var(--landing-primary-soft),transparent_42%)] opacity-60 transition-opacity group-hover:opacity-100" />
                <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full border border-[var(--landing-card-border)]" />
                <div className="absolute -bottom-12 left-8 h-24 w-24 rounded-full border border-white/10" />

                <div className="relative">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--landing-card-border)] bg-white/[0.045] text-[var(--landing-primary)] shadow-[0_0_30px_-16px_var(--landing-primary-glow)]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-10 font-display text-2xl text-[var(--landing-text-primary)]">
                    {feature.title}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-[var(--landing-text-muted)]">
                    {feature.description}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
