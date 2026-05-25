"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { Hero } from "@/data/types";

/**
 * Hero portrait — uses the official card art from /public/heroes/{id}.webp,
 * falls back to the gradient + initials if the image fails to load.
 */
export function HeroPortrait({
  hero,
  size = "md",
  className,
  showName = false,
}: {
  hero: Hero;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  showName?: boolean;
}) {
  const sizes = {
    sm: "h-14 w-14 text-base",
    md: "h-20 w-20 text-xl",
    lg: "h-28 w-28 text-3xl",
    xl: "h-44 w-44 text-5xl",
  } as const;

  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-white/10 shadow-panel",
        "flex items-center justify-center",
        sizes[size],
        className
      )}
    >
      {/* gradient base — fallback when image fails */}
      <div
        className={cn(
          "absolute inset-0 bg-gradient-to-br",
          hero.accent,
          imgFailed ? "opacity-90" : "opacity-30"
        )}
      />

      {/* actual hero image */}
      {!imgFailed && (
        <img
          src={`/heroes/${hero.id}.webp`}
          alt={hero.name}
          loading="lazy"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 h-full w-full object-cover"
          style={{
            objectPosition: "50% 22%",
          }}
        />
      )}

      {/* very faint tone tint — keeps image readable, adds team color */}
      {!imgFailed && (
        <div
          className={cn(
            "absolute inset-0 bg-gradient-to-br opacity-20 mix-blend-color",
            hero.accent
          )}
        />
      )}

      {/* bottom darken for legibility under name labels */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/0 to-transparent" />

      {/* runic frame */}
      <div className="absolute inset-1.5 rounded-xl border border-white/10" />
      <div className="absolute inset-3 rounded-lg border border-white/5" />

      {/* initials only when image fails */}
      {imgFailed && (
        <span className="relative z-10 font-display font-semibold tracking-wider text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]">
          {hero.initials}
        </span>
      )}

      {showName && (
        <div className="absolute bottom-1.5 left-0 right-0 z-10 text-center">
          <span className="text-[10px] uppercase tracking-[0.18em] text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
            {hero.name}
          </span>
        </div>
      )}
    </div>
  );
}
