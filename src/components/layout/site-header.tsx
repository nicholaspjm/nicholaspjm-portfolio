"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { site } from "@/content/site";
import { DarkToggle } from "@/components/ui/dark-toggle";

const items = [
  { href: "/", label: "index" },
  { href: "/map/", label: "map" },
  { href: "/cv/", label: "cv" },
  { href: "/info/", label: "info / contact" },
  { href: "/tools/", label: "download tools" },
];

/**
 * The site header, identical on every page. The entry for the page you are on
 * is plain text, so the row never changes shape and nothing links to itself.
 * The links line up with the works on the front page (--p). What the practice
 * is, in a sentence, is on the info page.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const here = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href.slice(0, -1));

  return (
    <header className="topnav">
      <Link href="/" className="name">
        {site.name}
      </Link>
      <nav className="go" aria-label="Main">
        {items.map((it) =>
          here(it.href) ? (
            <span key={it.href} aria-current="page">
              {it.label}
            </span>
          ) : (
            <Link key={it.href} href={it.href}>
              {it.label}
            </Link>
          ),
        )}
      </nav>
      <p className="out">
        <a href="https://instagram.com/nicholaspjm" target="_blank" rel="noreferrer">
          instagram
        </a>
        <a href="https://youtube.com/@nicholaspjm" target="_blank" rel="noreferrer">
          youtube
        </a>
        <DarkToggle />
      </p>
    </header>
  );
}
