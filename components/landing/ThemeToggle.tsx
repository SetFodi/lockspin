"use client";

import Switch from "@/components/ui/switch";
import type { LandingThemeId } from "./theme";

export function ThemeToggle({
  value,
  onChange,
}: {
  value: LandingThemeId;
  onChange: (next: LandingThemeId) => void;
}) {
  const hiddenKingActive = value === "hiddenKing";

  return (
    <div className="relative flex h-11 items-center rounded-full border border-[var(--landing-card-border)] bg-[var(--landing-card-bg)] px-3 shadow-[0_14px_40px_-26px_var(--landing-primary-glow)] backdrop-blur-xl">
      <Switch
        key={value}
        checked={hiddenKingActive}
        ariaLabel={`Switch to ${
          hiddenKingActive ? "Arch Mother" : "Hidden King"
        } theme`}
        onCheckedChange={(checked) =>
          onChange(checked ? "hiddenKing" : "archMother")
        }
      />
    </div>
  );
}
