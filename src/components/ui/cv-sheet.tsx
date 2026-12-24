"use client";

import { Fragment, useState } from "react";
import Link from "next/link";
import type { CVRow } from "@/lib/cv";

type Section = CVRow["section"];
type Col = "year" | "title" | "detail" | "place";

/** `name` heads the rows, `tab` is the same thing short enough for a tab. */
const SECTIONS: Record<Section, { name: string; tab: string }> = {
  tour: { name: "Tour and concert visuals", tab: "Tour and concert visuals" },
  video: { name: "Music video, commercial and album visuals", tab: "Video and commercial" },
  installation: { name: "Installations and artworks", tab: "Installations" },
  performance: { name: "Festival visuals and performance", tab: "Festivals and performance" },
  software: { name: "Software and tools", tab: "Software and tools" },
  teaching: { name: "Talks and workshops", tab: "Talks and workshops" },
  award: { name: "Awards", tab: "Awards" },
  press: { name: "Press", tab: "Press" },
  education: { name: "Education", tab: "Education" },
};

const COLS: { id: Col; letter: string; name: string }[] = [
  { id: "year", letter: "A", name: "Date" },
  { id: "title", letter: "B", name: "Title" },
  { id: "detail", letter: "C", name: "Description" },
  { id: "place", letter: "D", name: "Location" },
];

/** "Dec 2026", "2025", "ongoing" */
const when = (r: CVRow) => [r.month, r.year || "undated"].filter(Boolean).join(" ");
const cell = (r: CVRow, c: Col) => (c === "year" ? when(r) : r[c]);

/** Keeps "26 September" and "Naarm /" together at the end of a line. */
const keep = (s: string) => s.replace(/(\d) (?=[A-Z])|(Naarm) (?=\/)/g, "$1$2\u00a0");

function toCSV(rows: CVRow[]) {
  const line = (cells: string[]) =>
    cells.map((s) => `"${s.replaceAll('"', '""')}"`).join(",");
  return [
    line(["Section", ...COLS.map((c) => c.name), "Link"]),
    ...rows.map((r) =>
      line([
        SECTIONS[r.section].name,
        ...COLS.map((c) => cell(r, c.id)),
        r.href ? new URL(r.href, window.location.origin).href : "",
      ]),
    ),
  ].join("\r\n");
}

function download(rows: CVRow[]) {
  // the mark at the start tells Excel the file is UTF-8
  const url = URL.createObjectURL(
    new Blob(["\ufeff" + toCSV(rows)], { type: "text/csv;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "Nicholas_Marriott_CV.csv";
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * The CV as a spreadsheet: a tab for each section, columns that sort inside
 * their section, a search, a download and a print layout. A row is a date, a
 * title, what it was and where. On phones the rows become a list (see cv.css).
 */
export function CVSheet({ rows }: { rows: CVRow[] }) {
  const [tab, setTab] = useState<Section | null>(null);
  const [sort, setSort] = useState<{ col: Col; up: boolean } | null>(null);
  const [find, setFind] = useState("");

  const tabs = [...new Set(rows.map((r) => r.section))];
  const needle = find.trim().toLowerCase();
  const visible = rows.filter(
    (r) =>
      (!tab || r.section === tab) &&
      (!needle || [SECTIONS[r.section].name, ...COLS.map((c) => cell(r, c.id))].some((t) => t.toLowerCase().includes(needle))),
  );
  const parts = tabs
    .map((section) => ({ section, list: visible.filter((r) => r.section === section) }))
    .filter((p) => p.list.length > 0);
  // the CV's own order is newest first already
  if (sort)
    for (const { list } of parts) {
      if (sort.col === "year") { if (sort.up) list.reverse(); }
      else list.sort((a, b) => cell(a, sort.col).localeCompare(cell(b, sort.col), "en", { numeric: true }) * (sort.up ? 1 : -1));
    }

  /** First click sorts (years newest first), the second turns it round, the
   *  third goes back to the CV's own order. */
  const sortBy = (col: Col) => {
    const first = col !== "year";
    setSort(sort?.col !== col ? { col, up: first } : sort.up === first ? { col, up: !first } : null);
  };

  let at = 1;
  const line = () => ++at;

  return (
    <div className="cv-sheet">
      <p className="cv-actions">
        <button onClick={() => window.print()}>Print or save as PDF</button>
        <button onClick={() => download(rows)}>Download as a spreadsheet</button>
      </p>

      <div className="cv-bar">
        <div className="cv-tabs" role="group" aria-label="Sections of the CV">
          {[null, ...tabs].map((t) => (
            <button key={t ?? "all"} aria-pressed={t === tab} onClick={() => setTab(t)}>
              {t ? SECTIONS[t].tab : "All"}
            </button>
          ))}
        </div>
        <input
          className="cv-find"
          type="search"
          placeholder="Search"
          aria-label="Search the CV"
          value={find}
          onChange={(e) => setFind(e.target.value)}
        />
      </div>

      <table className="cv-grid">
        <thead>
          <tr className="letters" aria-hidden="true">
            <td className="n" />
            {COLS.map((c) => (
              <td key={c.id} className={c.id}>
                {c.letter}
              </td>
            ))}
          </tr>
          <tr className="names">
            <td className="n" aria-hidden="true">
              1
            </td>
            {COLS.map((c) => (
              <th
                key={c.id}
                className={c.id}
                scope="col"
                aria-sort={sort?.col !== c.id ? undefined : sort.up ? "ascending" : "descending"}
              >
                <button onClick={() => sortBy(c.id)} title={`Sort by ${c.name.toLowerCase()}`}>
                  {c.name}
                  {sort?.col === c.id && (sort.up ? " ↑" : " ↓")}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {parts.map(({ section, list }) => (
            <Fragment key={section}>
              <tr className="head">
                <td className="n" aria-hidden="true">{line()}</td>
                <th colSpan={COLS.length} scope="rowgroup">{SECTIONS[section].name}</th>
              </tr>
              {list.map((r) => (
                <tr key={r.title}>
                  <td className="n" aria-hidden="true">{line()}</td>
                  <td className="year">{when(r)}</td>
                  <td className="title">
                    {!r.href ? (
                      r.title
                    ) : r.href.startsWith("/") ? (
                      <Link href={r.href}>{r.title}</Link>
                    ) : (
                      <a href={r.href} target="_blank" rel="noreferrer">
                        {r.title}
                      </a>
                    )}
                  </td>
                  <td className="detail">{keep(r.detail)}</td>
                  <td className="place">{keep(r.place)}</td>
                </tr>
              ))}
            </Fragment>
          ))}
        </tbody>
      </table>
      <p className="cv-none" role="status">
        {visible.length === 0 && "Nothing on the CV matches that search."}
      </p>
    </div>
  );
}
