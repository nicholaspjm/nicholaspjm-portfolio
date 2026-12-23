import { asset } from "@/lib/asset";
import { getProjectBySlug } from "@/lib/projects";
import { tools, type Tool } from "@/content/tools";
import { selected, shelvesOf, stacked, words, works, type Work } from "@/content/works";
import type { FigureData } from "./engine";

export const byId = Object.fromEntries(works.map((w) => [w.id, w])) as Record<string, Work>;

export const urlOf = (w: Work) => (w.slug ? `/work/${w.slug}/` : (w.href ?? "/"));
/** The same address for a plain <a>, which does not add the base path itself. */
export const hrefOf = (w: Work) => (/^https?:/.test(urlOf(w)) ? urlOf(w) : asset(urlOf(w)));
export const yearOf = (w: Work) => w.year ?? (w.slug && getProjectBySlug(w.slug)?.year) ?? "";
export const picture = (path?: string) => (path ? asset(`/images/${path}`) : null);

/** Tools named on the front page. One that is also a work shares its picture;
 *  the others show as a card of text until there is a picture of them. */
const shownTools: [string, string?][] = [["Woven Touch", "woven"], ["gobo", "gobo"], ["datamosh"], ["palette chooser"], ["nts desktop"]];
export interface ShownTool { id: string; pic: string; tool: Tool; get: string }
export const frontTools: ShownTool[] = shownTools.map(([name, work]) => {
  const tool = tools.find((t) => t.name === name)!, id = `tool-${name.toLowerCase().replace(/ /g, "-")}`;
  return { id, pic: work ?? id, tool, get: tool.links[tool.links.length - 1].href };
});
export const cards = frontTools.filter((t) => t.pic === t.id);

const pictured = (id: string) => !!byId[id].still;
/** A phone lists every work, a section at a time, the selected ones first. */
export const phoneShelves = shelvesOf.map((s) => {
  const rank = (id: string) => (!pictured(id) ? 99 : (selected.flat().indexOf(id) + 1) || 98);
  return { ...s, works: [...s.works].sort((a, b) => rank(a) - rank(b)) };
});

export function figureData(): FigureData {
  const pick = (kind: string) => words.filter((w) => w.kind === kind).map((w) => w.id);
  return {
    works: [
      ...works.map((w) => ({
        id: w.id,
        still: picture(w.still),
        clip: w.clip ? asset(`/videos/projects/${w.clip}`) + (w.start ? `#t=${w.start}` : "") : null,
      })),
      ...cards.map((t) => ({ id: t.id, still: "card", clip: null })),
    ],
    has: Object.fromEntries(words.map((w) => [w.id, w.works])),
    kinds: pick("kind"),
    techniques: pick("technique"),
    places: pick("place"),
    tools: Object.fromEntries(frontTools.map((t) => [t.id, t.pic])),
    front: selected.flat(),
    stack: stacked.flat(),
    stackBreaks: stacked.slice(1).map((g) => g[0]),
    phone: phoneShelves.flatMap((s) => s.works).filter(pictured),
    phoneBreaks: phoneShelves.slice(1).map((s) => s.works.find(pictured)!),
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
