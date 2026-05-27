"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Sparkles, Disc3, Swords, Crosshair, Settings as SettingsIcon } from "lucide-react";

export type Mode = "challenge" | "hero" | "build" | "lane" | "settings";

export const MODES: { id: Mode; label: string; icon: React.ComponentType<{ className?: string }>; featured?: boolean }[] = [
  { id: "challenge", label: "Full Challenge", icon: Sparkles, featured: true },
  { id: "hero", label: "Hero Wheel", icon: Disc3 },
  { id: "build", label: "Build Mode", icon: Swords },
  { id: "lane", label: "Lane", icon: Crosshair },
  { id: "settings", label: "Settings", icon: SettingsIcon },
];

export function ModeTabs({
  current,
  onChangeAction,
}: {
  current: Mode;
  onChangeAction: (m: Mode) => void;
}) {
  return (
    <nav className="relative">
      <ul className="flex items-center gap-0.5 rounded-2xl glass p-1 shadow-panel sm:gap-1 sm:p-1.5">
        {MODES.map((m) => {
          const Icon = m.icon;
          const active = current === m.id;
          return (
            <li key={m.id} className="relative">
              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onChangeAction(m.id)}
                aria-label={m.label}
                className={cn(
                  "relative z-10 flex items-center gap-2 rounded-xl text-sm font-medium transition-colors",
                  // Tighter padding on mobile (icon-only), full padding on sm+
                  "px-2 py-1.5 sm:px-3.5 sm:py-2",
                  active
                    ? "text-white"
                    : "text-white/55 hover:text-white/90",
                  m.featured && !active && "text-gold-300"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="tab-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className={cn(
                      "absolute inset-0 -z-10 rounded-xl",
                      m.featured
                        ? "bg-gradient-to-br from-gold-500/35 to-plum-600/35 border border-gold-400/40 shadow-gold-glow"
                        : "bg-white/10 border border-white/15"
                    )}
                  />
                )}
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{m.label}</span>
                {m.featured && (
                  <span
                    className={cn(
                      "ml-1 hidden rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider md:inline",
                      active
                        ? "bg-gold-400/25 text-gold-100"
                        : "bg-gold-400/15 text-gold-300"
                    )}
                  >
                    Main
                  </span>
                )}
              </motion.button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
