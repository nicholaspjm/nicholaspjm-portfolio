"use client";

import { Fragment } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { site } from "@/content/site";
import { DarkToggle } from "@/components/ui/dark-toggle";

const items: { href: string; label: string; last?: boolean }[] = [
  // four ways into the same work
  { href: "/", label: "index" },
  { href: "/visual/", label: "images" },
  { href: "/work/", label: "list" },
  { href: "/map/", label: "map", last: true },
  { href: "/cv/", label: "cv" },
  { href: "/info/", label: "info / contact" },
  { href: "/tools/", label: "my tools" },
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
    href === "/" ? pathname === "/" : pathname.replace(/\/$/, "") === href.slice(0, -1);

  return (
    <header className="topnav">
      <Link href="/" className="name">
        {site.name} <span>{site.handle}</span>
      </Link>
      <nav className="go" aria-label="Main">
        {items.map((it) => (
          <Fragment key={it.href}>
            {here(it.href) ? (
              <span aria-current="page">{it.label}</span>
            ) : (
              <Link href={it.href}>{it.label}</Link>
            )}
            {/* a wider space; on a phone, a new line */}
            {it.last && <i className="gap" aria-hidden />}
          </Fragment>
        ))}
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
