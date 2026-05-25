"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { HeroPortrait } from "@/components/HeroPortrait";
import { HEROES } from "@/data/heroes";
import type { Hero } from "@/data/types";
import { LANDING_THEMES, type LandingTheme } from "./theme";

const SHOWCASE_SIZE = 8;
const SHOWCASE_STRIDE = 5;

function getShowcaseHeroes(offset: number): Hero[] {
  return Array.from({ length: SHOWCASE_SIZE }, (_, index) => {
    const heroIndex = (offset + index * SHOWCASE_STRIDE) % HEROES.length;
    return HEROES[heroIndex];
  });
}

export function HeroSection({
  theme,
  introReady,
  themeReady,
}: {
  theme: LandingTheme;
  introReady: boolean;
  themeReady: boolean;
}) {
  return (
    <section className="relative flex min-h-screen items-center overflow-hidden bg-noir-950 px-4 pb-16 pt-28 sm:px-6 lg:px-8">
      {Object.values(LANDING_THEMES).map((layer) => {
        const active = themeReady && layer.id === theme.id;

        return (
          <motion.div
            key={layer.id}
            initial={false}
            animate={{
              opacity: active ? 1 : 0,
              scale: active ? 1.08 : 1.03,
            }}
            transition={{
              opacity: { duration: 1.2, ease: [0.22, 1, 0.36, 1] },
              scale: { duration: 18, ease: "linear" },
            }}
            className="absolute inset-0 will-change-transform"
            style={{
              opacity: active ? 1 : 0,
              zIndex: active ? 1 : 0,
            }}
          >
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${layer.backgroundImage})` }}
            />
            {active && (
              <video
                aria-hidden="true"
                className="absolute inset-0 h-full w-full object-cover"
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                poster={layer.backgroundImage}
              >
                <source src={layer.backgroundVideo} type="video/mp4" />
              </video>
            )}
          </motion.div>
        );
      })}
      {Object.values(LANDING_THEMES).map((layer) => (
        <motion.div
          key={`${layer.id}-overlay`}
          initial={false}
          animate={{
            opacity:
              themeReady && layer.id === theme.id
                ? introReady
                  ? 1
                  : 0.46
                : 0,
          }}
          transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
          style={{
            background: layer.overlay,
            opacity:
              themeReady && layer.id === theme.id
                ? introReady
                  ? 1
                  : 0.46
                : 0,
            zIndex: themeReady && layer.id === theme.id ? 2 : 0,
          }}
        />
      ))}
      <motion.div
        initial={false}
        animate={{ opacity: themeReady ? (introReady ? 1 : 0.24) : 0 }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 z-[3] bg-[radial-gradient(circle_at_24%_48%,var(--landing-aura),transparent_34%),linear-gradient(180deg,rgba(0,0,0,0.16)_0%,rgba(0,0,0,0.74)_100%)]"
      />
      <motion.div
        initial={false}
        animate={{ opacity: themeReady ? (introReady ? 1 : 0.35) : 0 }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        className="absolute bottom-0 left-0 right-0 z-[4] h-40 bg-gradient-to-t from-[rgb(var(--bg-base))] to-transparent"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-[minmax(0,0.95fr),minmax(360px,0.55fr)]">
        <motion.div
          initial={false}
          animate={
            introReady
              ? { opacity: 1, y: 0, filter: "blur(0px)" }
              : { opacity: 0, y: 26, filter: "blur(14px)" }
          }
          transition={{
            duration: 1,
            ease: [0.2, 0.8, 0.2, 1],
            delay: introReady ? 0.06 : 0,
          }}
          className="mx-auto max-w-3xl text-center lg:mx-0 lg:text-left"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--landing-card-border)] bg-[var(--landing-card-bg)] px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.24em] text-[var(--landing-primary)] shadow-[0_12px_44px_-28px_var(--landing-primary-glow)] backdrop-blur-xl sm:text-[10px]">
            <Sparkles className="h-3.5 w-3.5" />
            Deadlock Randomizer · Hero Wheel · Public Build Picker
          </div>

          <h1 className="mt-6 max-w-3xl font-display text-4xl leading-[0.98] text-[var(--landing-text-primary)] sm:text-6xl lg:text-7xl">
            Spin your next Deadlock run.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[var(--landing-text-muted)] sm:text-base lg:mx-0">
            Randomize your hero, lane, build direction, and public build number
            — then let fate decide the match.
          </p>

          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row lg:justify-start">
            <LandingButton href="/spin" primary>
              Start Spinning
            </LandingButton>
            <LandingButton href="/spin">
              Generate Full Challenge
            </LandingButton>
          </div>
        </motion.div>

        <HeroShowcase theme={theme} introReady={introReady} />
      </div>
    </section>
  );
}

function HeroShowcase({
  theme,
  introReady,
}: {
  theme: LandingTheme;
  introReady: boolean;
}) {
  const [lineupOffset, setLineupOffset] = useState(0);
  const heroes = useMemo(() => getShowcaseHeroes(lineupOffset), [lineupOffset]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    if (isHovering || heroes.length === 0) return undefined;

    const interval = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % heroes.length);
      setLineupOffset((offset) => (offset + 1) % HEROES.length);
    }, 5000);

    return () => window.clearInterval(interval);
  }, [heroes.length, isHovering]);

  const activeHero = heroes[activeIndex] ?? heroes[0];

  if (!activeHero) {
    return null;
  }

  return (
    <motion.div
      initial={false}
      animate={
        introReady
          ? { opacity: 1, x: 0, rotate: 0, filter: "blur(0px)" }
          : { opacity: 0, x: 34, rotate: 1, filter: "blur(14px)" }
      }
      transition={{
        duration: 1.05,
        ease: [0.2, 0.8, 0.2, 1],
        delay: introReady ? 0.22 : 0,
      }}
      className="mx-auto hidden h-[500px] w-full max-w-[500px] lg:block"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <div className="relative h-full w-full">
        <motion.div
          animate={{ rotate: theme.id === "hiddenKing" ? 360 : -360 }}
          transition={{ duration: 38, repeat: Infinity, ease: "linear" }}
          className="absolute inset-10 rounded-full border border-[var(--landing-card-border)] opacity-65"
        />
        <motion.div
          animate={{ rotate: theme.id === "hiddenKing" ? -360 : 360 }}
          transition={{ duration: 48, repeat: Infinity, ease: "linear" }}
          className="absolute inset-24 rounded-full border border-white/[0.08]"
        />
        <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_50%_50%,var(--landing-primary-soft),transparent_58%)] blur-sm" />
        <div className="absolute inset-[18%] rounded-full border border-white/[0.06] bg-[var(--landing-card-bg)] shadow-[0_42px_120px_-58px_var(--landing-primary-glow)] backdrop-blur-xl" />

        <div className="absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${theme.id}-${activeHero.id}`}
              initial={{ opacity: 0, scale: 0.88, y: 20, filter: "blur(14px)" }}
              animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.96, y: -18, filter: "blur(10px)" }}
              transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
              className="flex w-52 flex-col items-center"
            >
              <div className="relative">
                <motion.div
                  className="absolute inset-0 rounded-[2rem] bg-[var(--landing-primary)] blur-3xl"
                  animate={{
                    opacity: [0.18, 0.36, 0.18],
                    scale: [0.86, 1.08, 0.86],
                  }}
                  transition={{
                    duration: 2.8,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
                <HeroPortrait
                  hero={activeHero}
                  size="xl"
                  className="relative h-40 w-40 rounded-[1.5rem] border-[var(--landing-card-border)]"
                />
              </div>
              <div className="mt-4 text-center">
                <div className="text-[8px] uppercase tracking-[0.3em] text-[var(--landing-primary)]">
                  Fate Preview
                </div>
                <div className="mt-1.5 font-display text-2xl text-[var(--landing-text-primary)]">
                  {activeHero.name}
                </div>
                <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                  {activeHero.archetypes.slice(0, 2).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[var(--landing-card-border)] bg-black/20 px-2 py-0.5 text-[8px] uppercase tracking-[0.14em] text-[var(--landing-text-muted)] backdrop-blur-xl"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <AnimatePresence initial={false}>
          {heroes.map((hero, index) => {
            const angle = (Math.PI * 2 * index) / heroes.length - Math.PI / 2;
            const radius = 198;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            const active = index === activeIndex;

            return (
              <motion.button
                key={`${hero.id}-${index}`}
                type="button"
                onFocus={() => setActiveIndex(index)}
                onMouseEnter={() => setActiveIndex(index)}
                initial={{ x, y, opacity: 0, scale: 0.84, filter: "blur(10px)" }}
                whileTap={{ scale: 0.96 }}
                animate={{
                  x,
                  y,
                  opacity: active ? 1 : 0.72,
                  scale: active ? 1.08 : 0.95,
                  filter: "blur(0px)",
                }}
                exit={{ x, y, opacity: 0, scale: 0.82, filter: "blur(12px)" }}
                transition={{
                  x: { duration: 1.05, ease: [0.22, 1, 0.36, 1] },
                  y: { duration: 1.05, ease: [0.22, 1, 0.36, 1] },
                  opacity: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
                  scale: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
                  filter: { duration: 0.9 },
                }}
                className="absolute left-1/2 top-1/2 z-30 -ml-10 -mt-10 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-[var(--landing-primary)]"
                aria-label={`Preview ${hero.name}`}
              >
                <motion.span
                  className="relative block rounded-2xl"
                  whileHover={{ y: -5, scale: 1.08 }}
                  transition={{ type: "spring", stiffness: 320, damping: 26 }}
                >
                  <span
                    className="absolute -inset-1 rounded-2xl border opacity-0 transition-opacity duration-300 data-[active=true]:opacity-100"
                    data-active={active}
                    style={{
                      borderColor: "var(--landing-primary)",
                      boxShadow: "0 0 32px -12px var(--landing-primary-glow)",
                    }}
                  />
                  <HeroPortrait
                    hero={hero}
                    size="md"
                    className="relative h-20 w-20 rounded-2xl"
                  />
                </motion.span>
              </motion.button>
            );
          })}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

function LandingButton({
  href,
  children,
  primary,
}: {
  href: string;
  children: React.ReactNode;
  primary?: boolean;
}) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      className={primary ? "relative" : ""}
    >
      {primary && (
        <motion.span
          className="absolute inset-0 rounded-2xl bg-[var(--landing-primary)] blur-2xl"
          animate={{ opacity: [0.22, 0.42, 0.22], scale: [0.96, 1.04, 0.96] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
        />
      )}
      <Link
        href={href}
        className={
          primary
            ? "relative inline-flex h-14 items-center justify-center gap-3 rounded-2xl border border-[var(--landing-primary)] bg-[var(--landing-primary-soft)] px-7 text-sm font-bold uppercase tracking-[0.18em] text-[var(--landing-text-primary)] shadow-[0_0_40px_-14px_var(--landing-primary-glow)]"
            : "inline-flex h-14 items-center justify-center gap-3 rounded-2xl border border-white/[0.12] bg-white/[0.04] px-7 text-sm font-semibold text-[var(--landing-text-primary)] backdrop-blur-xl transition-colors hover:bg-white/[0.08]"
        }
      >
        {children}
        <ArrowRight className="h-4 w-4" />
      </Link>
    </motion.div>
  );
}
