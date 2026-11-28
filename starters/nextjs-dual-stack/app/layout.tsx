import type { Metadata } from "next";
import { Instrument_Serif, Inter, JetBrains_Mono } from "next/font/google";
import { site } from "@/lib/content";
import "./globals.css";

// Fonts match DESIGN.md tokens. `display: "swap"` keeps text visible while fonts load.
// Variables use a `-src` suffix so the Tailwind @theme tokens can reference them without a self-referencing cycle.
const display = Instrument_Serif({ variable: "--font-display-src", weight: "400", subsets: ["latin"], display: "swap" });
const sans = Inter({ variable: "--font-sans-src", subsets: ["latin"], display: "swap" });
const mono = JetBrains_Mono({ variable: "--font-mono-src", subsets: ["latin"], display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s · ${site.name}` },
  description: site.description,
  alternates: { canonical: "/", types: { "text/markdown": "/" } },
  openGraph: { title: site.name, description: site.description, type: "website" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
