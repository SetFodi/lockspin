"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Logo } from "@/components/Logo";
import { HeroSection } from "./HeroSection";
import { ThemeToggle } from "./ThemeToggle";
import {
  LANDING_THEME_STORAGE_KEY,
  LANDING_THEMES,
  type LandingThemeId,
} from "./theme";

const NAV_LINKS = [
  "Hero Wheel",
  "Full Challenge",
  "Build Mode",
  "Lane",
] as const;

export function LandingPage() {
  const [themeId, setThemeId] = useState<LandingThemeId>("hiddenKing");
  const [introReady, setIntroReady] = useState(false);
  const [themeHydrated, setThemeHydrated] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(LANDING_THEME_STORAGE_KEY);
    if (saved === "hiddenKing" || saved === "archMother") {
      setThemeId(saved);
    }
    setThemeHydrated(true);
  }, []);

  useEffect(() => {
    if (!themeHydrated) return undefined;
    setIntroReady(false);
    const timeout = window.setTimeout(() => setIntroReady(true), 3000);
    return () => window.clearTimeout(timeout);
  }, [themeHydrated]);

  useEffect(() => {
    if (!themeHydrated) return;
    window.localStorage.setItem(LANDING_THEME_STORAGE_KEY, themeId);
    document.documentElement.setAttribute("data-landing-theme", themeId);
  }, [themeHydrated, themeId]);

  const theme = LANDING_THEMES[themeId];
  const style = useMemo(
    () =>
      ({
        "--landing-primary": theme.primary,
        "--landing-primary-soft": theme.primarySoft,
        "--landing-primary-glow": theme.primaryGlow,
        "--landing-accent": theme.accent,
        "--landing-card-bg": theme.cardBg,
        "--landing-card-border": theme.cardBorder,
        "--landing-text-primary": theme.textPrimary,
        "--landing-text-muted": theme.textMuted,
        "--landing-nav-bg": theme.navBg,
        "--landing-aura": theme.aura,
      }) as CSSProperties,
    [theme]
  );

  return (
    <main
      style={style}
      className="min-h-screen overflow-hidden bg-[rgb(var(--bg-base))] text-[var(--landing-text-primary)] transition-colors duration-700"
    >
      <motion.header
        initial={false}
        animate={
          introReady
            ? { opacity: 1, y: 0, filter: "blur(0px)" }
            : { opacity: 0, y: -16, filter: "blur(12px)" }
        }
        transition={{ duration: 0.85, ease: [0.2, 0.8, 0.2, 1] }}
        style={{ pointerEvents: introReady ? "auto" : "none" }}
        className="fixed left-0 right-0 top-0 z-50 border-b border-white/[0.07] bg-[var(--landing-nav-bg)] backdrop-blur-2xl"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" aria-label="Lockspin home">
            <Logo />
          </Link>

          <nav className="hidden items-center gap-1 rounded-full border border-white/[0.08] bg-black/18 p-1 lg:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link}
                href="/spin"
                className="rounded-full px-4 py-2 text-sm font-medium text-[var(--landing-text-muted)] transition-colors hover:bg-white/[0.06] hover:text-[var(--landing-text-primary)]"
              >
                {link}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle value={themeId} onChange={setThemeId} />
            <Link
              href="/spin"
              className="hidden h-11 items-center gap-2 rounded-full border border-[var(--landing-primary)] bg-[var(--landing-primary-soft)] px-4 text-xs font-bold uppercase tracking-[0.16em] text-[var(--landing-text-primary)] shadow-[0_0_34px_-16px_var(--landing-primary-glow)] transition-transform hover:-translate-y-0.5 sm:inline-flex"
            >
              Start Spinning
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </motion.header>

      <HeroSection
        theme={theme}
        introReady={introReady}
        themeReady={themeHydrated}
      />
    </main>
  );
}
