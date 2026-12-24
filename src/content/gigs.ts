/**
 * Gig log: every smaller show, set, workshop and talk that does not warrant a
 * project page. Part of the list (/work/).
 *
 * Add rows here; the CV's performance and teaching rows are in the list too.
 */
export type GigKind = "visuals" | "vj" | "lighting" | "workshop" | "talk" | "radio";

export interface Gig {
  year: string;
  /** Day and month as you'd write it, e.g. "13 Nov". Optional. */
  date?: string;
  title: string;
  where?: string;
  kind: GigKind;
}

export const gigs: Gig[] = [
  { year: "2026", date: "5 Dec", title: "Nabii", where: "live visual design", kind: "visuals" },
  { year: "2026", date: "29 Sep", title: "Lighting workshop", kind: "workshop" },
  { year: "2026", date: "24 Jul", title: "Felt", where: "library portal", kind: "visuals" },
  { year: "2026", date: "20 Mar", title: "Luminous Festival", where: "art installation", kind: "visuals" },
  { year: "2026", date: "28 Feb", title: "Felt", where: "Second Skin", kind: "visuals" },
  { year: "2025", date: "Aug", title: "Area 3000 Radio", where: "Sick Sad Social Club, episode 3, with Nekoea", kind: "radio" },
  { year: "2024", date: "17 Aug", title: "Astroverse", where: "immersive art for Open Seen and Platform Presents, Rubix Warehouse, Naarm / Melbourne", kind: "visuals" },
  { year: "2024", title: "D'shut, final event", where: "live audiovisual performance with Steve Pan, Brunswick, Naarm / Melbourne", kind: "visuals" },
];
