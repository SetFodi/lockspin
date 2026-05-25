import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        midnight: {
          950: "#05071a",
          900: "#080b22",
          850: "#0b0f2c",
          800: "#101637",
          700: "#1a2148",
          600: "#272f5e",
        },
        noir: {
          950: "#070608",
          900: "#0c0a10",
          800: "#13111a",
        },
        gold: {
          50: "#fdf7e6",
          100: "#fbeec5",
          200: "#f3dc88",
          300: "#ebc657",
          400: "#dcae3a",
          500: "#c08f29",
          600: "#996f1e",
          700: "#735119",
          800: "#4e3712",
          900: "#2c1f0a",
        },
        plum: {
          400: "#a26bff",
          500: "#7a3fe6",
          600: "#5c27b5",
          700: "#411a85",
          800: "#290f5a",
          900: "#150634",
        },
        ember: {
          400: "#ffb56b",
          500: "#ff8c1f",
          600: "#d96712",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "ui-serif", "Georgia", "serif"],
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      backgroundImage: {
        "noir-grad":
          "radial-gradient(ellipse at top, rgba(122, 63, 230, 0.18), transparent 55%), radial-gradient(ellipse at bottom right, rgba(192, 143, 41, 0.12), transparent 60%), linear-gradient(180deg, #05071a 0%, #080b22 60%, #05071a 100%)",
        "panel-glass":
          "linear-gradient(180deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)",
        "grain":
          "url(\"data:image/svg+xml;utf8,<svg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='0.6'/></svg>\")",
      },
      boxShadow: {
        "gold-glow": "0 0 40px -4px rgba(220,174,58,0.45), 0 0 12px rgba(220,174,58,0.35)",
        "plum-glow": "0 0 40px -4px rgba(122,63,230,0.45), 0 0 12px rgba(122,63,230,0.35)",
        "panel": "0 12px 40px -12px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.05)",
      },
      animation: {
        "shimmer": "shimmer 3s linear infinite",
        "ring-spin": "ring-spin 18s linear infinite",
        "ring-spin-reverse": "ring-spin 24s linear infinite reverse",
        "pulse-glow": "pulse-glow 2.4s ease-in-out infinite",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "ring-spin": {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        "pulse-glow": {
          "0%, 100%": { opacity: "0.4", transform: "scale(1)" },
          "50%": { opacity: "0.9", transform: "scale(1.04)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
