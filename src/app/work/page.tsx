import type { Metadata } from "next";
import { getListedProjects } from "@/lib/projects";
import { pageMeta } from "@/lib/seo";
import { performances } from "@/content/cv";
import { tools } from "@/content/tools";
import { WorkIndex, type WorkItem } from "./work-index";

export const metadata: Metadata = pageMeta({
  title: "Work in TouchDesigner, projection & live visuals",
  description:
    "Selected TouchDesigner and real-time projects from Naarm / Melbourne: projection design, audio-reactive visuals, interactive installation and live visuals for festivals, artists and brands.",
  path: "/work/",
});

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export default function WorkPage() {
  const all = getListedProjects();
  const projects: WorkItem[] = all.map((p) => ({
    slug: p.slug,
    title: p.title,
    year: p.year,
    date: p.date,
    section: p.section ?? "commissioned",
    summary: p.summary,
    categories: p.categories,
  }));

  // Everything else that belongs in the index but never got a page of its own:
  // performances from the CV and the public tools. Listed, not linked.
  const extraPerformances: WorkItem[] = performances
    // a row that links to a project page is already in the list as that project
    .filter((e) => e.year && !e.link?.href.startsWith("/work/"))
    .map((e) => ({
      slug: `perf-${slugify(e.title)}`,
      title: e.title,
      year: e.year,
      summary: e.detail ?? "",
      categories: ["Performance", "Live Visuals"],
      section: "installation",
      unlinked: true,
    }));

  const extraTools: WorkItem[] = tools
    .filter((t) => !all.some((p) => p.title.toLowerCase() === t.name.toLowerCase()))
    .map((t) => ({
      slug: `tool-${slugify(t.name)}`,
      title: t.name,
      year: "", // tools are ongoing; no single year to show
      summary: t.summary,
      categories: ["Tool", "Personal"],
      section: "sketch",
      unlinked: true,
    }));

  const listed = [...projects, ...extraPerformances, ...extraTools];

  return <WorkIndex projects={listed} />;
}
