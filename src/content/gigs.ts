/**
 * Gig log: every smaller show, set, workshop and talk that does not warrant a
 * project page. Listed on /log, newest first, grouped by year.
 *
 * PREVIEW: these rows are a first pass from Notion and still need checking.
 */
export type GigKind = "visuals" | "vj" | "lighting" | "workshop" | "talk";

export interface Gig {
  year: string;
  /** Day and month as you'd write it, e.g. "13 Nov". Optional. */
  date?: string;
  title: string;
  where?: string;
  kind: GigKind;
}

export const gigs: Gig[] = [
  { year: "2026", date: "5 Dec", title: "Nabii", where: "Naarm / Melbourne", kind: "visuals" },
  { year: "2026", date: "13 Nov", title: "Phantasy Break", where: "Forest Limit, Tokyo", kind: "visuals" },
  { year: "2026", date: "29 Sep", title: "Lighting workshop", kind: "workshop" },
  { year: "2026", date: "24 Jul", title: "Felt", where: "library portal", kind: "visuals" },
  { year: "2026", date: "28 Feb", title: "Felt", where: "Second Skin", kind: "visuals" },
];
