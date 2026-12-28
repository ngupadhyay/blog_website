import Link from "next/link";
import { site } from "@/site";

export function Header({ children }: { children?: React.ReactNode }) {
  return (
    <header className="site-header">
      <Link href="/" className="site-name">
        {site.name}
      </Link>
      {children && <nav>{children}</nav>}
    </header>
  );
}
