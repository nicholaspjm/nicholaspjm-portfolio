import { mapJoins, mapNodes } from "@/content/map";
import { Views } from "@/components/layout/views";
import { events, groups, halves, shelvesOf, words, works, type Group } from "@/content/works";
import { byId, figureData, hrefOf, strip, urlOf, yearOf } from "./data";
import shapes from "@/content/stack.json";
import { asset } from "@/lib/asset";
import { Figure } from "./figure";
import { PhoneIndex, type PhoneWord } from "./phone-index";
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
              <small>Pictures coming soon</small>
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
        // Touch Collective brings its events with it
        const all = [...s.wall.map((id) => byId[id]), ...(s.wall.includes("touchco") ? events : [])], pics = all.filter((w) => w.still).length;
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
              {all.map((w, i) => (
                <WorkCell key={w.id} work={w} size={size(i)} of={byId[w.id] ? w.id : "touchco"} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

const shots = works.map((w) => ({ id: w.id, name: w.name, about: `${w.role}, ${yearOf(w)}`, text: w.text, url: urlOf(w), still: w.still ? strip(w.id, 720) : null, whole: w.whole }));

/** The same works for a phone, which has its own front page. */
const label = Object.fromEntries(mapNodes.map((n) => [n.id, n.short ?? n.label]));
const onPhone = shelvesOf.flatMap((s) => s.wall.map((id, i) => ({ w: byId[id], first: i === 0 }))).map(({ w, first }) => ({
  id: w.id, name: halves(w.name)[0], what: halves(w.name)[1] || w.role, short: label[w.id], role: w.role, year: String(yearOf(w)), text: w.text, url: urlOf(w), shape: (shapes as Record<string, number>)[w.id] ?? 1.5, first,
  pic: w.still ? strip(w.id, 720) : null, tiny: w.still ? strip(w.id, "strip") : null, set: `${strip(w.id, 720)} 720w, ${strip(w.id, 1440)} 1440w`, clip: w.clip ? asset(`/videos/projects/${w.clip}`) + (w.start ? `#t=${w.start}` : "") : null,
}));

const under = (...ids: string[]) => { const has = new Set(words.filter((w) => ids.includes(w.id)).flatMap((w) => w.works)); return onPhone.filter((w) => has.has(w.id)).map((w) => w.id); };
/** What a phone calls things: plain words anyone would know. */
const phoneWords: PhoneWord[] = [
  // the two halves of the practice: what is designed for a stage or a record, and what is played live
  { id: "visual-design", name: "visual design", works: under("tour-and-festival-visuals", "commercial-and-brand-work", "album-artwork").filter((id) => id !== "chadstone") },
  { id: "live-sets", name: "performance", works: under("live-audiovisual-performance") },
  // the best known of each kind, which the page opens with
  { id: "selected", name: "selected works", works: "xx a7x nin nike hybrid a326 organica woven".split(" ") },
  { id: "music-videos", name: "vfx", works: under("music-videos-and-vfx") },
  { id: "installations", name: "installations", works: under("installations") },
  { id: "interactive-art", name: "interactive art", works: under("interactive-art") },
  { id: "generative-art", name: "generative art", works: under("generative-art") },
  { id: "lighting", name: "lighting", works: under("stage-lighting-design") },
  { id: "software", name: "software", works: under("app-development", "web-development", "software-for-artists") },
  { id: "teaching", name: "teaching", works: under("workshops-and-talks") },
];

export function IndexView() {
  return (
    <Figure data={figureData()}>
      <Plate />
      <PhoneIndex works={onPhone} words={phoneWords} />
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
