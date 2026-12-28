import type { Metadata, Viewport } from "next";
import { Mukta, Rozha_One } from "next/font/google";
import { SiteProvider } from "@/components/site-context";
import { getSettings } from "@/lib/settings";
import { themes } from "@/site";
import "./globals.css";

const mukta = Mukta({ subsets: ["latin", "devanagari"], weight: ["400", "600", "800"], variable: "--font" });
const rozha = Rozha_One({ subsets: ["latin", "devanagari"], weight: "400", variable: "--display" });

export async function generateMetadata(): Promise<Metadata> {
  const { name, tagline, byline } = await getSettings();
  return {
    title: { default: name, template: `%s | ${name}` },
    description: tagline || byline,
    appleWebApp: { title: name },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const { theme } = await getSettings();
  return { themeColor: themes[theme].band };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { name, theme, about } = await getSettings();
  return (
    <html lang="en" data-theme={theme} className={`${mukta.variable} ${rozha.variable}`}>
      <body>
        <SiteProvider name={name} hasAbout={about !== ""}>
          {children}
        </SiteProvider>
      </body>
    </html>
  );
}
