/* eslint-disable @next/next/no-img-element */
import { groups, shelvesOf, type Group } from "@/content/works";
import { byId, figureData, hrefOf, picture, urlOf, yearOf } from "./data";
import { Figure } from "./figure";
import { WorkCell } from "./work-cell";
import { WorkLink } from "./work-link";

const HUB = "touchdesigner";
const left = groups.filter((g) => g.kind !== "place");
const right = groups.filter((g) => g.kind === "place");

function Words({ list, cls }: { list: Group[]; cls: string }) {
  return (
    <div className={`col ${cls}`}>
      {list.map((g) => (
        <div className="g" key={g.title}>
          <span className="h">{g.title}</span>
          {g.words.map((w) => (
            <button type="button" key={w.id} data-id={w.id} className={g.kind === "technique" ? "k q" : "k"}>
              {w.name}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}

/** The words, the works and the pictures, joined by lines. Both pages have it:
 *  the map falls back to it on a phone, where there is no room to drift. */
function Plate() {
  const order = shelvesOf.flatMap((s) => s.works).map((id) => byId[id]);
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
          {shelvesOf.map((s) => (
            <div className="g" key={s.title}>
              <span className="h">{s.title}</span>
              {s.works.map((id) => (
                <WorkLink key={id} data-id={id} className="p" href={urlOf(byId[id])}>
                  {byId[id].name}
                </WorkLink>
              ))}
            </div>
          ))}
        </div>
        <Words list={right} cls="col-places" />
        <div className="stack" data-stack>
          {order.filter((w) => w.still).map((w) => (
            <WorkLink key={w.id} data-id={w.id} className="b" href={urlOf(w)} tabIndex={-1} aria-hidden>
              <img src={picture(w.still)!} alt="" />
            </WorkLink>
          ))}
        </div>
      </div>
      <p className="cap" data-cap />
      <div hidden data-notes>
        {order.map((w) => (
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
      </div>
    </>
  );
}

/** Everything as pictures, a shelf at a time. */
function Wall() {
  return (
    <div className="wall" data-wall>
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
      {shelvesOf.map((s) => (
        <div key={s.short}>
          <i data-shelf={s.short}>{s.title}</i>
          {[...s.works].sort((a, b) => Number(!byId[a].still) - Number(!byId[b].still)).map((id) => (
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

function Sheet() {
  return (
    <div className="plan">
      <div className="sheet-map" data-sheet>
        <svg aria-hidden />
        {groups.flatMap((g) => g.words).map((w) => (
          <button type="button" key={w.id} data-id={w.id} className={w.id === HUB ? "mk hub" : w.kind === "kind" ? "mk" : w.kind === "technique" ? "ms q" : "ms"}>
            {w.name}
          </button>
        ))}
        {shelvesOf.flatMap((s) => s.works).map((id) => {
          const w = byId[id];
          return (
            <WorkLink key={id} data-id={id} className="mp" href={urlOf(w)}>
              <span className="c">{w.name}</span>
              {w.still && (
                <span className="f">
                  <img src={picture(w.still)!} alt="" />
                </span>
              )}
              <span className="d">
                <i>
                  {w.role}. {yearOf(w)}.{" "}
                </i>
                {w.text}
              </span>
            </WorkLink>
          );
        })}
      </div>
    </div>
  );
}

export function IndexView() {
  return (
    <Figure data={figureData("index")}>
      <Plate />
      <List />
      <Wall />
    </Figure>
  );
}

export function MapView() {
  return (
    <Figure data={figureData("map")}>
      <Plate />
      <Sheet />
    </Figure>
  );
}
