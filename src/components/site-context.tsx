"use client";

import { createContext, useContext } from "react";

type Site = { name: string; hasAbout: boolean };

const SiteContext = createContext<Site>({ name: "", hasAbout: false });

export const useSite = () => useContext(SiteContext);

export function SiteProvider({ name, hasAbout, children }: Site & { children: React.ReactNode }) {
  return <SiteContext value={{ name, hasAbout }}>{children}</SiteContext>;
}
