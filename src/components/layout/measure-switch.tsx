"use client";

import { useEffect, useState } from "react";

const says: Record<string, string> = {
  "": "Visits from this browser are being measured.",
  off: "Measuring is off in this browser.",
  signal: "Measuring is off: your browser asks sites not to track you.",
  region: "Measuring is off: it doesn't run in your country.",
  bot: "Measuring is off in this browser.",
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
      {why === "off" ? <a href="/_m/on">Turn it on</a> : (why === null || why === "") && <a href="/_m/off">Turn it off in this browser</a>}
    </p>
  );
}
