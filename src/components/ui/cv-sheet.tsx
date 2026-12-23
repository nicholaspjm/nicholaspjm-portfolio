"use client";

import { useState } from "react";
import Link from "next/link";
import type { CVRow } from "@/lib/cv";

type Section = CVRow["section"];
type Col = "section" | "year" | "title" | "detail" | "place";

/** `name` heads the rows, `tab` is the same thing short enough for a tab. */
const SECTIONS: Record<Section, { name: string; tab: string }> = {
  tour: { name: "Tours and concerts", tab: "Tours and concerts" },
  video: { name: "Music videos, commercials, album artwork", tab: "Videos and commercials" },
  installation: { name: "Installations and artworks", tab: "Installations" },
  performance: { name: "Festivals and live performance", tab: "Festivals" },
  software: { name: "Apps and tools", tab: "Apps and tools" },
  teaching: { name: "Talks and workshops", tab: "Talks and workshops" },
  award: { name: "Awards", tab: "Awards" },
  press: { name: "Press", tab: "Press" },
  education: { name: "Education", tab: "Education" },
};

const COLS: { id: Col; letter: string; name: string }[] = [
  { id: "section", letter: "A", name: "Section" },
  { id: "year", letter: "B", name: "Year" },
  { id: "title", letter: "C", name: "Title" },
  { id: "detail", letter: "D", name: "Detail" },
  { id: "place", letter: "E", name: "Where and when" },
];

const cell = (r: CVRow, c: Col) => (c === "section" ? SECTIONS[r.section].name : r[c]);

/** Keeps "26 September" and "Naarm /" together at the end of a line. */
const keep = (s: string) => s.replace(/(\d) (?=[A-Z])|(Naarm) (?=\/)/g, "$1$2\u00a0");

function toCSV(rows: CVRow[]) {
  const line = (cells: string[]) =>
    cells.map((s) => `"${s.replaceAll('"', '""')}"`).join(",");
  return [
    line([...COLS.map((c) => c.name), "Link"]),
    ...rows.map((r) =>
      line([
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
 * The CV as a spreadsheet: a tab for each section, columns that sort, a search,
 * a download and a print layout. Text wraps, so every row can be read as it
 * stands. In the default order a section is one merged cell beside its rows and
 * each year is written once. On phones the rows become a list (see cv.css).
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
      (!needle || COLS.some((c) => cell(r, c.id).toLowerCase().includes(needle))),
  );
  if (sort) {
    const { col, up } = sort;
    visible.sort(
      (a, b) =>
        cell(a, col).localeCompare(cell(b, col), "en", { numeric: true }) * (up ? 1 : -1),
    );
  }

  /** First click sorts (years newest first), the second turns it round, the
   *  third goes back to the CV's own order. */
  const sortBy = (col: Col) => {
    const first = col !== "year";
    setSort(sort?.col !== col ? { col, up: first } : sort.up === first ? { col, up: !first } : null);
  };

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

      <table className={sort ? "cv-grid sorted" : "cv-grid"}>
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
          {visible.map((r, i) => {
            const above = visible[i - 1];
            const opens = !sort && above?.section !== r.section;
            const sameYear =
              (!sort || sort.col === "year") && !opens && above?.year === r.year;
            return (
              <tr key={`${r.section}-${r.title}`} className={opens ? "opens" : undefined}>
                <td className="n" aria-hidden="true">
                  {i + 2}
                </td>
                {(sort || opens) && (
                  <th
                    className="section"
                    scope={sort ? undefined : "rowgroup"}
                    rowSpan={sort ? 1 : visible.filter((v) => v.section === r.section).length}
                  >
                    <span>{SECTIONS[r.section].name}</span>
                  </th>
                )}
                <td className={sameYear ? "year same" : "year"}>
                  <span>{r.year || "undated"}</span>
                </td>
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
            );
          })}
        </tbody>
      </table>
      <p className="cv-none" role="status">
        {visible.length === 0 && "Nothing on the CV matches that search."}
      </p>
    </div>
  );
}
