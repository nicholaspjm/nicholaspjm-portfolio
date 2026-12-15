import type { Metadata } from "next";
import { site } from "@/content/site";
import { lastUpdated } from "@/content/in-the-works";
import { pageMeta } from "@/lib/seo";
import { getCVSheetRows } from "@/lib/cv";
import { CVSheet } from "@/components/ui/cv-sheet";
import { Editable } from "@/components/ui/editable";
import "./cv.css";

export const metadata: Metadata = pageMeta({
  title: "CV of exhibitions, festivals, commissions & teaching",
  description:
    "Curriculum vitae for Nicholas Marriott: commissions, installations, festival and live-visual performance, teaching, awards, press, public tools and education.",
  path: "/cv/",
});

export default function CVPage() {
  // Rows come from the project pages, content/cv.csv and the tools list (see
  // src/lib/cv.ts), so the sheet stays current without its own copy.
  const rows = getCVSheetRows();
  const domain = new URL(site.url).host;

  return (
    <>
      <h1 className="labelrow" style={{ marginTop: "0.6em" }}>
        <Editable id="label.cv" as="span" className="extra">
          nicholas marriott, cv
        </Editable>
      </h1>

      <p className="foot cv-head">
        b. 1999, Aotearoa New Zealand · based in Naarm / Melbourne, Australia
        <br />
        <a href={`mailto:${site.email}`}>{site.email}</a> ·{" "}
        <a href={site.url}>{domain}</a> ·{" "}
        <a
          href="https://instagram.com/nicholaspjm"
          target="_blank"
          rel="noreferrer"
        >
          @nicholaspjm
        </a>
        <br />
        Last updated {lastUpdated}.
      </p>

      <CVSheet rows={rows} />
    </>
  );
}
