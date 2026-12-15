import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/content/site";
import { lastUpdated } from "@/content/in-the-works";
import { pageMeta } from "@/lib/seo";
import { getCVSections, type CVRow } from "@/lib/cv";
import { Editable } from "@/components/ui/editable";
import styles from "./cv.module.css";

export const metadata: Metadata = pageMeta({
  title: "CV of exhibitions, festivals, commissions & teaching",
  description:
    "Curriculum vitae for Nicholas Marriott: commissions, installations, festival and live-visual performance, teaching, awards, press, public tools and education.",
  path: "/cv/",
});

function RowTitle({ row }: { row: CVRow }) {
  if (!row.href) return <span className={styles.title}>{row.title}</span>;
  if (row.href.startsWith("/")) {
    return (
      <Link href={row.href} className={styles.title}>
        {row.title}
      </Link>
    );
  }
  return (
    <a
      href={row.href}
      className={styles.title}
      target="_blank"
      rel="noreferrer"
    >
      {row.title}
    </a>
  );
}

export default function CVPage() {
  const sections = getCVSections();
  const domain = new URL(site.url).host;

  return (
    <>
      <h1 className="labelrow" style={{ marginTop: "0.6em" }}>
        <Editable id="cv.label.title" as="span" className="extra">
          nicholas marriott, cv
        </Editable>
      </h1>

      <p className={`foot ${styles.head}`}>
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

      {sections.map((s) => (
        <section key={s.id} className={styles.section} id={s.id}>
          <h2 className="labelrow tight">
            <Editable id={`cv.label.${s.id}`} as="span" className="extra">
              {s.label}
            </Editable>
          </h2>
          <ul className={styles.list}>
            {s.rows.map((r, i) => (
              <li key={`${s.id}-${i}`} className={styles.row}>
                <span className={styles.year}>{r.year}</span>
                <span>
                  <RowTitle row={r} />
                  {r.detail && (
                    <>
                      <br />
                      {r.detail}
                    </>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
