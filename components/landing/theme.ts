export type LandingThemeId = "hiddenKing" | "archMother";

export type LandingTheme = {
  id: LandingThemeId;
  modeName: string;
  oppositeName: string;
  backgroundImage: string;
  backgroundVideo: string;
  overlay: string;
  primary: string;
  primarySoft: string;
  primaryGlow: string;
  accent: string;
  cardBg: string;
  cardBorder: string;
  textPrimary: string;
  textMuted: string;
  navBg: string;
  aura: string;
};

export const LANDING_THEMES: Record<LandingThemeId, LandingTheme> = {
  hiddenKing: {
    id: "hiddenKing",
    modeName: "Hidden King",
    oppositeName: "Arch Mother",
    backgroundImage: "/backgrounds/hidden-king.png",
    backgroundVideo: "/hidden-king.web.mp4",
    overlay:
      "linear-gradient(90deg, rgba(5,4,3,0.95) 0%, rgba(14,8,5,0.76) 36%, rgba(40,18,8,0.42) 68%, rgba(5,4,3,0.76) 100%)",
    primary: "#e8b94c",
    primarySoft: "rgba(232,185,76,0.16)",
    primaryGlow: "rgba(232,128,42,0.52)",
    accent: "#b54b28",
    cardBg: "rgba(12,8,6,0.56)",
    cardBorder: "rgba(232,185,76,0.28)",
    textPrimary: "#fff6df",
    textMuted: "rgba(255,246,223,0.68)",
    navBg: "rgba(5,4,3,0.44)",
    aura: "rgba(232,128,42,0.22)",
  },
  archMother: {
    id: "archMother",
    modeName: "Arch Mother",
    oppositeName: "Hidden King",
    backgroundImage: "/backgrounds/arch-mother.png",
    backgroundVideo: "/arch-mother.web.mp4",
    overlay:
      "linear-gradient(90deg, rgba(3,12,30,0.92) 0%, rgba(4,24,52,0.68) 42%, rgba(93,186,255,0.18) 72%, rgba(2,9,22,0.56) 100%)",
    primary: "#9be9ff",
    primarySoft: "rgba(155,233,255,0.16)",
    primaryGlow: "rgba(72,202,255,0.58)",
    accent: "#edfaff",
    cardBg: "rgba(10,28,55,0.46)",
    cardBorder: "rgba(155,233,255,0.34)",
    textPrimary: "#f4fbff",
    textMuted: "rgba(233,248,255,0.7)",
    navBg: "rgba(3,14,31,0.46)",
    aura: "rgba(72,202,255,0.24)",
  },
};

export const LANDING_THEME_STORAGE_KEY = "lockspin:landing-theme";
