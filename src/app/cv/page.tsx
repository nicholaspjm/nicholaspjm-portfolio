import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/content/site";
import { lastUpdated } from "@/content/in-the-works";
import { pageMeta } from "@/lib/seo";
import { getListedProjects } from "@/lib/projects";
import {
  performances,
  awards,
  press,
  teaching,
  education,
} from "@/content/cv";
import { CVSheet, type CVRow } from "@/components/ui/cv-sheet";
import { Editable } from "@/components/ui/editable";

export const metadata: Metadata = {
  ...pageMeta({
    title: "CV of exhibitions, festivals, commissions & teaching",
    description:
      "Curriculum vitae for Nicholas Marriott: installations, festival and live-visual commissions, awards, press, teaching and education.",
    path: "/cv/",
  }),
  // The live page only carries a holding note (the sheet renders in dev only),
  // so keep it out of the index until it does. Drop this, and add /cv/ back to
  // sitemap.ts, when the CV goes live.
  robots: { index: false, follow: true },
};

export default function CVPage() {
  const projects = getListedProjects();

  const rows: CVRow[] = [
    ...projects.map((p) => ({
      year: p.year,
      type:
        p.section === "installation"
          ? "Installation"
          : p.section === "sketch"
            ? "Sketch"
            : "Project",
      title: p.title,
      detail: [p.summary, p.role].filter(Boolean).join(" "),
    })),
    ...performances.map((p) => ({
      year: p.year,
      type: "Performance",
      title: p.title,
      detail: p.detail ?? "",
    })),
    ...awards.map((a) => ({
      year: a.year,
      type: "Award",
      title: a.title,
      detail: a.detail ?? "",
    })),
    ...press.map((p) => ({
      year: p.year,
      type: "Press",
      title: p.title,
      detail: p.detail ?? "",
    })),
    ...teaching.map((t) => ({
      year: t.year,
      type: "Teaching",
      title: t.title,
      detail: t.detail ?? "",
    })),
    ...education.map((e) => ({
      year: e.year,
      type: "Education",
      title: e.title,
      detail: e.detail ?? "",
    })),
  ].sort((a, b) => {
    const ay = parseInt(a.year, 10) || 0;
    const by = parseInt(b.year, 10) || 0;
    return by - ay;
  });

  return (
    <>

      <h1 className="labelrow">
        <Editable id="label.cv" as="span" className="extra">
          Nicholas Marriott CV
        </Editable>
      </h1>

      {/* The CV sheet is held back from the live site for now; localhost
          still shows it so it can keep being worked on. */}
      {process.env.NODE_ENV === "development" ? (
        <>
          <p className="foot" style={{ color: "#c00" }}>
            [localhost only: the live site shows a holding note here]
          </p>
          <CVSheet rows={rows} />
        </>
      ) : (
        <p style={{ marginTop: "1.2em", maxWidth: "56ch" }}>
          <Editable id="cv.inProgress" as="span">
            The full CV is still being put together.
          </Editable>{" "}
          In the meantime every project is in the{" "}
          <Link href="/work">list view</Link>, and performances, teaching and
          press are on the <Link href="/">index</Link>. Last updated{" "}
          {lastUpdated}.
        </p>
      )}

      <p className="foot">
        b. 1999, Aotearoa New Zealand · Naarm / Melbourne, Australia ·{" "}
        <a href={`mailto:${site.email}`}>{site.email}</a> · +61 480 748 953 ·
        nicholaspjm.com · @nicholaspjm
      </p>
    </>
  );
}
