import { BUILD_DATE } from "./build-info";

/**
 * Recent work that has happened but is not written up on the site yet. It is
 * named on the index and the list view so the gap reads as deliberate rather
 * than missing. Once an entry gets its own project page, delete it here.
 */
export interface InTheWorksEntry {
  title: string;
  detail?: string;
}

export const inTheWorks: InTheWorksEntry[] = [
  { title: "Avenged Sevenfold world tour", detail: "Visuals for “See You Later”, including Rock in Rio." },
  { title: "Nabii Asia tour" },
  { title: "Thread Asia tour" },
  { title: "Nū", detail: "Meredith Music Festival, and opening for Saul Williams at RISING." },
  { title: "A3 Festival 2026" },
  { title: "System Error", detail: "Platform, July 2026." },
];

/** The deploy date as prose, e.g. "14 December 2026". BUILD_DATE is rewritten
 *  on every build, so this is when the live site last changed. */
export const lastUpdated = new Date(`${BUILD_DATE}T00:00:00`).toLocaleDateString(
  "en-GB",
  { day: "numeric", month: "long", year: "numeric" },
);
