import type { Metadata } from "next";
import { Inter, Cinzel } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://lockspin.app"
  ),
  title: "Lockspin — Deadlock Challenge Generator",
  description:
    "Spin your next Deadlock run. Randomize a queue lineup, lane, build direction, and public build number.",
  openGraph: {
    title: "Lockspin — Deadlock Challenge Generator",
    description:
      "Random queue lineup, lane, build direction, and public build number for your next Deadlock match.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Lockspin — Deadlock Challenge Generator",
    description:
      "Random queue lineup, lane, build direction, and public build number for your next Deadlock match.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${cinzel.variable}`}>
      <body className="bg-noir-grad bg-hex grain vignette antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
