import type { Project } from "@/types/content";
import { getListedProjects } from "@/lib/projects";
import { editableText } from "@/content/editable-text";
import { tools } from "@/content/tools";
import { devWork } from "@/content/dev";
import { cvEntries, type CVEntry } from "@/content/cv";

/**
 * The CV is content/cv.csv, plus anything on the site that has no row there
 * yet, so new work shows up without being listed twice:
 *   - a project page, unless a row links to it
 *   - an app or public tool, unless a row has its name
 */

export interface CVRow {
  section: CVEntry["section"];
  year: string;
  title: string;
  /** What it was and what was done. */
  detail: string;
  /** The month, where it is known: "Dec". */
  month: string;
  /** Where. */
  place: string;
  /** Link for the title: a project page or an external URL. */
  href?: string;
}

const MONTHS = [
  "january", "february", "march", "april", "may", "june", "july",
  "august", "september", "october", "november", "december",
];

const AMONTH = MONTHS.map((m) => m[0].toUpperCase() + m.slice(1)).join("|");
/** The date has a column of its own, so it comes out of the place: "Austin,
 *  Texas, 13 March" is Mar, and "Austin, Texas". A row with several dates
 *  keeps them where they are. */
function dated(r: CVRow): CVRow {
  if (r.place.includes(";")) return r;
  const found = r.place.match(new RegExp(`(?:^|, )(?:Released |Launched )?(?:\\d+ )?(${AMONTH})(?: (?:to|and) (${AMONTH}))?(?=,|$)`));
  if (!found) return { ...r, place: r.place.replace(/, since (\d{4})$/, "") };
  const short = (m?: string) => m?.slice(0, 3);
  return { ...r, month: [short(found[1]), short(found[2])].filter(Boolean).join("–"), place: r.place.replace(found[0], "").replace(/^, /, "") };
}

/** Year, then the first month named in `place`. Ongoing work comes first and
 *  undated work last. */
function sortKey(r: CVRow): number {
  const words = r.place.toLowerCase().split(/[^a-z]+/);
  const month = MONTHS.indexOf(words.find((w) => MONTHS.includes(w)) ?? "") + 1;
  return (r.year === "ongoing" ? 9999 : parseInt(r.year, 10) || 0) * 100 + month;
}

const projectHref = (slug: string) => `/work/${slug}/`;

function sectionOf(p: Project): CVRow["section"] {
  const is = (...cats: string[]) => p.categories.some((c) => cats.includes(c));
  if (is("Talk")) return "teaching";
  if (is("Tool")) return "software";
  if (is("Tour", "Touring")) return "tour";
  if (is("Music Video", "Commercial", "VFX", "Design")) return "video";
  if (is("Installation", "Exhibition", "Personal")) return "installation";
  return "performance";
}

function fromProject(p: Project): CVRow {
  const text = (key: string, fallback = "") => editableText[`work.${p.slug}.${key}`] ?? fallback;
  // "March 2025, Boonwurrung Country" becomes "Boonwurrung Country, March":
  // the year has its own column.
  const [when = "", ...where] = (p.date ?? "").split(",").map((s) => s.trim());
  const month = when.replace(/\b\d{4}\b/g, "").replace(/^[\s–-]+|[\s–-]+$/g, "");
  return {
    section: sectionOf(p),
    year: p.year,
    title: text("title", p.title),
    detail: text("summary", p.summary),
    month: "",
    place: [...where, month].filter(Boolean).join(", "),
    href: projectHref(p.slug),
  };
}

/** Every row in the home page's order (touring and video work, installations,
 *  performance, software, teaching, then awards, press and education), newest
 *  first within each. */
export function getCVRows(): CVRow[] {
  const rows: CVRow[] = cvEntries.map((e) => ({
    section: e.section,
    year: e.year,
    title: e.title,
    detail: e.detail ?? "",
    month: "",
    place: e.place ?? "",
    href: e.link?.href,
  }));
  const links = new Set(rows.map((r) => r.href));
  const names = new Set(rows.map((r) => r.title.toLowerCase()));

  for (const p of getListedProjects()) {
    if (!links.has(projectHref(p.slug)) && !names.has(p.title.toLowerCase())) {
      rows.push(fromProject(p));
      names.add(p.title.toLowerCase());
    }
  }
  // "this site" is in the developer list but is not work to put on a CV
  const software: { name: string; year?: string; summary: string; links: { href: string }[] }[] = [
    ...devWork.filter((d) => d.slug !== "portfolio"),
    ...tools,
  ];
  for (const t of software) {
    if (names.has(t.name.toLowerCase())) continue;
    names.add(t.name.toLowerCase());
    rows.push({
      section: "software",
      year: t.year ?? "",
      title: t.name,
      detail: t.summary,
      month: "",
      place: "",
      href: t.links[0]?.href,
    });
  }

  const order: CVRow["section"][] = [
    "tour", "video", "installation", "performance", "software",
    "teaching", "award", "press", "education",
  ];
  return order.flatMap((s) =>
    rows.filter((r) => r.section === s).sort((a, b) => sortKey(b) - sortKey(a)).map(dated),
  );
}
