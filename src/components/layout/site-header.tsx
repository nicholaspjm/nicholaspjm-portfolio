"use client";

import { Fragment } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { site } from "@/content/site";
import { DarkToggle } from "@/components/ui/dark-toggle";

const items: { href: string; label: string; last?: boolean }[] = [
  { href: "/", label: "index" },
  { href: "/map/", label: "map" },
  { href: "/cv/", label: "cv" },
  { href: "/info/", label: "about / contact", last: true },
  { href: "/tools/", label: "tools / tutorials" },
];

/**
 * The site header, identical on every page. The entry for the page you are on
 * is plain text, so the row never changes shape and nothing links to itself.
 * The links line up with the works on the front page (--p). What the practice
 * is, in a sentence, is on the about page.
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
            {/* a wider space before the tools, which are for other people to use */}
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
