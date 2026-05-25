"use client";

import { motion } from "framer-motion";

const STEPS = [
  {
    title: "Choose your pool",
    description: "Select your heroes and set Normal, Priority, or Double Priority.",
  },
  {
    title: "Spin the wheel",
    description:
      "Let Lockspin choose your hero, build mode, lane, and public build number.",
  },
  {
    title: "Play the result",
    description:
      "Open the public builds list and play the generated challenge.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="relative px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-120px" }}
          transition={{ duration: 0.65, ease: [0.2, 0.8, 0.2, 1] }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="text-[10px] uppercase tracking-[0.34em] text-[var(--landing-primary)]">
            How It Works
          </div>
          <h2 className="mt-3 font-display text-4xl text-[var(--landing-text-primary)] sm:text-5xl">
            A quick ritual before queue.
          </h2>
        </motion.div>

        <div className="relative mx-auto mt-12 grid max-w-5xl gap-4 md:grid-cols-3">
          <div className="absolute left-8 right-8 top-12 hidden h-px bg-gradient-to-r from-transparent via-[var(--landing-primary)] to-transparent opacity-40 md:block" />
          {STEPS.map((step, index) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.5, delay: index * 0.08, ease: [0.2, 0.8, 0.2, 1] }}
              className="relative rounded-3xl border border-[var(--landing-card-border)] bg-[var(--landing-card-bg)] p-6 text-center backdrop-blur-xl"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[var(--landing-primary)] bg-[var(--landing-primary-soft)] font-display text-xl text-[var(--landing-text-primary)] shadow-[0_0_34px_-16px_var(--landing-primary-glow)]">
                {index + 1}
              </div>
              <h3 className="mt-6 font-display text-2xl text-[var(--landing-text-primary)]">
                {step.title}
              </h3>
              <p className="mt-3 text-sm leading-6 text-[var(--landing-text-muted)]">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
