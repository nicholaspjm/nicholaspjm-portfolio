import { mapJoins, mapNodes } from "@/content/map";
import { Views } from "@/components/layout/views";
import { groups, shelvesOf, words, works, type Group } from "@/content/works";
import { byId, figureData, hrefOf, strip, urlOf, yearOf } from "./data";
import shapes from "@/content/stack.json";
import { asset } from "@/lib/asset";
import { getProjectBySlug } from "@/lib/projects";
import { Figure } from "./figure";
import { PhoneIndex, type PhoneWord } from "./phone-index";
import type { Graph } from "./phone-lines";
import { PracticeMap } from "./practice-map";
import { PracticeRing } from "./practice-ring";
import { WorkCell } from "./work-cell";
import { WorkLink } from "./work-link";

const left = groups.filter((g) => g.kind !== "place");
const right = groups.filter((g) => g.kind === "place");

function Words({ list, cls }: { list: Group[]; cls: string }) {
  return (
    <div className={`col ${cls}`}>
      {list.map((g) => (
        <div className="g" key={g.words[0].id}>
          {g.title && <b className="h">{g.title}</b>}
          {g.words.map((w) => (
            <button type="button" key={w.id} data-id={w.id} className={g.kind === "technique" ? "k q" : "k"}>
              {w.name}
              {w.note && <small>{w.note}</small>}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}

/** The words, the works and the pictures, joined by lines. */
function Plate() {
  return (
    <div className="first-screen">
      <div className="fig" data-fig>
        <svg aria-hidden />
        <Words list={left} cls="col-kinds" />
        <div className="col col-works">
          {shelvesOf.map((s) => (
            <div className="g" key={s.title}>
              {s.works.map((id) => (
                <WorkLink key={id} data-id={id} className="p" href={urlOf(byId[id])}>
                  {byId[id].name}
                </WorkLink>
              ))}
            </div>
          ))}
        </div>
        <Words list={right} cls="col-places" />
        <div className="views" data-views>
          <b className="h">All work</b>
          <p><Views /></p>
        </div>
        <div className="stack" data-stack>
          {works.map((w) => w.still ? (
            <WorkLink key={w.id} data-id={w.id} className="b" href={urlOf(w)} tabIndex={-1} aria-hidden style={{ backgroundImage: `url("${strip(w.id, "strip")}")` }}>
              <picture>
                {/* a phone has its own front page and does not need these */}
                <source media="(max-width: 899px)" srcSet="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" />
                <img src={strip(w.id, 720)} srcSet={`${strip(w.id, 720)} 720w, ${strip(w.id, 1440)} 1440w, ${strip(w.id, 2160)} 2160w`} sizes="(max-width: 899px) 100vw, 42vw" alt="" />
              </picture>
            </WorkLink>
          ) : (
            // no picture yet: a plain plate with the name on it
            <WorkLink key={w.id} data-id={w.id} className="b plate" href={urlOf(w)} tabIndex={-1} aria-hidden>
              <span>{w.name}</span>
              <small>No image yet</small>
            </WorkLink>
          ))}
        </div>
      </div>
      <p className="cap" data-cap />
      <div hidden data-notes>
        {works.map((w) => (
          <span key={w.id} data-id={w.id}>
            <a href={hrefOf(w)}>{w.name}</a>
            <span>
              {"  "}
              {w.role}. {yearOf(w)}
            </span>
            <br />
            {w.text}
          </span>
        ))}
        {words.map((w) => (
          <span key={w.id} data-id={w.id}>
            <b>{w.name}</b>
            <br />
            <button type="button" data-more>{w.works.length === 1 ? "See the project" : `See all ${w.works.length} projects`} in the pictures below</button>
          </span>
        ))}
      </div>
    </div>
  );
}

/** Everything as pictures, a shelf at a time. */
function Wall() {
  return (
    <div className="wall" data-wall>
      <p className="bar" data-only hidden>
        <b />
        <button type="button">Show all projects</button>
      </p>
      {shelvesOf.map((s) => {
        const pics = s.wall.filter((id) => byId[id].still).length;
        // the large one takes two rows beside two small ones; what is left over
        // after that closes the last row in halves rather than leaving a hole; four make two rows of two
        const odd = (pics - 3) % 3;
        const size = (i: number) =>
          pics < 3 || pics === 4 ? "half" : i === 0 ? "large" : i > 2 && odd && i >= pics - (odd === 1 ? 4 : 2) ? "half" : "";
        return (
          <section key={s.title}>
            <div className="side">
              <h2>{s.title}</h2>
              {s.kinds.map((k) => (
                <button type="button" key={k.id} data-word={k.id}>
                  {k.name}
                </button>
              ))}
            </div>
            <div className="grid">
              {s.wall.map((id, i) => (
                <WorkCell key={id} work={byId[id]} size={size(i)} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

const shots = works.map((w) => ({ id: w.id, name: w.name, about: `${w.role}, ${yearOf(w)}`, text: w.text, url: urlOf(w), still: w.still ? strip(w.id, 720) : null, whole: w.whole }));

/** When a work was, from its project page: "November 2026, Lardner Park" is 2026.11, and 0 where there is no month. */
const MONTHS = "January February March April May June July August September October November December".split(" ");
const when = (id: string) => { const d = (byId[id].slug && getProjectBySlug(byId[id].slug!)?.date) || "", m = MONTHS.findIndex((n) => d.includes(n)) + 1; return m ? Number(d.match(/\d{4}/)![0]) * 100 + m : 0; };
/** The same works for a phone, which has its own front page. */
const label = Object.fromEntries(mapNodes.map((n) => [n.id, n.short ?? n.label]));
const onPhone = shelvesOf.flatMap((s) => s.wall.map((id, i) => ({ w: byId[id], first: i === 0 }))).map(({ w, first }) => ({
  id: w.id, name: w.name.split(", ")[0], what: w.name.split(", ").slice(1).join(", ") || w.role, month: when(w.id) ? `${MONTHS[(when(w.id) % 100) - 1]} ${yearOf(w)}` : String(yearOf(w)), short: label[w.id], role: w.role, year: String(yearOf(w)), text: w.text, url: urlOf(w), shape: (shapes as Record<string, number>)[w.id] ?? 1.5, first,
  pic: w.still ? strip(w.id, 720) : null, tiny: w.still ? strip(w.id, "strip") : null, set: `${strip(w.id, 720)} 720w, ${strip(w.id, 1440)} 1440w`, clip: w.clip ? asset(`/videos/projects/${w.clip}`) + (w.start ? `#t=${w.start}` : "") : null,
}));

const under = (...ids: string[]) => { const has = new Set(words.filter((w) => ids.includes(w.id)).flatMap((w) => w.works)); return onPhone.filter((w) => has.has(w.id)).map((w) => w.id); };
/** The last dozen shows with a date to them, newest first. */
const gigs = under("tour-visuals", "festival-stage-visuals", "live-audiovisual-performance").filter(when).sort((a, b) => when(b) - when(a)).slice(0, 12);

/** What a phone calls things: plain words anyone would know. */
const phoneWords: PhoneWord[] = [
  { id: "recent-gigs", name: "recent gigs", works: gigs },
  // made for someone else's stage, screen or record, or for its own sake
  { id: "recent-visuals", name: "recent visuals", works: "a7x organica nike xx odetari murph nin smoke cheahdx".split(" ") },
  { id: "tours", name: "tours", works: under("tour-visuals") },
  { id: "festivals", name: "festivals", works: under("festival-stage-visuals") },
  { id: "music-videos", name: "music videos", works: under("music-videos-and-vfx") },
  { id: "installations", name: "installations", works: under("installations") },
  { id: "interactive-art", name: "interactive art", works: under("interactive-art") },
  { id: "generative-art", name: "generative art", works: under("generative-art") },
  { id: "lighting", name: "lighting", works: under("stage-lighting-design") },
  { id: "live-sets", name: "live sets", works: under("live-audiovisual-performance") },
  { id: "software", name: "software", works: under("app-development", "web-development", "software-for-artists") },
  { id: "teaching", name: "teaching", works: under("workshops-and-talks") },
];

/** The figure for a phone (phone-lines.tsx): fourteen rows of a work, a word and a work. Names are as short as they can be and still be names. */
const titles: Record<string, string> = { threadtour: "Thread", chadstone: "Looking Glass", nu: "Nū", meredith: "Nū at Meredith", pitchffg: "Far from God", pitch26: "Pitch 2026", ftc26: "For The Cause", topia: "TOPIA", a326: "A3 Festival", ryozenji: "Ryozenji Temple", nike: "Nike", odetari: "Odetari", cheahdx: "cheahdx", mach1: "Mach1 Festival", organica: "Organica", autumn: "Autumn Studies", live: "Live AV performances", gum: "Biomimicry talk" };
const title = (id: string) => ({ id, name: titles[id] ?? byId[id].name.split(", ")[0] });
const graph: Graph = {
  // in the order of the words they are joined to, so that few lines cross
  left: "a7x xx threadtour murph nin smoke odetari nike cheahdx cuecue dream patchplot gobo touchco".split(" ").map(title),
  right: "a326 meredith topia ftc26 nu pitch26 pitchffg ryozenji hybrid chadstone autumn mach1 organica woven".split(" ").map(title),
  names: Object.fromEntries(works.map((w) => [w.id, title(w.id).name])),
  words: Object.entries({ "tour-visuals": "Tours", "festival-stage-visuals": "Festivals", "stage-lighting-design": "Lighting", "music-videos-and-vfx": "Music videos", "commercial-and-brand-work": "Brands", "album-artwork": "Artwork", "live-audiovisual-performance": "Live sets", installations: "Installations", "interactive-art": "Interactive", "generative-art": "Generative", "app-development": "Apps", "web-development": "Web", "software-for-artists": "Artists’ tools", "workshops-and-talks": "Teaching" })
    .map(([id, short]) => { const w = words.find((o) => o.id === id)!; return { id, short, name: w.name, works: w.works }; }),
};

export function IndexView() {
  return (
    <Figure data={figureData()}>
      <Plate />
      <PhoneIndex works={onPhone} words={phoneWords} graph={graph} />
      <PracticeRing nodes={mapNodes} joins={mapJoins} shots={shots}>
        <Wall />
      </PracticeRing>
    </Figure>
  );
}

export function MapView() {
  return (
    <PracticeMap
      nodes={mapNodes}
      joins={mapJoins}
      works={works.map((w) => ({ id: w.id, name: w.name, role: w.role, year: String(yearOf(w)), text: w.text, url: urlOf(w), still: w.still ? strip(w.id, 720) : null, small: w.still ? strip(w.id, 720) : null }))}
    />
  );
}
