/* eslint-disable @next/next/no-img-element */
import { mapJoins, mapNodes } from "@/content/map";
import { Views } from "@/components/layout/views";
import { site } from "@/content/site";
import { asset } from "@/lib/asset";
import { places } from "@/content/world";
import { groups, shelvesOf, words, works, type Group } from "@/content/works";
import { byId, figureData, hrefOf, phoneShelves, strip, urlOf, yearOf } from "./data";
import { Figure } from "./figure";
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
      <div className="top" data-top>
        <div className="jump">
          {shelvesOf.map((s) => (
            <button type="button" key={s.short} data-jump={s.short}>
              {s.short}
            </button>
          ))}
        </div>
      </div>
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
        <div className="me" data-me>
          <b className="h">About</b>
          <p>{site.about}</p>
        </div>
        <div className="stack" data-stack>
          {works.map((w) => w.still ? (
            <WorkLink key={w.id} data-id={w.id} className="b" href={urlOf(w)} tabIndex={-1} aria-hidden style={{ backgroundImage: `url("${strip(w.id, "strip")}")` }}>
              <img src={strip(w.id, 720)} srcSet={`${strip(w.id, 720)} 720w, ${strip(w.id, 1440)} 1440w`} sizes="(max-width: 899px) 100vw, 480px" alt="" />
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

/** The phone's version of the figure: a plain list under the pictures. */
function List() {
  return (
    <div className="list" data-list>
      {phoneShelves.map((s) => (
        <div key={s.short}>
          <h2 data-shelf={s.short}>{s.title}</h2>
          {s.works.map((id) => (
            <WorkLink key={id} data-id={id} data-group={s.short} className="row" href={urlOf(byId[id])}>
              <b>{byId[id].name}</b>
              <span>
                {groups.filter((g) => g.kind === "kind").flatMap((g) => g.words).filter((w) => w.works.includes(id)).map((w) => w.name).join(", ")}
              </span>
            </WorkLink>
          ))}
        </div>
      ))}
    </div>
  );
}

const shots = works.map((w) => ({ id: w.id, name: w.name, about: `${w.role}, ${yearOf(w)}`, text: w.text, url: urlOf(w), still: w.still ? strip(w.id, 720) : null, whole: w.whole }));

export function IndexView() {
  return (
    <Figure data={figureData()}>
      <p className="me-line">{site.about}</p>
      <Plate />
      <List />
      <PracticeRing nodes={mapNodes} joins={mapJoins} shots={shots}>
        <Wall />
      </PracticeRing>
    </Figure>
  );
}

/** A picture for every place in the world; the tours with more than one take turns. */
const more: Record<string, string[]> = { xx: ["the-xx-festival-tour/IMG_0336.JPG", "the-xx-festival-tour/IMG_0377.JPEG"], murph: ["its-murph-weightless-tour/IMG_0448.JPEG"], threadtour: ["thread-asia-tour/01.jpg"] };
const turns: Record<string, number> = {};
const scenes = Object.fromEntries(places.map((p) => {
  const id = p.works.find((w) => byId[w].still && w !== "a7x") ?? p.works.find((w) => byId[w].still); if (!id) return [p.id, null];
  const all = [strip(id, 720), ...(more[id] ?? []).map((f) => asset(`/images/thumbs/${f}`))], n = (turns[id] = (turns[id] ?? -1) + 1); return [p.id, all[n % all.length]];
}));

export function MapView() {
  return (
    <PracticeMap
      nodes={mapNodes}
      joins={mapJoins}
      scenes={scenes}
      works={works.map((w) => ({ id: w.id, name: w.name, role: w.role, year: String(yearOf(w)), text: w.text, url: urlOf(w), still: w.still ? strip(w.id, 720) : null, small: w.still ? strip(w.id, 720) : null }))}
    />
  );
}
