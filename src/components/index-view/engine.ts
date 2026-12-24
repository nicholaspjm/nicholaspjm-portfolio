/**
 * The front page figure and its phone view. (The map is practice-map.tsx.)
 *
 * React renders every word, work and picture (so they are in the HTML for
 * search engines and for anyone without scripts); this attaches to that markup
 * and does the parts CSS cannot: the lines and the stack of squeezed pictures.
 * `mount` returns a function that undoes it all.
 */

import { playYt } from "@/lib/yt";

export interface FigureWork { id: string; still: string | null; clip: string | null; yt?: { id: string; start?: number } | null }
export interface FigureData {
  works: FigureWork[];
  /** word id -> ids of the works filed under it */
  has: Record<string, string[]>;
  kinds: string[];
  techniques: string[];
  places: string[];
  /** the stack from top to bottom, and the first work of every group after the
   *  first, where it leaves a gap. */
  stack: string[];
  breaks: string[];
}

type Box = HTMLAnchorElement & { pic?: HTMLImageElement; full?: number };
interface Stack { el: HTMLElement; box: Record<string, Box>; mid: Record<string, number>; h: number; after: (() => void) | null; size(w: number, h: number): void; aim(id: string | null, set: string[], kin: string[], now?: boolean, share?: number): void; draw(): void; stop(): void }
/** The word being held survives moving between the front page and the map. */
export const kept: { word: string | null } = { word: null };

/** How the front page is arranged on a wide screen, from left to right.
 *  a: words, works, picture, performances. b: works (where the map has them),
 *  picture, words, performances. c: picture, works, words, performances. */
export type Arrangement = "a" | "b" | "c";
export const arranged: { now: Arrangement } = { now: "a" };

const n1 = (v: number) => v.toFixed(1);
/** Between two groups of works, in lines. */
const GAP = 0.6;
const curve = (a: number, b: number, c: number, d: number) => `M${n1(a)},${n1(b)}C${n1((a + c) / 2)},${n1(b)} ${n1((a + c) / 2)},${n1(d)} ${n1(c)},${n1(d)}`;
/** The same curve, continuing a line that has already started. */
const onward = (a: number, b: number, c: number, d: number) => curve(a, b, c, d).replace(/^M[^C]*/, "");

/** A closed strip is the whole picture pressed flat, made ahead of time and shown
 *  behind; the picture itself takes over as it opens and comes back into proportion. */
function press(img: HTMLElement, full: number, h: number) {
  let m = Math.max(0, Math.min(1, (h - 14) / 76));
  m = m * m * (3 - 2 * m);
  const shown = full + (Math.min(h, full) - full) * m;
  img.style.opacity = Math.max(0, Math.min(1, (h - 14) / 20)).toFixed(2);
  img.style.transform = `translateY(${((h - full) / 2).toFixed(2)}px) scale(${Math.max(1, h / full).toFixed(4)},${(h / shown).toFixed(4)})`;
}

export function mount(root: HTMLElement, data: FigureData): () => void {
  const { has, kinds, techniques, places, stack: items } = data;
  const ids = data.works.map((w) => w.id);
  const work = Object.fromEntries(data.works.map((w) => [w.id, w])) as Record<string, FigureWork>;
  const wordIds = [...kinds, ...techniques, ...places];
  const of = Object.fromEntries(ids.map((id) => [id, wordIds.filter((o) => has[o].includes(id))])) as Record<string, string[]>;
  const isWork = (id: string | null): id is string => !!id && id in work;

  const q = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const all = <T extends Element = HTMLElement>(s: string) => [...root.querySelectorAll<T>(s)];
  const byId = (s: string) => Object.fromEntries(all(s).map((e) => [e.dataset.id!, e])) as Record<string, HTMLElement>;
  const line = (to: Element) => { const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); to.append(p); return p; };

  const small = matchMedia("(max-width:899px)");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const off = new AbortController();
  const on = <E extends Event>(t: EventTarget, type: string, f: (e: E) => void, o: AddEventListenerOptions = {}) => t.addEventListener(type, f as EventListener, { ...o, signal: off.signal });

  let over: string | null = "xx", held: string | null = null, awake = false;

  /* ---------- the stack: pictures squeezed to lines, one or a few open ---------- */
  function makeStack(el: HTMLElement, gap = 6): Stack {
    const box = byId("[data-stack] [data-id]") as Record<string, Box>, cur: Record<string, number> = {}, want: Record<string, number> = {}, mid: Record<string, number> = {}, gone = new Set<string>(), cuts = new Set(data.breaks);
    let raf = 0, last = 0, at = -1, width = 0;
    const room = () => st.h - cuts.size * gap;
    const fit = (id: string) => { const b = box[id], i = b.pic; if (i?.naturalWidth && width) { b.full = (width * i.naturalHeight) / i.naturalWidth; i.style.height = b.full + "px"; } };
    const st: Stack = {
      el, box, mid, h: 0, after: null,
      size(w, h) { width = w; st.h = h; el.style.width = w + "px"; el.style.height = h + "px"; items.forEach(fit); },
      aim(id, set, kin, now, share = 0.64) {
        const here = items.filter((w) => !gone.has(w)), T = room();
        set = set.filter((w) => here.includes(w)); kin = kin.filter((w) => here.includes(w) && !set.includes(w));
        const rest = here.filter((w) => !set.includes(w) && !kin.includes(w)), full = Math.min(width * 0.667, T * share), n = set.length;
        items.forEach((w) => (want[w] = 0)); at = n === 1 ? items.indexOf(set[0]) : -1;
        if (!n) rest.forEach((w) => (want[w] = T / rest.length));
        else {
          const thin = kin.length ? 4 : n > 1 ? Math.min(5, (T * 0.2) / (rest.length || 1)) : 0;
          const o = Math.min(n > 1 || kin.length ? full : T * 0.96, n > 1 ? (T - rest.length * thin) / n : full), left = T - o * n;
          const k = kin.length ? (left - rest.length * thin) / kin.length : 0, s = rest.length ? (left - k * kin.length) / rest.length : 0;
          set.forEach((w) => (want[w] = o)); kin.forEach((w) => (want[w] = k)); rest.forEach((w) => (want[w] = s));
        }
        if (now || calm) { Object.assign(cur, want); st.draw(); } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
      },
      draw() {
        if (!st.h) return;
        const f = room() / (items.reduce((n, w) => n + cur[w], 0) || 1); let y = 0;
        items.forEach((w) => { if (cuts.has(w)) y += gap; const h = cur[w] * f, b = box[w]; mid[w] = y + h / 2; b.style.visibility = h < 0.4 ? "hidden" : ""; b.style.height = h.toFixed(2) + "px"; b.style.transform = `translateY(${y.toFixed(2)}px)`; if (b.full && b.pic) press(b.pic, b.full, h); y += h; });
        st.after?.();
      },
      stop() { cancelAnimationFrame(raf); },
    };
    // the change travels outward from the picture that opens
    function tick(t: number) {
      const dt = Math.min(0.05, (t - last) / 1000); last = t; let moving = false;
      items.forEach((w, i) => { const k = at < 0 ? 20 : 26 / (1 + Math.abs(i - at) * 0.03), d = want[w] - cur[w]; if (Math.abs(d) > 0.15) { cur[w] += d * (1 - Math.exp(-dt * k)); moving = true; } else cur[w] = want[w]; });
      st.draw(); raf = moving && el.offsetParent ? requestAnimationFrame(tick) : 0; if (!raf) Object.assign(cur, want);
    }
    items.forEach((w) => {
      cur[w] = want[w] = 0; const i = box[w].querySelector("img"); if (!i) return; box[w].pic = i;
      on(i, "load", () => { fit(w); st.draw(); }); on(i, "error", () => { gone.add(w); aim(); });
      if (i.complete && !i.naturalWidth && i.src) gone.add(w);
    });
    const under = (e: MouseEvent) => { const y = e.clientY - el.getBoundingClientRect().top; let t = 0; for (const w of items) { if (cuts.has(w)) t += gap; t += want[w]; if (y < t) return w; } return items[items.length - 1]; };
    let aimed: string | null = null;
    on<PointerEvent>(el, "pointermove", (e) => { if (e.pointerType !== "mouse") return; const w = under(e); if (w !== aimed) { aimed = w; point(w); } });
    on(el, "pointerleave", () => { aimed = null; });
    on<PointerEvent>(el, "click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      const w = small.matches && isWork(over) && items.includes(over) ? over : under(e);
      e.preventDefault();
      if (e.pointerType === "touch" && !small.matches && over !== w) { awake = true; over = w; aim(); } else node[w]?.click(); // the word's own link, so moving between pages stays instant
    });
    return st;
  }

  /* ---------- the figure ---------- */
  const fig = q("[data-fig]"), svg = q("[data-fig] > svg"), cap = q("[data-cap]"), top = q("[data-top]"), node = byId("[data-fig] .col [data-id]");
  const main = makeStack(q("[data-stack]"));
  const columns = [".col-kinds", ".col-works", ".col-places"].map((c) => all(`[data-fig] ${c} .g`).map((g) => ({ head: g.querySelector<HTMLElement>(".h"), list: [...g.querySelectorAll<HTMLElement>(".k, .p")] })));
  const wires: { a: string; b: string; kind: 0 | 1 | 2; p: SVGPathElement }[] = [];
  ids.forEach((w) => {
    of[w].forEach((o) => { if (places.includes(o)) wires.push({ a: o, b: w, kind: 2, p: line(svg) }); else wires.push({ a: o, b: w, kind: 0, p: line(svg) }); });
    wires.push({ a: w, b: w, kind: 1, p: line(svg) });
  });
  let geo = { ph: false, how: "a" as Arrangement, W: 0, xL: 0, xP: 0, xE: 0, xA: 0, xB: 0, xN: 0 };
  const at: Record<string, [number, number]> = {};

  function build() {
    const ph = small.matches;
    if (ph && main.el.parentNode !== top) top.prepend(main.el, cap); else if (!ph && main.el.parentNode !== fig) { fig.append(main.el); fig.after(cap); }
    const W = root.clientWidth; if (W < 50) return;
    fig.classList.add("ready");
    const how = ph ? "a" : arranged.now, css = getComputedStyle(document.documentElement), z = parseFloat(css.getPropertyValue("--z")) || 1;
    const most = (list: string[]) => Math.ceil(Math.max(...list.map((i) => node[i].offsetWidth))), wide = innerWidth >= 1260, side = wide ? most(places) + 4 : 0;
    const heads = Math.max(most([...kinds, ...techniques]), ...columns[0].map((g) => g.head?.offsetWidth ?? 0)) + 2, named = most(ids.filter((w) => node[w])) + 10;
    // One line height for the whole figure. The list of works and the picture
    // start and end together; the columns beside them keep to the same lines,
    // spaced wider, and are as long as they are. The figure and its caption
    // are always inside the first screen, with room left under them.
    const rows = columns[1].reduce((n, g) => n + g.list.length, 0) + (columns[1].length - 1) * GAP - 0.4;
    const spare = innerHeight - 46 - 84 * z, H = ph ? 750 : Math.max(rows * 13.6 * z, Math.min(spare - 46, rows * 15.3 * z)), r = H / rows;
    fig.style.marginTop = ph ? "" : Math.round(Math.max(18, Math.min(60, (spare - H) * 0.3))) + "px";
    // What the text does not need is shared between the picture and the air
    // beside it, so a wide window does not stretch the picture into a band.
    const gap = wide ? 64 : 44, text = heads + named + side, menu = 252 * z, first = how === "a" ? Math.max(menu - heads, 44) : 0;
    const free = W - text - (how === "a" ? first + gap * (side ? 2 : 1) : gap * (side ? 3 : 2)), pic = ph ? W : Math.min(free, H * 1.36), air = gap + (free - pic) / (how === "a" ? (side ? 2 : 1) : side ? 3 : 2);
    let xL = 0, xP = 0, xA = 0; const xN = side ? W - side : W;
    if (ph) { xL = Math.round(W * 0.37); xP = xL + W * 0.08; }
    else if (how === "a") { xL = heads; xP = heads + first; xA = xP + named + air; }
    else if (how === "b") { xA = named + air; xL = xA + pic + air; }
    else { xP = pic + air; xL = xP + named + air; }
    const xE = xP + named, xB = xA + pic;
    geo = { ph, how, W, xL, xP, xE, xA, xB, xN }; fig.style.height = H + "px"; cap.style.marginLeft = ph ? "" : xA + "px";
    if (ph) { main.el.style.left = "0"; main.size(W, Math.round(Math.min(W * 0.6 + 54, innerHeight * 0.4))); } else { main.el.style.left = xA + "px"; main.size(pic, H); }
    const column = (gs: (typeof columns)[number], x: number, step: number, gap: number, right = false) => {
      let y = r * 0.3;
      const put = (e: HTMLElement, by: number) => { e.style.top = n1(y) + "px"; e.style.right = right ? W - x + "px" : ""; e.style.left = right ? "" : x + "px"; if (e.dataset.id) at[e.dataset.id] = [right ? x : x + e.offsetWidth, y]; y += r * by; };
      gs.forEach((g) => { if (g.head) put(g.head, Math.min(step, 1.5)); g.list.forEach((e) => put(e, step)); y += r * gap; });
    };
    column(columns[0], xL, 1.4, 1, how === "a"); column(columns[1], xP, 1, GAP);
    // a name here has a line of detail under it
    if (!ph) { column(columns[2], xN, Math.max(2.4, 34 / r), 1.5); places.forEach((o) => (at[o][0] = xN)); }
    // the other ways to see it all, and the line about the artist, stand in the corners, level with the foot of the pictures
    const views = q("[data-views]"); views.style.left = how === "a" ? "0" : xL + "px"; views.style.width = how === "a" ? xL + "px" : ""; views.style.textAlign = how === "a" ? "right" : "left"; views.style.visibility = ph ? "hidden" : "";
    const me = q("[data-me]"); me.style.left = xN + "px"; me.style.visibility = ph || !side ? "hidden" : "";
    settle(); aim(true);
  }
  // where the words and the works are side by side the lines between them are drawn once
  const settle = () => {
    const { ph, how, xL, xP, xE } = geo; if (ph) return;
    wires.forEach(({ a, b, kind, p }) => {
      p.removeAttribute("d"); if (kind) return;
      if (how === "a") p.setAttribute("d", curve(xL + 8, at[a][1], xP - 8, at[b][1]));
      if (how === "c") p.setAttribute("d", `M${n1(at[b][0] + 8)},${n1(at[b][1])}H${n1(xE)}` + onward(xE, at[b][1], xL - 8, at[a][1]));
    });
  };
  main.after = () => {
    const { ph, how, W, xL, xP, xA, xB, xN, xE } = geo, mid = main.mid; if (!W || ph) return;
    wires.forEach(({ a, b, kind, p }) => {
      if (kind === 1) p.setAttribute("d", how === "c" ? curve(xB + 5, mid[a], xP - 8, at[a][1]) : `M${n1(at[a][0] + 8)},${n1(at[a][1])}H${n1(xE)}` + onward(xE, at[a][1], xA - 5, mid[a]));
      else if (kind === 0 ? how === "b" : how === "a" && xN < W && at[a]) { if (main.box[b]?.style.visibility === "") p.setAttribute("d", curve(xB + 5, mid[b], (kind ? xN : xL) - 8, at[a][1])); else p.removeAttribute("d"); }
    });
  };

  /* ---------- what is pointed at ---------- */
  function aim(now?: boolean) {
    const id = over || held, one = isWork(id), set = !id ? [] : one ? [id] : has[id], near = new Set(!id ? [] : one ? [id, ...of[id]] : [id, ...set]);
    const mark = (k: string, e: HTMLElement) => { e.classList.toggle("on", near.has(k)); e.classList.toggle("held", k === held); if (e.tagName === "BUTTON") e.setAttribute("aria-pressed", String(k === held)); };
    for (const k in node) mark(k, node[k]);
    main.aim(id, set, one && held && has[held].includes(id) ? has[held].filter((w) => w !== id) : [], now, small.matches ? 0.82 : 0.64); fig.classList.toggle("busy", awake); caption(set.length === 1 ? set[0] : id);
    wires.forEach(({ a, b, kind, p }) => p.classList.toggle("on", kind === 1 ? set.includes(a) : a === id || b === id)); cut();
    stopFilm(); const frame = one ? main.box[id] : null;
    if (awake && one && (work[id].clip || work[id].yt) && frame) filmT = setTimeout(() => startFilm(id, frame), 450);
  }
  const notes = byId("[data-notes] [data-id]");
  function caption(id: string | null) { cap.replaceChildren(...(id ? [...notes[id].cloneNode(true).childNodes] : [])); }

  let film: HTMLVideoElement | null = null, tube: (() => void) | null = null, filmT: ReturnType<typeof setTimeout> | undefined;
  function stopFilm() { clearTimeout(filmT); tube?.(); tube = null; if (film) { film.pause(); film.removeAttribute("src"); film.load(); film.remove(); film = null; } }
  function startFilm(id: string, to: HTMLElement) { const yt = work[id].yt; if (!work[id].clip && yt) { if (!calm) tube = playYt(to, yt.id, yt.start); return; } const v = (film = document.createElement("video")); v.muted = v.loop = v.playsInline = true; v.style.visibility = "hidden"; v.onplaying = () => { v.style.visibility = ""; }; v.src = work[id].clip!; to.append(v); v.play().catch(() => {}); }

  let soon: ReturnType<typeof setTimeout> | undefined;
  function point(id: string) { clearTimeout(soon); soon = setTimeout(() => { if (over === id && awake) return; awake = true; over = id; aim(); }, 0); }
  function hold(id: string | null) { clearTimeout(soon); held = kept.word = id; dispatchEvent(new Event("word")); try { history.replaceState(history.state, "", id ? "#" + id : location.pathname + location.search); } catch {} }
  function listen(e: HTMLElement, id: string) {
    on(e, "focus", () => { if (e.matches(":focus-visible")) point(id); });
    on<PointerEvent>(e, "click", (ev) => {
      if (isWork(id)) { if (ev.pointerType === "touch" && !(over === id && awake)) { ev.preventDefault(); clearTimeout(soon); awake = true; over = id; aim(); } }
      else { hold(held === id ? null : id); awake = true; over = id; aim(); }
    });
  }
  for (const id in node) { listen(node[id], id); on<PointerEvent>(node[id], "pointerenter", (e) => { if (e.pointerType === "mouse") point(id); }); }
  on(fig, "pointerleave", () => { clearTimeout(soon); if (held && over !== held) { over = held; aim(); } });
  on<KeyboardEvent>(window, "keydown", (e) => { if (e.key === "Escape" && held) drop(); });

  /* ---------- the wall of pictures: a pressed word cuts it down to what it gathers ---------- */
  const cells = byId("[data-wall] .cell"), wall = root.querySelector<HTMLElement>("[data-wall]"), parts = all<HTMLElement>("[data-wall] section"), again = all("[data-wall] .side [data-word]"), only = root.querySelector<HTMLElement>("[data-only]");
  let shown: string | null | undefined;
  function cut() {
    if (!wall || shown === held) return; shown = held; const set = held && has[held]; wall.classList.toggle("cut", !!set); only!.hidden = !set; if (set) only!.querySelector("b")!.textContent = notes[held!].querySelector("b")!.textContent;
    for (const w in cells) cells[w].hidden = !!set && !set.includes(w);
    parts.forEach((s) => { s.hidden = !!set && ![...s.querySelectorAll<HTMLElement>(".cell")].some((c) => !c.hidden); });
    again.forEach((b) => { b.classList.toggle("held", b.dataset.word === held); b.setAttribute("aria-pressed", String(b.dataset.word === held)); });
  }
  const drop = () => { over = held; hold(null); aim(); };
  const showWall = () => scrollBy({ top: wall!.getBoundingClientRect().top - 10, behavior: calm ? "auto" : "smooth" });
  on(cap, "click", (e) => { if (!(e.target as Element).closest("[data-more]")) return; if (over && !isWork(over) && held !== over) { hold(over); aim(); } showWall(); });
  if (only) on(only.querySelector("button")!, "click", drop);
  again.forEach((b) => on(b, "click", () => {
    const id = b.dataset.word!, part = b.closest("section")!; hold(held === id ? null : id); over = held || "xx"; awake = !!held; const y = part.getBoundingClientRect().top; aim();
    if (!part.hidden) scrollBy({ top: part.getBoundingClientRect().top - y, behavior: "instant" });
  }));
  for (const w in cells) {
    const shot = cells[w].querySelector<HTMLElement>(".shot"); if (!shot || !(work[w].clip || work[w].yt)) continue;
    on<PointerEvent>(cells[w], "pointerenter", (e) => { if (e.pointerType !== "mouse") return; stopFilm(); filmT = setTimeout(() => startFilm(w, shot), 250); }); on(cells[w], "pointerleave", stopFilm);
  }

  /* ---------- the phone's list: scrolling it is the phone's way of pointing ---------- */
  const listEl = root.querySelector<HTMLElement>("[data-list]"), rows = all("[data-list] .row"), jumps = all("[data-jump]");
  jumps.forEach((j) => on(j, "click", () => { const h = q(`[data-shelf="${j.dataset.jump}"]`); scrollTo({ top: h.getBoundingClientRect().top + scrollY - top.offsetHeight + 2, behavior: calm ? "auto" : "smooth" }); }));
  let sraf = 0;
  function read() {
    sraf = 0; if (!small.matches || !rows.length) return;
    const y = top.getBoundingClientRect().bottom + 48, hit = rows.find((a) => a.getBoundingClientRect().bottom > y) ?? rows[rows.length - 1], id = hit.dataset.id!;
    if (id !== over || !hit.classList.contains("on")) { rows.forEach((a) => a.classList.toggle("on", a === hit)); jumps.forEach((j) => j.classList.toggle("on", j.dataset.jump === hit.dataset.group)); over = id; if (scrollY > 4) awake = true; aim(); }
  }
  on(window, "scroll", () => { if (!sraf) sraf = requestAnimationFrame(read); }, { passive: true });

  function view() {
    stopFilm(); clearTimeout(soon); awake = !!held;
    if (small.matches) { held = null; awake = !!held; over = held ?? "xx"; build(); if (listEl) listEl.style.paddingBottom = Math.max(40, innerHeight - top.offsetHeight - 60) + "px"; read(); }
    else { over = held ?? "xx"; build(); }
  }
  const fromHash = () => { const h = decodeURIComponent(location.hash.slice(1)); return h in has ? h : null; };
  held = fromHash() ?? kept.word; kept.word = held;
  let rz: ReturnType<typeof setTimeout> | undefined, rw = innerWidth;
  on(window, "resize", () => { clearTimeout(rz); rz = setTimeout(() => { if (small.matches && innerWidth === rw) return; rw = innerWidth; view(); }, 140); });
  on(window, "arrange", view);
  on(window, "hashchange", () => { held = kept.word = fromHash(); view(); });
  view();

  return () => {
    off.abort(); stopFilm(); clearTimeout(soon); clearTimeout(rz); main.stop(); cancelAnimationFrame(sraf);
    svg.querySelectorAll("path").forEach((p) => p.remove()); fig.classList.remove("ready");
    fig.append(main.el); fig.after(cap); cap.replaceChildren();
  };
}
