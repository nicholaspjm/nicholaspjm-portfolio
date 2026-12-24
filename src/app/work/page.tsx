import type { Metadata } from "next";
import { Views } from "@/components/layout/views";
import { pageMeta } from "@/lib/seo";
import { getListedProjects, getProjectBySlug } from "@/lib/projects";
import { performances, teaching } from "@/content/cv";
import { gigs } from "@/content/gigs";
import { shelvesOf, works } from "@/content/works";
import { urlOf, yearOf } from "@/components/index-view/data";
import { ListView, type ListRow } from "@/components/list-view/list-view";

export const metadata: Metadata = pageMeta({
  title: "All work: visual design, installation, performance and teaching",
  description:
    "Every project by Nicholas Marriott (nicholaspjm), newest first: tour and festival visual design, music video visuals, installations, audiovisual performance, software and teaching, from Naarm / Melbourne.",
  path: "/work/",
});

const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
/** The first month named in any of these; later sorts first, undated last. */
const monthOf = (...from: (string | undefined)[]) => {
  for (const s of from) {
    const m = s?.match(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)(?:[a-z]*)\b/)?.[1];
    if (m) return m;
  }
  return "";
};
const trim = (s?: string) => s?.replace(/\.$/, "") ?? "";
const [, performance] = shelvesOf, talks = shelvesOf[shelvesOf.length - 1];

/** The works of the front page, then everything in the CV and gigs.ts that has
 *  no page of its own. */
function rows(): ListRow[] {
  const own = new Set(works.map((w) => w.slug));
  const list = [
    ...works.map((w) => ({
      name: w.name, text: w.text || w.role, url: urlOf(w), year: String(yearOf(w)),
      month: monthOf(w.slug && getProjectBySlug(w.slug)?.date), kind: shelvesOf.find((s) => s.works.includes(w.id))!.title,
    })),
    ...getListedProjects().filter((p) => !own.has(p.slug)).map((p) => ({ name: p.title, text: p.summary, url: `/work/${p.slug}/`, year: p.year, month: monthOf(p.date), kind: performance.title })),
    ...performances.filter((p) => p.year && !p.link?.href.startsWith("/work/")).map((p) => ({ name: p.title, text: trim(p.detail), url: p.link?.href, year: p.year, month: monthOf(p.detail), kind: performance.title })),
    ...teaching.filter((t) => t.year && !t.link?.href.startsWith("/work/")).map((t) => ({ name: t.title, text: trim(t.detail), url: t.link?.href, year: t.year, month: monthOf(t.detail), kind: talks.title })),
    // a show of a tour that has its own page is that page
    ...gigs.filter((g) => !works.some((w) => w.name.startsWith(g.title + ","))).map((g) => ({ name: g.title, text: g.where ? g.where[0].toUpperCase() + g.where.slice(1) : "", url: undefined, year: g.year, month: monthOf(g.date), kind: g.kind === "workshop" || g.kind === "talk" ? talks.title : performance.title })),
  ];
  return list
    .map((r, i) => ({ ...r, id: `r${i}` }))
    .sort((a, b) => Number(b.year) - Number(a.year) || MONTHS.indexOf(b.month) - MONTHS.indexOf(a.month));
}

export default function ListPage() {
  return (
    <>
      <h1 className="all-work">All work <Views now="list" /></h1>
      <ListView rows={rows()} kinds={shelvesOf.map((s) => s.title)} />
    </>
  );
}
