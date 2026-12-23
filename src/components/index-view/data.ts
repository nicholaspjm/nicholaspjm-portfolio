import { asset } from "@/lib/asset";
import { getProjectBySlug } from "@/lib/projects";
import { shelvesOf, words, works, type Work } from "@/content/works";
import type { FigureData } from "./engine";

export const byId = Object.fromEntries(works.map((w) => [w.id, w])) as Record<string, Work>;

export const urlOf = (w: Work) => (w.slug ? `/work/${w.slug}/` : (w.href ?? "/"));
/** The same address for a plain <a>, which does not add the base path itself. */
export const hrefOf = (w: Work) => (/^https?:/.test(urlOf(w)) ? urlOf(w) : asset(urlOf(w)));
export const yearOf = (w: Work) => w.year ?? (w.slug && getProjectBySlug(w.slug)?.year) ?? "";
export const picture = (path?: string) => (path ? asset(`/images/${path}`) : null);

export function figureData(mode: FigureData["mode"]): FigureData {
  const order = shelvesOf.flatMap((s) => s.works);
  const pick = (kind: string) => words.filter((w) => w.kind === kind).map((w) => w.id);
  return {
    mode,
    works: order.map((id) => {
      const w = byId[id];
      return {
        id,
        still: picture(w.still),
        clip: w.clip ? asset(`/videos/projects/${w.clip}`) + (w.start ? `#t=${w.start}` : "") : null,
      };
    }),
    has: Object.fromEntries(words.map((w) => [w.id, w.works])),
    kinds: pick("kind"),
    techniques: pick("technique"),
    places: pick("place"),
    breaks: shelvesOf.slice(1).map((s) => s.works.find((id) => byId[id].still)!),
  };
}

/** Works that share the most with this one, for the foot of its page.
 *  Nearly everything is made in TouchDesigner, so that word is no guide. */
export function related(id: string, n: number): Work[] {
  const shared = (o: string) => words.filter((w) => w.id !== "touchdesigner" && w.works.includes(id) && w.works.includes(o)).length;
  const shelf = shelvesOf.find((s) => s.works.includes(id));
  return works
    .filter((w) => w.id !== id && w.still && w.slug)
    .map((w) => ({ w, score: shared(w.id) * 2 + (shelf?.works.includes(w.id) ? 1 : 0) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
    .map((x) => x.w);
}
