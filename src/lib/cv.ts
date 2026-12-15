import type { Project } from "@/types/content";
import { getListedProjects } from "@/lib/projects";
import { editableText } from "@/content/editable-text";
import { tools } from "@/content/tools";
import {
  commissions,
  performances,
  awards,
  press,
  teaching,
  education,
  type CVEntry,
} from "@/content/cv";

/**
 * The CV is assembled from content the site already keeps, so it stays
 * current without its own copy of anything:
 *   - project pages (src/content/projects + the content/ folder tree), sorted
 *     into commissions, exhibitions & installations, or festivals & live
 *     performance by their section and categories
 *   - content/cv.csv rows (via src/content/cv.ts) for everything without a
 *     page: performances, commissions, teaching, awards, press, education
 *   - src/content/tools.ts for public tools
 * Title/role overrides from editable-text.json are applied, as everywhere else.
 */

export interface CVRow {
  year: string;
  title: string;
  /** Link for the title: a project page or an external URL. */
  href?: string;
  detail?: string;
  /** Sort key: year * 100 + month (0 when the month is unknown). */
  sort: number;
}

export interface CVSection {
  id: string;
  label: string;
  /** Value of the spreadsheet's Type column for this section's rows. */
  type: string;
  rows: CVRow[];
}

const MONTHS = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];

/** year * 100 + the first month named in `text`, so rows sort newest first
 *  within a year when the month is known. */
function sortKey(year: string, text = ""): number {
  const y = parseInt(year, 10) || 0;
  const lower = text.toLowerCase();
  let month = 0;
  let at = Infinity;
  MONTHS.forEach((m, i) => {
    const pos = lower.search(new RegExp(`\\b${m}\\b`));
    if (pos !== -1 && pos < at) {
      at = pos;
      month = i + 1;
    }
  });
  return y * 100 + month;
}

const byNewest = (a: CVRow, b: CVRow) => b.sort - a.sort;

const projectHref = (slug: string) => `/work/${slug}/`;

/** First sentence of a summary, without its closing full stop. */
function firstSentence(text: string): string {
  const t = text.trim();
  const m = t.match(/^(.+?[.!?])(\s+[A-Z“"(]|$)/);
  return (m ? m[1] : t).replace(/[.]$/, "");
}

/**
 * Detail cell for a project, worded "What it was. Place, month." from the
 * page's own summary (or its role when there is no summary) and its date.
 * The year has its own column, so it is never repeated here, and a place the
 * summary already names is not named twice. Wording only: every fact comes
 * from the project file.
 */
function projectDetail(p: Project): string {
  const summary = editableText[`work.${p.slug}.summary`] ?? p.summary ?? "";
  const role = editableText[`work.${p.slug}.role`] ?? p.role ?? "";
  const what = summary ? firstSentence(summary) : role;

  // p.date is "March 2025, Boonwurrung Country", "2026, Naarm / Melbourne",
  // "September 2025", "2024-2025, Naarm / Melbourne" or just "2026".
  const raw = (p.date ?? "").trim();
  const comma = raw.indexOf(",");
  const whenPart = comma === -1 ? raw : raw.slice(0, comma).trim();
  let place = comma === -1 ? "" : raw.slice(comma + 1).trim();
  // A span of years stays; a single year (already in its column) goes.
  const when = /\d{4}\s*[-–]\s*\d{2,4}/.test(whenPart)
    ? whenPart.replace("-", "–")
    : whenPart.replace(/\b\d{4}\b/, "").trim();
  if (place && what.includes(place.split(",")[0].trim())) place = "";

  const where = [place, when].filter(Boolean).join(", ");
  return [what, where].filter(Boolean).map((x) => `${x}.`).join(" ");
}

function fromProject(p: Project): CVRow {
  const title = editableText[`work.${p.slug}.title`] ?? p.title;
  const detail = projectDetail(p);
  return {
    year: p.year,
    title,
    href: projectHref(p.slug),
    detail: detail || undefined,
    sort: sortKey(p.year, p.date),
  };
}

function fromEntry(e: CVEntry): CVRow {
  return {
    year: e.year,
    title: e.title,
    href: e.link?.href,
    detail: e.detail,
    sort: sortKey(e.year, e.detail),
  };
}

/** Every section's rows as one flat list for the CV spreadsheet, in the home
 *  page's section order (visual, installation & performance, public tools,
 *  teaching and talks, awards & press, education) and newest first within
 *  each; this is the sheet's default order. The sheet's own sort is stable, so
 *  ordering by year keeps months in order inside a year. */
export function getCVSheetRows() {
  return getCVSections().flatMap((s) =>
    s.rows.map((r) => ({
      year: r.year,
      type: s.type,
      title: r.title,
      detail: r.detail ?? "",
      href: r.href,
    })),
  );
}

const has = (p: Project, ...cats: string[]) =>
  p.categories.some((c) => cats.includes(c));

export function getCVSections(): CVSection[] {
  const projects = getListedProjects();

  // Press features (Abstracted Organica) are already a press row.
  const work = projects.filter((p) => !has(p, "Press"));

  const commissioned = work.filter(
    (p) => (p.section ?? "commissioned") === "commissioned",
  );
  const exhibited = work.filter(
    (p) =>
      (p.section ?? "commissioned") !== "commissioned" &&
      has(p, "Installation", "Exhibition"),
  );
  const performed = work.filter(
    (p) =>
      p.section === "installation" &&
      !has(p, "Installation", "Exhibition"),
  );

  // A cv.csv performance row that links to a project page stands for that
  // project: list the project (with its page link) and drop the row.
  const pages = new Set(projects.map((p) => projectHref(p.slug)));
  const csvPerformances = performances.filter(
    (e) => !(e.link && pages.has(e.link.href)),
  );

  return [
    {
      id: "commissions",
      type: "commission",
      label: "selected commissions & clients",
      rows: [
        ...commissioned.map(fromProject),
        ...commissions.map(fromEntry),
      ].sort(byNewest),
    },
    {
      id: "exhibitions",
      type: "installation",
      label: "exhibitions & installations",
      rows: exhibited.map(fromProject).sort(byNewest),
    },
    {
      id: "performance",
      type: "performance",
      label: "festivals & live performance",
      rows: [
        ...performed.map(fromProject),
        ...csvPerformances.map(fromEntry),
      ].sort(byNewest),
    },
    {
      id: "tools",
      type: "tool",
      label: "public tools",
      // tools.ts is already newest first and carries no years.
      rows: tools.map((t) => ({
        year: "",
        title: t.name,
        href: t.links[0]?.href,
        detail: `${t.summary} (${t.stack})`,
        sort: 0,
      })),
    },
    {
      id: "teaching",
      type: "teaching",
      label: "teaching, workshops & talks",
      // Undated rows (YouTube, Touch Collective) are ongoing: keep them first.
      rows: teaching.map(fromEntry).sort((a, b) => {
        if (!a.year !== !b.year) return a.year ? 1 : -1;
        return byNewest(a, b);
      }),
    },
    {
      id: "awards",
      type: "award",
      label: "awards",
      rows: awards.map(fromEntry).sort(byNewest),
    },
    {
      id: "press",
      type: "press",
      label: "press",
      rows: press.map(fromEntry).sort(byNewest),
    },
    {
      id: "education",
      type: "education",
      label: "education",
      rows: education.map(fromEntry).sort(byNewest),
    },
  ].filter((s) => s.rows.length > 0);
}
