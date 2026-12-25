"use client";

import { useEffect, useState } from "react";

const says: Record<string, string> = {
  "": "Analytics are on in this browser.",
  off: "Analytics are off in this browser.",
  signal: "Analytics are off, as requested by this browser.",
  region: "Analytics are off in this country.",
  bot: "Analytics are off in this browser.",
};

/** Says whether this browser is measured, with a link to change it. The links
 *  are ordinary ones, so /_m/off also works typed or bookmarked. */
export function MeasureSwitch() {
  const [why, setWhy] = useState<string | null>(null);
  useEffect(() => {
    fetch("/_m/state")
      .then((r) => (r.ok ? r.json() : null))
      .then((s: { why: string } | null) => s && setWhy(s.why))
      .catch(() => {});
  }, []);
  return (
    <p>
      {why !== null && <b>{says[why] ?? says.off} </b>}
      {why === "off" ? <a href="/_m/on">Turn on</a> : (why === null || why === "") && <a href="/_m/off">{why === null ? "Turn off analytics in this browser" : "Turn off"}</a>}
    </p>
  );
}
