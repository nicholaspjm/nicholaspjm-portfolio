import type { Metadata } from "next";
import { site } from "@/content/site";
import { pageMeta } from "@/lib/seo";
import { getCVRows } from "@/lib/cv";
import { CVSheet } from "@/components/ui/cv-sheet";
import "./cv.css";

export const metadata: Metadata = pageMeta({
  title: "CV: tours, festivals, installations and teaching",
  description:
    "Curriculum vitae for Nicholas Marriott: tour and festival visuals, music videos, installations, live performance, apps and tools, talks and workshops, awards, press and education.",
  path: "/cv/",
});

export default function CVPage() {
  return (
    <>
      <h1 className="cv-title">
        <span className="cv-name">{site.name}, </span>
        Curriculum vitae
      </h1>
      <p className="cv-head">
        Artist and creative technologist, born 1999 in Aotearoa New Zealand,
        based in Naarm / Melbourne, Australia.
        <br />
        <a href={`mailto:${site.email}`}>{site.email}</a>
        <a className="cv-site" href={site.url}>
          {new URL(site.url).host}
        </a>
      </p>
      <CVSheet rows={getCVRows()} />
    </>
  );
}
