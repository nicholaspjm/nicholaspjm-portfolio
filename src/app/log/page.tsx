import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { performances, teaching } from "@/content/cv";
import { gigs, type GigKind } from "@/content/gigs";

export const metadata: Metadata = pageMeta({
  title: "Gig log: shows, sets, workshops and talks",
  description:
    "Every show, live visual set, lighting job, workshop and talk by Nicholas Marriott (nicholaspjm), newest first.",
  path: "/log/",
});

interface Row {
  year: string;
  date?: string;
  title: string;
  where?: string;
  kind: GigKind;
  href?: string;
}

const kindOf = (t: string): GigKind =>
  /workshop/i.test(t) ? "workshop" : /talk|speaker/i.test(t) ? "talk" : "visuals";

export default function LogPage() {
  const rows: Row[] = [
    ...gigs,
    ...performances
      .filter((p) => p.year)
      .map((p) => ({
        year: p.year,
        title: p.title,
        where: p.detail?.replace(/\.$/, ""),
        kind: "visuals" as GigKind,
        href: p.link?.href?.startsWith("/work/") ? p.link.href : undefined,
      })),
    ...teaching
      .filter((t) => t.year)
      .map((t) => ({
        year: t.year,
        title: t.title,
        where: t.detail?.replace(/\.$/, ""),
        kind: kindOf(t.title),
      })),
  ];
  const years = [...new Set(rows.map((r) => r.year))].sort((a, b) => +b - +a);

  return (
    <div className="leftcol">
      <h1 className="labelrow">
        <span className="extra">gig log</span>
      </h1>
      <p style={{ marginTop: "0.6em", maxWidth: "60ch" }}>
        Every show, set, workshop and talk, including the small ones. The
        written-up projects are in the <Link href="/work">list view</Link>.
      </p>
      <p className="subnote">
        Preview: the newest rows are a first pass from Notion, still to be
        checked.
      </p>
      {years.map((y) => (
        <section key={y} className="log-year">
          <p className="static-label">{y}</p>
          <ul className="log-list">
            {rows
              .filter((r) => r.year === y)
              .map((r, i) => (
                <li key={`${y}-${i}`}>
                  <span className="log-date">{r.date ?? ""}</span>
                  <span>
                    {r.href ? <Link href={r.href}>{r.title}</Link> : r.title}
                    {r.where ? <span className="log-where"> · {r.where}</span> : null}
                  </span>
                  <span className="log-kind">{r.kind}</span>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
