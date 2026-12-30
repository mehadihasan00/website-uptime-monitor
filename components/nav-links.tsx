"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  ["/dashboard", "Dashboard"],
  ["/sites", "Sites"],
] as const;

export function NavLinks({ path }: { path?: string }) {
  return LINKS.map(([href, label]) => (
    <Link
      key={href}
      href={href}
      aria-current={path?.startsWith(href) ? "page" : undefined}
      className="rounded-lg px-3 py-1.5 text-neutral-400 transition hover:text-white aria-[current=page]:bg-emerald-400/15 aria-[current=page]:text-emerald-300"
    >
      {label}
    </Link>
  ));
}

export function ActiveNavLinks() {
  return <NavLinks path={usePathname()} />;
}
