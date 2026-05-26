"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { BUILD_MODES } from "@/data/buildModes";
import { LANES } from "@/data/lanes";
import type { Settings, ThemeId } from "@/lib/storage";
import { isMuted as readMuted, setMuted as writeMuted } from "@/lib/fx";

const THEMES: { id: ThemeId; label: string; swatch: string }[] = [
  { id: "midnight", label: "Midnight", swatch: "from-indigo-600 to-blue-900" },
  { id: "gold", label: "Gold", swatch: "from-amber-400 to-yellow-700" },
  { id: "purple", label: "Purple Noir", swatch: "from-fuchsia-500 to-purple-900" },
];

export function SettingsPanel({
  settings,
  onChangeAction,
}: {
  settings: Settings;
  onChangeAction: (next: Settings) => void;
}) {
  const update = <K extends keyof Settings>(key: K, value: Settings[K]) =>
    onChangeAction({ ...settings, [key]: value });

  const [muted, setMutedState] = useState(false);
  useEffect(() => {
    setMutedState(readMuted());
  }, []);
  const toggleMute = (v: boolean) => {
    setMutedState(!v);
    writeMuted(!v);
  };

  const togglePool = (key: "buildPool" | "lanePool", id: string) => {
    const current = settings[key];
    const next = current.includes(id)
      ? current.filter((x) => x !== id)
      : [...current, id];
    // never let the pool go fully empty
    if (next.length === 0) return;
    update(key, next);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {/* Spin rules */}
      <Section title="Spin Rules" sub="Tune how results are generated.">
        <Row label="Avoid last selected hero" sub="Reduces back-to-back repeats.">
          <Toggle
            checked={settings.avoidLast}
            onChange={(v) => update("avoidLast", v)}
          />
        </Row>
        <Row
          label="Public Build # range"
          sub="Max number drawn for the in-game public build index."
        >
          <SegmentToggle
            options={[10, 20]}
            value={settings.publicBuildMax ?? 10}
            onChange={(v) => update("publicBuildMax", v as 10 | 20)}
            format={(v) => `1–${v}`}
          />
        </Row>
        <Row label="Sound effects" sub="Lock & reveal sounds on every spin.">
          <Toggle checked={!muted} onChange={toggleMute} />
        </Row>
      </Section>

      {/* Theme */}
      <Section title="Theme" sub="Pick the mood for the wheel.">
        <div className="grid grid-cols-3 gap-2">
          {THEMES.map((t) => (
            <button
              key={t.id}
              onClick={() => update("theme", t.id)}
              className={cn(
                "group relative overflow-hidden rounded-xl border p-3 text-left transition-all",
                settings.theme === t.id
                  ? "border-gold-400/50 bg-white/[0.06]"
                  : "border-white/10 bg-white/[0.02] hover:bg-white/[0.05]"
              )}
            >
              <div
                className={cn(
                  "h-12 w-full rounded-lg bg-gradient-to-br",
                  t.swatch
                )}
              />
              <div className="mt-2 text-xs font-medium text-white/85">
                {t.label}
              </div>
              {settings.theme === t.id && (
                <span className="absolute right-2 top-2 inline-flex h-1.5 w-1.5 rounded-full bg-gold-300 shadow-[0_0_8px_rgba(220,174,58,0.8)]" />
              )}
            </button>
          ))}
        </div>
      </Section>

      {/* Build pool */}
      <Section title="Build Mode Pool" sub="Toggle which build directions can be drawn.">
        <div className="grid grid-cols-2 gap-2">
          {BUILD_MODES.map((b) => {
            const active = settings.buildPool.includes(b.id);
            return (
              <button
                key={b.id}
                onClick={() => togglePool("buildPool", b.id)}
                className={cn(
                  "rounded-xl border p-3 text-left transition-all",
                  active
                    ? "border-gold-400/40 bg-white/[0.05]"
                    : "border-white/8 bg-white/[0.01] opacity-60 hover:opacity-90"
                )}
              >
                <div
                  className={cn(
                    "h-1 w-10 rounded-full bg-gradient-to-r",
                    b.accent
                  )}
                />
                <div className="mt-2 font-display text-sm text-white">{b.name}</div>
                <p className="mt-0.5 text-[11px] text-white/55">{b.blurb}</p>
              </button>
            );
          })}
        </div>
      </Section>

      {/* Lane pool */}
      <Section title="Lane Pool" sub="Toggle which lanes can be drawn.">
        <div className="grid grid-cols-3 gap-2">
          {LANES.map((l) => {
            const active = settings.lanePool.includes(l.id);
            return (
              <button
                key={l.id}
                onClick={() => togglePool("lanePool", l.id)}
                className={cn(
                  "rounded-xl border p-3 text-left transition-all",
                  active
                    ? "border-gold-400/40 bg-white/[0.05]"
                    : "border-white/8 bg-white/[0.01] opacity-60 hover:opacity-90"
                )}
              >
                <div
                  className={cn(
                    "h-1 w-10 rounded-full bg-gradient-to-r",
                    l.accent
                  )}
                />
                <div className="mt-2 font-display text-sm text-white">{l.name}</div>
                <p className="mt-0.5 text-[11px] text-white/55">{l.blurb}</p>
              </button>
            );
          })}
        </div>
      </Section>
    </div>
  );
}

function Section({
  title,
  sub,
  children,
}: {
  title: string;
  sub?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="glass rounded-2xl p-5 shadow-panel">
      <header className="mb-4">
        <h3 className="font-display text-lg text-white">{title}</h3>
        {sub && <p className="mt-0.5 text-xs text-white/55">{sub}</p>}
      </header>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function Row({
  label,
  sub,
  children,
}: {
  label: string;
  sub?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-white/[0.015] p-3">
      <div>
        <div className="text-sm text-white/90">{label}</div>
        {sub && <div className="text-[11px] text-white/45">{sub}</div>}
      </div>
      {children}
    </div>
  );
}

function SegmentToggle<T extends string | number>({
  options,
  value,
  onChange,
  format,
}: {
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  format?: (v: T) => string;
}) {
  return (
    <div className="inline-flex overflow-hidden rounded-lg border border-white/10 bg-white/[0.03]">
      {options.map((opt) => {
        const active = opt === value;
        return (
          <button
            key={String(opt)}
            onClick={() => onChange(opt)}
            className={cn(
              "px-2.5 py-1 text-[11px] font-semibold transition-colors",
              active
                ? "bg-gold-400/25 text-gold-100"
                : "text-white/55 hover:bg-white/[0.05] hover:text-white/85"
            )}
          >
            {format ? format(opt) : String(opt)}
          </button>
        );
      })}
    </div>
  );
}

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-6 w-11 rounded-full border transition-colors",
        checked
          ? "border-gold-400/40 bg-gold-400/35"
          : "border-white/10 bg-white/5"
      )}
    >
      <span
        className={cn(
          "absolute left-0.5 top-0.5 inline-block h-4 w-4 rounded-full bg-white shadow-md transition-transform",
          checked ? "translate-x-5" : "translate-x-0"
        )}
      />
    </button>
  );
}
