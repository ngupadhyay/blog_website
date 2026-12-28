import type { Metadata, Viewport } from "next";
import { Mukta, Rozha_One } from "next/font/google";
import { site } from "@/site";
import "./globals.css";

const mukta = Mukta({ subsets: ["latin", "devanagari"], weight: ["400", "600", "800"], variable: "--font" });
const rozha = Rozha_One({ subsets: ["latin", "devanagari"], weight: "400", variable: "--display" });

export const metadata: Metadata = {
  title: { default: site.name, template: `%s | ${site.name}` },
  description: site.description,
  appleWebApp: { title: site.name },
};

export const viewport: Viewport = {
  themeColor: "#26307f",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${mukta.variable} ${rozha.variable}`}>
      <body>{children}</body>
    </html>
  );
}
