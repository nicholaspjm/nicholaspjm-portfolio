"use client";

import { useState } from "react";
import { WorkLink } from "@/components/index-view/work-link";

export interface ListRow { id: string; year: string; month: string; name: string; text: string; kind: string; url?: string }

/** Every work, show, workshop and talk in one table, newest first. */
export function ListView({ rows, kinds }: { rows: ListRow[]; kinds: string[] }) {
  const [kind, setKind] = useState<string | null>(null);
  const shown = rows.filter((r) => !kind || r.kind === kind);
  return (
    <>
      <p className="sort-row" role="group" aria-label="Kind of work">
        {[null, ...kinds].map((k) => (
          <button key={k ?? "all"} type="button" onClick={() => setKind(k)} aria-pressed={k === kind} className={k === kind ? "on" : undefined}>{k ?? "All"}</button>
        ))}
      </p>
      <ul className="work-rows all-rows">
        {shown.map((r, i) => {
          const first = r.year !== shown[i - 1]?.year;
          return (

              <li key={r.id} className={first ? "first" : undefined}>
                <span className="yr">{first ? r.year : <span className="sr-only">{r.year}</span>}</span>
                <span className="mo">{r.month}</span>
                {r.url ? <WorkLink href={r.url}>{r.name}</WorkLink> : <span>{r.name}</span>}
                <span className="sum">{r.text}</span>
                <span className="kd">{r.kind}</span>
              </li>

          );
        })}
      </ul>
    </>
  );
}
