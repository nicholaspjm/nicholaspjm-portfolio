/**
 * Curriculum vitae data. The source of truth is content/cv.csv, a spreadsheet
 * you can open in Excel / Numbers / Google Sheets. Edit rows there, save the
 * file back, and run `npm run scan-images` (or restart dev); the scan
 * regenerates src/content/cv-data.ts from it. Rows keep their file order.
 */
import { cvEntries, type CVEntry } from "./cv-data";

export { cvEntries };
export type { CVEntry };

/** Rows of some sections for the plainer lists elsewhere on the site, which
 *  have one text cell and leave the year empty for ongoing work. */
const plain = (...sections: CVEntry["section"][]): CVEntry[] =>
  cvEntries
    .filter((e) => sections.includes(e.section))
    .map((e) => ({
      ...e,
      year: /^\d/.test(e.year) ? e.year : "",
      detail: [e.detail, e.place && `${e.place}.`].filter(Boolean).join(" ") || undefined,
    }));

export const performances = plain("tour", "performance");
export const awards = plain("award");
export const press = plain("press");
export const teaching = plain("teaching");
export const education = plain("education");
