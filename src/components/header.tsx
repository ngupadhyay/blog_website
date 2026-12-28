"use client";

import Link from "next/link";
import { useSite } from "./site-context";

export function Header({ children }: { children?: React.ReactNode }) {
  const { name, hasAbout } = useSite();
  return (
    <header className="site-header">
      <Link href="/" className="site-name">
        {name}
      </Link>
      {children ? <nav>{children}</nav> : hasAbout && <nav><Link href="/about">About</Link></nav>}
    </header>
  );
}
