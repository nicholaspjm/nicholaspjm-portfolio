/* eslint-disable @next/next/no-img-element */
import { mapJoins, mapNodes } from "@/content/map";
import { groups, selected, shelvesOf, words, works, type Group } from "@/content/works";
import { byId, cards, figureData, frontTools, hrefOf, phoneShelves, picture, urlOf, yearOf } from "./data";
import Link from "next/link";
import { Figure } from "./figure";
import { PracticeMap } from "./practice-map";
import { WorkCell } from "./work-cell";
import { WorkLink } from "./work-link";

const left = groups.filter((g) => g.kind !== "place");
const right = groups.filter((g) => g.kind === "place");

const site = (href: string) => (href.includes("patreon") ? "Patreon" : "GitHub");

/** The rest are one press away on /tools/. */
function Tools() {
  return (
    <div className="g" data-tools>
      <b className="h">Public tools</b>
      {frontTools.map((t) => (
        <span className="t" key={t.id}>
          <a data-id={t.id} href={t.get} target="_blank" rel="noopener noreferrer">{t.tool.name}</a> <small>{site(t.get)}</small>
        </span>
      ))}
      <span className="t">
        <Link href="/tools/">all tools to download</Link>
      </span>
    </div>
  );
}

function Words({ list, cls, children }: { list: Group[]; cls: string; children?: React.ReactNode }) {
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
      {children}
    </div>
  );
}

/** The words, the selected works and the pictures, joined by lines. */
function Plate() {
  return (
    <>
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
          {selected.map((g, i) => (
            <div className="g" key={g[0]}>
              {i === 0 && <b className="h">Selected works</b>}
              {g.map((id) => (
                <WorkLink key={id} data-id={id} className="p" href={urlOf(byId[id])}>
                  {byId[id].name}
                </WorkLink>
              ))}
            </div>
          ))}
        </div>
        <Words list={right} cls="col-places">
          <Tools />
        </Words>
        <div className="stack" data-stack>
          {works.filter((w) => w.still).map((w) => (
            <WorkLink key={w.id} data-id={w.id} className="b" href={urlOf(w)} tabIndex={-1} aria-hidden>
              <img src={picture(w.still)!} alt="" />
            </WorkLink>
          ))}
          {cards.map((t) => (
            <a key={t.id} data-id={t.id} className="b card" href={t.get} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden>
              <span>
                <b>{t.tool.name}</b>
                {t.tool.summary}
              </span>
            </a>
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
        {frontTools.map((t) => (
          <span key={t.id} data-id={t.id}>
            <a href={t.get} target="_blank" rel="noopener noreferrer">{t.tool.name}</a>
            <span>{"  "}{t.tool.stack.replaceAll(" · ", ", ")}</span>
            <br />
            Free to download from {site(t.get)}.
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
    </>
  );
}

/** Everything as pictures, a shelf at a time. */
function Wall() {
  return (
    <div className="wall" data-wall>
      {/* its top edge shows under the figure, so it is clear the page goes on */}
      <p className="bar" data-bar>
        <b>All projects</b>
        {shelvesOf.map((s) => (
          <button type="button" key={s.short} data-go={s.short}>{s.title}</button>
        ))}
      </p>
      <p className="bar" data-only hidden>
        <b />
        <button type="button">Show all projects</button>
      </p>
      {shelvesOf.map((s) => {
        const pics = s.wall.filter((id) => byId[id].still).length;
        // the large one takes two rows beside two small ones; what is left over
        // after that closes the last row in halves rather than leaving a hole
        const odd = (pics - 3) % 3;
        const size = (i: number) =>
          pics < 3 ? "half" : i === 0 ? "large" : i > 2 && odd && i >= pics - (odd === 1 ? 4 : 2) ? "half" : "";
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

export function IndexView() {
  return (
    <Figure data={figureData()}>
      <Plate />
      <List />
      <Wall />
    </Figure>
  );
}

export function MapView() {
  return (
    <PracticeMap
      nodes={mapNodes}
      joins={mapJoins}
      works={works.map((w) => ({ id: w.id, name: w.name, role: w.role, year: String(yearOf(w)), text: w.text, url: urlOf(w), still: picture(w.still) }))}
    />
  );
}
