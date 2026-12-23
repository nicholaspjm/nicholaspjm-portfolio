/**
 * The front page figure, the map and the phone view.
 *
 * React renders every word, work and picture (so they are in the HTML for
 * search engines and for anyone without scripts); this attaches to that markup
 * and does the parts CSS cannot: the lines, the stack of squeezed pictures,
 * and the map's arrangement. `mount` returns a function that undoes it all.
 */

export interface FigureWork { id: string; still: string | null; clip: string | null }
export interface FigureData {
  works: FigureWork[];
  /** word id -> ids of the works filed under it */
  has: Record<string, string[]>;
  kinds: string[];
  techniques: string[];
  places: string[];
  /** first work of every group after the first: where the stack leaves a gap */
  breaks: string[];
  mode: "index" | "map";
}

type Box = HTMLAnchorElement & { pic?: HTMLImageElement; full?: number };
interface Stack { el: HTMLElement; box: Record<string, Box>; mid: Record<string, number>; h: number; after: (() => void) | null; size(w: number, h: number): void; aim(id: string | null, set: string[], kin: string[], now?: boolean, share?: number): void; draw(): void; stop(): void }
interface Node { id: string; e: HTMLElement; label: HTMLElement; frame: HTMLElement | null; img: HTMLImageElement | null; note: HTMLElement | null; ratio: number; up: boolean; x: number; y: number; w: number; h: number; tx: number; ty: number; tw: number; th: number; ww: number; hh: number; hx: number; hy: number; open: number; shown: number }

/** The word being held survives moving between the front page and the map. */
let kept: string | null = null;

const n1 = (v: number) => v.toFixed(1);
const curve = (a: number, b: number, c: number, d: number) => `M${n1(a)},${n1(b)}C${n1((a + c) / 2)},${n1(b)} ${n1((a + c) / 2)},${n1(d)} ${n1(c)},${n1(d)}`;
/** The same curve, continuing a line that has already started. */
const onward = (a: number, b: number, c: number, d: number) => curve(a, b, c, d).replace(/^M[^C]*/, "");

/** A squeezed picture keeps all its colour; as it opens it comes back into proportion. */
function press(img: HTMLElement, full: number, h: number) {
  let m = Math.max(0, Math.min(1, (h - 14) / 76));
  m = m * m * (3 - 2 * m);
  const shown = full + (Math.min(h, full) - full) * m;
  img.style.transform = `translateY(${((h - full) / 2).toFixed(2)}px) scale(${Math.max(1, h / full).toFixed(4)},${(h / shown).toFixed(4)})`;
}

export function mount(root: HTMLElement, data: FigureData): () => void {
  const { has, kinds, techniques, places, mode } = data;
  const onMap = mode === "map";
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
  const sheetOn = () => onMap && !small.matches;

  let over: string | null = "xx", held: string | null = null, awake = false;

  /* ---------- the stack: pictures squeezed to lines, one or a few open ---------- */
  function makeStack(el: HTMLElement, items: string[], breaks: string[], gap = 6): Stack {
    const box = byId("[data-stack] [data-id]") as Record<string, Box>, cur: Record<string, number> = {}, want: Record<string, number> = {}, mid: Record<string, number> = {}, gone = new Set<string>(), cuts = new Set(breaks);
    let raf = 0, last = 0, at = -1, width = 0;
    const room = () => st.h - cuts.size * gap;
    const fit = (id: string) => { const b = box[id], i = b.pic!; if (i.naturalWidth && width) { b.full = (width * i.naturalHeight) / i.naturalWidth; i.style.height = b.full + "px"; } };
    const st: Stack = {
      el, box, mid, h: 0, after: null,
      size(w, h) { width = w; st.h = h; el.style.width = w + "px"; el.style.height = h + "px"; items.forEach(fit); },
      aim(id, set, kin, now, share = 0.64) {
        const here = items.filter((w) => !gone.has(w)), T = room();
        set = set.filter((w) => here.includes(w)); kin = kin.filter((w) => here.includes(w) && !set.includes(w));
        const rest = here.filter((w) => !set.includes(w) && !kin.includes(w)), full = Math.min(width * 0.667, T * share), n = set.length;
        items.forEach((w) => (want[w] = 0)); at = n === 1 ? items.indexOf(set[0]) : -1;
        if (!n) here.forEach((w) => (want[w] = T / here.length));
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
        items.forEach((w) => { if (cuts.has(w)) y += gap; const h = cur[w] * f, b = box[w]; mid[w] = y + h / 2; b.style.height = h.toFixed(2) + "px"; b.style.transform = `translateY(${y.toFixed(2)}px)`; if (b.full) press(b.pic!, b.full, h); y += h; });
        st.after?.();
      },
      stop() { cancelAnimationFrame(raf); },
    };
    // the change travels outward from the picture that opens
    function tick(t: number) {
      const dt = Math.min(0.05, (t - last) / 1000); last = t; let moving = false;
      items.forEach((w, i) => { const k = at < 0 ? 9 : 13 / (1 + Math.abs(i - at) * 0.07), d = want[w] - cur[w]; if (Math.abs(d) > 0.15) { cur[w] += d * (1 - Math.exp(-dt * k)); moving = true; } else cur[w] = want[w]; });
      st.draw(); raf = moving && el.offsetParent ? requestAnimationFrame(tick) : 0; if (!raf) Object.assign(cur, want);
    }
    items.forEach((w) => {
      const i = (box[w].pic = box[w].querySelector("img")!); cur[w] = want[w] = 1;
      on(i, "load", () => { fit(w); st.draw(); }); on(i, "error", () => { gone.add(w); aim(); });
      if (i.complete && !i.naturalWidth && i.src) gone.add(w);
    });
    const under = (e: MouseEvent) => { const y = e.clientY - el.getBoundingClientRect().top; let t = 0; for (const w of items) { if (cuts.has(w)) t += gap; t += want[w]; if (y < t) return w; } return items[items.length - 1]; };
    let aimed: string | null = null;
    on<PointerEvent>(el, "pointermove", (e) => { if (e.pointerType !== "mouse") return; const w = under(e); if (w !== aimed) { aimed = w; point(w); } });
    on(el, "pointerleave", () => { aimed = null; });
    on<PointerEvent>(el, "click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault();
      const w = small.matches && isWork(over) && items.includes(over) ? over : under(e);
      if (e.pointerType === "touch" && !small.matches && over !== w) { awake = true; over = w; aim(); } else node[w].click(); // the word's own link, so moving between pages stays instant
    });
    return st;
  }

  /* ---------- the figure ---------- */
  const fig = q("[data-fig]"), svg = q("[data-fig] > svg"), cap = q("[data-cap]"), top = q("[data-top]"), node = byId("[data-fig] .col [data-id]");
  const pics = ids.filter((id) => work[id].still);
  const main = makeStack(q("[data-stack]"), pics, data.breaks);
  const columns = [".col-kinds", ".col-works", ".col-places"].map((c) => all(`[data-fig] ${c} .g`).map((g) => ({ head: g.querySelector<HTMLElement>(".h")!, list: [...g.querySelectorAll<HTMLElement>("[data-id]")] })));
  const wires: { a: string; b: string; kind: 0 | 1 | 2; p: SVGPathElement }[] = [];
  ids.forEach((w) => { of[w].forEach((o) => wires.push({ a: o, b: w, kind: places.includes(o) ? 2 : 0, p: line(svg) })); if (work[w].still) wires.push({ a: w, b: w, kind: 1, p: line(svg) }); });
  let geo = { ph: false, W: 0, xL: 0, xP: 0, xE: 0, xA: 0, xB: 0, xN: 0 };
  const at: Record<string, [number, number]> = {};

  function build() {
    const ph = small.matches;
    if (ph && main.el.parentNode !== top) top.prepend(main.el, cap); else if (!ph && main.el.parentNode !== fig) { fig.append(main.el); fig.after(cap); }
    const W = fig.parentElement!.clientWidth; if (W < 50) return;
    fig.classList.add("ready");
    const most = (list: string[]) => Math.ceil(Math.max(...list.map((i) => node[i].offsetWidth))), wide = innerWidth >= 1180, side = wide ? most(places) + 4 : 0;
    const xL = ph ? Math.round(W * 0.37) : Math.max(most([...kinds, ...techniques]), ...columns[0].map((g) => g.head.offsetWidth)) + 2;
    const xP = xL + (ph ? W * 0.08 : wide ? Math.max(72, W * 0.06) : 52), xE = xP + most(ids) + 10, xA = xE + (wide ? Math.max(60, W * 0.045) : 44), xN = wide ? W - side : W, xB = wide ? xN - Math.max(72, W * 0.06) : W;
    const H = ph ? 750 : Math.max(620, Math.min(innerHeight - 158, 800));
    geo = { ph, W, xL, xP, xE, xA, xB, xN }; fig.style.height = H + "px";
    const css = document.documentElement.style; css.setProperty("--p", xP + "px"); css.setProperty("--x", xA + "px");
    if (ph) { main.el.style.left = "0"; main.size(W, Math.round(Math.min(W * 0.6 + 54, innerHeight * 0.4))); } else { main.el.style.left = xA + "px"; main.size(xB - xA, H); }
    // lines keep one rhythm; spare height goes between the groups
    const column = (gs: (typeof columns)[number], x: number, right: boolean) => {
      const n = gs.reduce((s, g) => s + g.list.length, 0) + gs.length - 0.5, even = (H - 8) / (n + (gs.length - 1) * 0.55), r = Math.min(even, 25), gap = gs.length > 1 ? (H - 8 - r * n) / (gs.length - 1) : 0; let y = 8;
      const put = (e: HTMLElement) => { e.style.top = n1(y) + "px"; e.style.right = right ? W - x + "px" : ""; e.style.left = right ? "" : x + "px"; if (e.dataset.id) at[e.dataset.id] = [right ? x : x + e.offsetWidth, y]; y += r; };
      gs.forEach((g) => { put(g.head); g.list.forEach(put); y += gap; });
    };
    column(columns[0], xL, true); column(columns[1], xP, false); if (!ph) column(columns[2], xN, false);
    aim(true);
  }
  main.after = () => {
    const { ph, W, xL, xP, xA, xB, xN, xE } = geo, mid = main.mid; if (!xL || (ph && !onMap)) return;
    wires.forEach(({ a, b, kind, p }) => {
      if (kind === 0) p.setAttribute("d", curve(xL + (ph ? 5 : 8), at[a][1], xP - (ph ? 5 : 8), at[b][1]));
      else if (ph) p.removeAttribute("d");
      else if (kind === 1) p.setAttribute("d", `M${n1(at[a][0] + 8)},${n1(at[a][1])}H${n1(xE)}` + onward(xE, at[a][1], xA - 5, mid[a]));
      else if (xN >= W) p.removeAttribute("d");
      else if (mid[b] != null) p.setAttribute("d", curve(xB + 5, mid[b], xN - 8, at[a][1]));
      else p.setAttribute("d", `M${n1(at[b][0] + 8)},${n1(at[b][1])}H${n1(xB + 5)}` + onward(xB + 5, at[b][1], xN - 8, at[a][1])); // no picture: the line passes behind the stack
    });
  };

  /* ---------- the map: words first. everything drifts towards what it shares,
     around TouchDesigner; a picture opens only at the work pointed at ---------- */
  const sheet = root.querySelector<HTMLElement>("[data-sheet]"), M: Record<string, Node> = {}, every = [...kinds, ...techniques, ...places, ...ids], hub = "touchdesigner";
  const ties: { o: string; w: string; p: SVGPathElement }[] = [];
  let mw = 0, mh = 0, mraf = 0, opened = "";
  function mapMake(sheet: HTMLElement) {
    const lines = sheet.querySelector("svg")!, el = byId("[data-sheet] [data-id]");
    ids.forEach((w) => of[w].forEach((o) => ties.push({ o, w, p: line(lines) })));
    every.forEach((id) => {
      const e = el[id], label = e.querySelector<HTMLElement>(".c") ?? e, img = e.querySelector("img");
      const m: Node = (M[id] = { id, e, label, frame: e.querySelector(".f"), img, note: e.querySelector(".d"), ratio: 0.66, up: false, x: 0, y: 0, w: 0, h: 0, tx: 0, ty: 0, tw: label.offsetWidth + 2, th: label.offsetHeight, ww: 0, hh: 0, hx: 0, hy: 0, open: 0, shown: 0 });
      if (img) { const known = () => { if (img.naturalWidth) m.ratio = img.naturalHeight / img.naturalWidth; }; known(); on(img, "load", known); }
      listen(e, id);
    });
  }
  function mapBuild(sheet: HTMLElement) {
    if (!M[hub]) mapMake(sheet);
    mw = Math.max(sheet.parentElement!.clientWidth, 1080); mh = Math.max(innerHeight - 92, 800); sheet.style.width = mw + "px"; sheet.style.height = mh + "px";
    const cx = mw / 2, cy = mh / 2, put = (id: string, x: number, y: number) => { M[id].x = x; M[id].y = y; }, centre = () => put(hub, cx, cy);
    centre(); const ring = kinds.filter((k) => k !== hub);
    // busier words get a wider slice of the circle, so no side is heavier
    const load = ring.map((k) => 1 + ids.filter((w) => of[w].find((o) => o !== hub) === k).length), sum = load.reduce((a, b) => a + b); let run = 0;
    ring.forEach((k, i) => { const a = -3.5 + ((run + load[i] / 2) / sum) * Math.PI * 2; run += load[i]; put(k, cx + Math.cos(a) * 0.3 * mw, cy + Math.sin(a) * 0.32 * mh); });
    ids.forEach((w, i) => { const c = M[of[w].find((o) => o !== hub)!], a = i * 2.4; put(w, c.x + (c.x - cx) * 0.25 + Math.cos(a) * 60, c.y + (c.y - cy) * 0.25 + Math.sin(a) * 40); });
    [...techniques, ...places].forEach((o, i) => { const n = has[o].length, x = has[o].reduce((s, w) => s + M[w].x, 0) / n, y = has[o].reduce((s, w) => s + M[w].y, 0) / n, out = places.includes(o) ? 1.5 : 0.7; put(o, cx + (x - cx) * out + (i % 3), cy + (y - cy) * out + (i % 5)); });
    every.forEach((id) => { const m = M[id]; m.w = m.tw; m.h = m.th; });
    for (let s = 0; s < 420; s++) {
      const c = 1 - s / 420;
      ties.forEach(({ o, w }) => { if (o === hub) return; const a = M[o], b = M[w], dx = b.x - a.x, dy = (b.y - a.y) * 1.6, d = Math.hypot(dx, dy) || 1, f = ((d - 120) / d) * 0.08 * c / Math.sqrt(has[o].length); a.x += dx * f; a.y += (dy * f) / 1.6; b.x -= dx * f; b.y -= (dy * f) / 1.6; });
      every.forEach((i, k) => { const a = M[i]; for (let j = k + 1; j < every.length; j++) { const b = M[every[j]], dx = b.x - a.x, dy = (b.y - a.y) * 1.8, d2 = dx * dx + dy * dy + 80; if (d2 < 90000) { const f = (420 * c) / d2; a.x -= dx * f; a.y -= dy * f; b.x += dx * f; b.y += dy * f; } } });
      apart(22, 20, 0.5); centre();
    }
    for (let s = 0; s < 900; s++) { const n = apart(18, 14, 0.5); centre(); if (!n) break; }
    every.forEach((id) => { const m = M[id]; m.hx = m.tx = m.x; m.hy = m.ty = m.y; m.ww = m.w; m.hh = m.h; m.up = m.hy > mh * 0.55; m.e.classList.toggle("up", m.up); });
    opened = ""; place(); sheet.classList.add("ready");
  }
  /* rectangles keep out of each other and inside the page; the one pointed at does not move */
  function apart(gx: number, gy: number, k: number, pin: string | null = null, tall = false) {
    let hit = 0;
    for (let i = 0; i < every.length; i++) {
      const a = M[every[i]];
      for (let j = i + 1; j < every.length; j++) {
        const b = M[every[j]], ox = (a.w + b.w) / 2 + gx - Math.abs(b.x - a.x), oy = (a.h + b.h) / 2 + gy - Math.abs(b.y - a.y);
        if (ox <= 0.5 || oy <= 0.5) continue; hit++;
        if (a.id === pin || b.id === pin) { step(a.id === pin ? a : b, a.id === pin ? b : a, gx, gy); continue; }
        if (ox < oy && !tall) { const s = ((b.x >= a.x ? 1 : -1) * ox * k) / 2; a.x -= s; b.x += s; } else { const s = ((b.y >= a.y ? 1 : -1) * oy * k) / 2; a.y -= s; b.y += s; }
      }
    }
    every.forEach((id) => { const m = M[id]; m.x = Math.max(m.w / 2, Math.min(mw - m.w / 2, m.x)); m.y = Math.max(m.h / 2, Math.min(mh - m.h / 2, m.y)); });
    return hit;
  }
  /* a word in the way of the open work takes the shortest way out that stays on the page */
  function step(p: Node, w: Node, gx: number, gy: number) {
    const X = (p.w + w.w) / 2 + gx, Y = (p.h + w.h) / 2 + gy;
    const ways: [number, number, boolean][] = [[p.x - X, w.y, p.x - X - w.w / 2 >= 0], [p.x + X, w.y, p.x + X + w.w / 2 <= mw], [w.x, p.y - Y, p.y - Y - w.h / 2 >= 0], [w.x, p.y + Y, p.y + Y + w.h / 2 <= mh]];
    const best = ways.filter((v) => v[2]).map((v) => ({ x: v[0], y: v[1], d: Math.hypot(v[0] - w.x, v[1] - w.y) })).sort((a, b) => a.d - b.d)[0];
    if (best) { const k = Math.min(1, 40 / (best.d || 1)); w.x += (best.x - w.x) * k; w.y += (best.y - w.y) * k; }
  }
  /* a word boxed in on every side goes to the nearest spot with room for it */
  const clear = (m: Node, x: number, y: number) => x - m.w / 2 >= 0 && x + m.w / 2 <= mw && y - m.h / 2 >= 0 && y + m.h / 2 <= mh && every.every((j) => j === m.id || Math.abs(M[j].x - x) >= (M[j].w + m.w) / 2 + 5 || Math.abs(M[j].y - y) >= (M[j].h + m.h) / 2 + 2);
  function moveToFree(m: Node) {
    for (let r = 8; r < 700; r += 8) for (let a = 0; a < 24; a++) { const x = m.x + Math.cos((a * Math.PI) / 12) * r, y = m.y + Math.sin((a * Math.PI) / 12) * r; if (clear(m, x, y)) { m.x = x; m.y = y; return; } }
  }
  /* open one work, or the few that share a pressed word: find the finished arrangement first, then glide to it */
  function settle(set: string[], one: boolean) {
    const was = every.map((i) => { const m = M[i]; return [m.x, m.y, m.w, m.h]; });
    every.forEach((i) => {
      const m = M[i], up = set.includes(i); m.open = 0; m.ww = m.tw; m.hh = m.th; m.e.classList.toggle("open", up && one);
      if (up) { const w = Math.max(m.tw, one ? 330 : 176); m.open = m.img ? w * (one ? 0.62 : 0.6) : 0; if (one && m.note) { m.note.style.width = w + "px"; m.hh += m.note.offsetHeight + 4; } if (m.open || one) m.ww = w; m.hh += m.open ? m.open + 3 : 0; }
      m.w = m.ww; m.h = m.hh; m.x = m.hx + (m.ww - m.tw) / 2; m.y = m.hy + (m.hh - m.th) / 2 - (m.up && m.open ? m.open + 3 : 0); // the name stays where it was; the picture opens under it, or over it low on the page
      if (up) { const l = m.x - m.w / 2, r = mw - m.x - m.w / 2; if (r < 180) m.x += r; else if (l < 150) m.x -= l; m.y = Math.max(m.h / 2, Math.min(mh - m.h / 2, m.y)); }
    });
    let s = 0; const pin = one ? set[0] : null; // the opened work keeps its place
    while (s++ < 1200 && apart(12, 8, s < 600 ? 0.6 : 0.9, pin));
    if (s > 1200) for (s = 0; s < 900 && apart(5, 3, 0.6, pin, true); s++); // tight corners settle for smaller gaps, one above the other
    if (s >= 900) every.forEach((i) => { if (i !== pin && !clear(M[i], M[i].x, M[i].y)) moveToFree(M[i]); });
    every.forEach((i, k) => { const m = M[i]; m.tx = m.x; m.ty = m.y; [m.x, m.y, m.w, m.h] = was[k]; });
  }
  function glide() {
    let mv = 0;
    every.forEach((i) => { const m = M[i]; for (const [a, b] of [["x", "tx"], ["y", "ty"], ["w", "ww"], ["h", "hh"]] as const) { const d = m[b] - m[a]; mv = Math.max(mv, Math.abs(d)); m[a] = Math.abs(d) < 0.3 || calm ? m[b] : m[a] + d * 0.16; } });
    place(); mraf = mv > 0.3 && !calm ? requestAnimationFrame(glide) : 0;
  }
  function place() {
    every.forEach((i) => {
      const m = M[i]; m.e.style.transform = `translate(${Math.round(m.x - m.w / 2)}px,${Math.round(m.y - m.h / 2)}px)`;
      if (m.img && m.frame) { const d = m.e.classList.contains("open") && m.note ? m.note.offsetHeight + 4 : 0, h = Math.max(0, m.h - m.th - d - 3), full = m.w * m.ratio; m.shown = h > 1 ? h : 0; m.frame.style.width = n1(m.w) + "px"; m.frame.style.height = n1(m.shown) + "px"; m.img.style.height = n1(full) + "px"; if (h > 1) press(m.img, full, h); }
    });
    ties.forEach(({ o, w, p }) => { const a = M[o], b = M[w]; p.setAttribute("d", curve(a.x, a.y, b.x - (b.w - b.tw) / 2, b.y - (b.h - b.th) / 2 + (b.up && b.shown ? b.shown + 3 : 0))); });
  }
  /* the path draws itself outward: first what it touches, then what those touch */
  function aimMap(sheet: HTMLElement, id: string | null, now?: boolean) {
    const one = isWork(id), set = !id ? [] : one ? [id] : id === held && has[id].length < 7 ? has[id] : [], key = set.join();
    if (key !== opened || now) { opened = key; settle(set, one); if (now) { every.forEach((i) => { const m = M[i]; m.x = m.tx; m.y = m.ty; m.w = m.ww; m.h = m.hh; }); place(); } else if (!mraf) mraf = requestAnimationFrame(glide); }
    const hop = one ? of[id].filter((o) => has[o].length < 8) : [], far = new Set(hop.flatMap((o) => has[o]));
    ids.forEach((w) => M[w].e.classList.toggle("far", far.has(w))); sheet.classList.toggle("busy", !!id);
    ties.forEach(({ o, w, p }) => {
      const was = p.getAttribute("class"), a = !!id && (o === id || w === id), b = !!id && !a && hop.includes(o), is = a ? "on" : b ? "far" : ""; p.setAttribute("class", is);
      if (is && was !== is && !calm) { const n = p.getTotalLength() * 1.5 + 160, back = a && w === id; p.animate([{ strokeDasharray: `${n} ${n}`, strokeDashoffset: back ? -n : n }, { strokeDasharray: `${n} ${n}`, strokeDashoffset: 0 }], { duration: a ? 700 : 900, delay: a ? 0 : 380, fill: "backwards", easing: "ease-out" }); }
    });
  }

  /* ---------- what is pointed at ---------- */
  function aim(now?: boolean) {
    const id = over || held, one = isWork(id), set = !id ? [] : one ? [id] : has[id], near = new Set(!id ? [] : one ? [id, ...of[id]] : [id, ...set]);
    const mark = (k: string, e: HTMLElement) => { e.classList.toggle("on", near.has(k)); e.classList.toggle("held", k === held); if (e.tagName === "BUTTON") e.setAttribute("aria-pressed", String(k === held)); };
    if (sheetOn() && sheet) { for (const k in M) mark(k, M[k].e); aimMap(sheet, id, now); }
    else {
      for (const k in node) mark(k, node[k]);
      main.aim(id, set, one && held && has[held].includes(id) ? has[held].filter((w) => w !== id) : [], now, small.matches ? 0.82 : 0.64); fig.classList.toggle("busy", awake); caption(one ? id : null);
      wires.forEach(({ a, b, kind, p }) => p.classList.toggle("on", kind === 1 ? set.includes(a) && (!one || a === id) : a === id || b === id)); cut();
    }
    stopFilm(); const frame = !one ? null : sheetOn() ? M[id].frame : main.box[id];
    if (awake && one && work[id].clip && frame) filmT = setTimeout(() => startFilm(id, frame), 650);
  }
  const notes = byId("[data-notes] [data-id]");
  function caption(id: string | null) { cap.replaceChildren(...(id ? [...notes[id].cloneNode(true).childNodes] : [])); }

  let film: HTMLVideoElement | null = null, filmT: ReturnType<typeof setTimeout> | undefined;
  function stopFilm() { clearTimeout(filmT); if (film) { film.pause(); film.removeAttribute("src"); film.load(); film.remove(); film = null; } }
  function startFilm(id: string, to: HTMLElement) { const v = (film = document.createElement("video")); v.muted = v.loop = v.playsInline = true; v.style.visibility = "hidden"; v.onplaying = () => { v.style.visibility = ""; }; v.src = work[id].clip!; to.append(v); v.play().catch(() => {}); }

  let soon: ReturnType<typeof setTimeout> | undefined;
  function point(id: string) { clearTimeout(soon); soon = setTimeout(() => { if (over === id && awake) return; awake = true; over = id; aim(); }, 60); }
  function hold(id: string | null) { clearTimeout(soon); held = kept = id; try { history.replaceState(history.state, "", id ? "#" + id : location.pathname + location.search); } catch {} }
  function listen(e: HTMLElement, id: string) {
    on(e, "focus", () => { if (e.matches(":focus-visible")) point(id); });
    on<PointerEvent>(e, "click", (ev) => {
      if (isWork(id)) { if (ev.pointerType === "touch" && !(over === id && awake)) { ev.preventDefault(); clearTimeout(soon); awake = true; over = id; aim(); } }
      else { hold(held === id ? null : id); awake = true; over = id; aim(); }
    });
  }
  for (const id in node) { listen(node[id], id); on<PointerEvent>(node[id], "pointerenter", (e) => { if (e.pointerType === "mouse") point(id); }); }
  on(fig, "pointerleave", () => { clearTimeout(soon); if (held && over !== held) { over = held; aim(); } });
  if (sheet) {
    // only a pointer that really moved counts: words gliding past a still one are ignored
    let was = [-9, -9];
    on<PointerEvent>(sheet, "pointermove", (e) => {
      if (e.pointerType !== "mouse" || Math.abs(e.clientX - was[0]) + Math.abs(e.clientY - was[1]) < 2) return; was = [e.clientX, e.clientY];
      const id = (e.target as Element).closest<HTMLElement>("[data-id]")?.dataset.id;
      if (id === over && id) clearTimeout(soon); else if (id) point(id); else if (over && over !== held) { clearTimeout(soon); soon = setTimeout(() => { over = held; aim(); }, 260); }
    });
    on(sheet, "pointerleave", () => { clearTimeout(soon); if (over !== held) { over = held; aim(); } });
  }
  on<KeyboardEvent>(window, "keydown", (e) => { if (e.key === "Escape" && held) { over = sheetOn() ? null : held; hold(null); aim(); } });

  /* ---------- the wall of pictures: a pressed word cuts it down to what it gathers ---------- */
  const cells = byId("[data-wall] .cell"), wall = root.querySelector<HTMLElement>("[data-wall]"), parts = all<HTMLElement>("[data-wall] section"), again = all("[data-wall] .side [data-word]");
  function cut() {
    if (!wall) return; const set = held && has[held]; wall.classList.toggle("cut", !!set);
    for (const w in cells) cells[w].hidden = !!set && !set.includes(w);
    parts.forEach((s) => { s.hidden = !!set && ![...s.querySelectorAll<HTMLElement>(".cell")].some((c) => !c.hidden); });
    again.forEach((b) => { b.classList.toggle("held", b.dataset.word === held); b.setAttribute("aria-pressed", String(b.dataset.word === held)); });
  }
  again.forEach((b) => on(b, "click", () => {
    const id = b.dataset.word!, part = b.closest("section")!; hold(held === id ? null : id); over = held || "xx"; awake = !!held; const y = part.getBoundingClientRect().top; aim();
    if (!part.hidden) scrollBy({ top: part.getBoundingClientRect().top - y, behavior: "instant" });
  }));
  for (const w in cells) {
    const shot = cells[w].querySelector<HTMLElement>(".shot"); if (!shot || !work[w].clip) continue;
    on<PointerEvent>(cells[w], "pointerenter", (e) => { if (e.pointerType !== "mouse") return; stopFilm(); filmT = setTimeout(() => startFilm(w, shot), 250); }); on(cells[w], "pointerleave", stopFilm);
  }

  /* ---------- the phone's list: scrolling it is the phone's way of pointing ---------- */
  const listEl = root.querySelector<HTMLElement>("[data-list]"), rows = all("[data-list] .row"), jumps = all("[data-jump]");
  jumps.forEach((j) => on(j, "click", () => { const h = q(`[data-shelf="${j.dataset.jump}"]`); scrollTo({ top: h.getBoundingClientRect().top + scrollY - top.offsetHeight + 2, behavior: calm ? "auto" : "smooth" }); }));
  let sraf = 0;
  function read() {
    sraf = 0; if (!small.matches || onMap || !rows.length) return;
    const y = top.getBoundingClientRect().bottom + 48, hit = rows.find((a) => a.getBoundingClientRect().bottom > y) ?? rows[rows.length - 1], id = hit.dataset.id!;
    if (id !== over || !hit.classList.contains("on")) { rows.forEach((a) => a.classList.toggle("on", a === hit)); jumps.forEach((j) => j.classList.toggle("on", j.dataset.jump === hit.dataset.group)); over = id; if (scrollY > 4) awake = true; aim(); }
  }
  on(window, "scroll", () => { if (!sraf) sraf = requestAnimationFrame(read); }, { passive: true });

  function view() {
    stopFilm(); clearTimeout(soon); awake = !!held;
    if (small.matches) { if (!onMap) held = null; awake = !!held; over = held ?? "xx"; build(); if (listEl) listEl.style.paddingBottom = Math.max(40, innerHeight - top.offsetHeight - 60) + "px"; read(); }
    else if (sheetOn() && sheet) { over = held; mapBuild(sheet); aim(true); }
    else { over = held ?? "xx"; build(); }
  }
  const fromHash = () => { const h = decodeURIComponent(location.hash.slice(1)); return h in has ? h : null; };
  held = fromHash() ?? kept; kept = held;
  let rz: ReturnType<typeof setTimeout> | undefined, rw = innerWidth;
  on(window, "resize", () => { clearTimeout(rz); rz = setTimeout(() => { if (small.matches && innerWidth === rw) return; rw = innerWidth; view(); }, 140); });
  on(window, "hashchange", () => { held = kept = fromHash(); view(); });
  view();

  return () => {
    off.abort(); stopFilm(); clearTimeout(soon); clearTimeout(rz); main.stop(); cancelAnimationFrame(mraf); cancelAnimationFrame(sraf);
    root.querySelectorAll("svg path").forEach((p) => p.remove()); fig.classList.remove("ready"); sheet?.classList.remove("ready");
    fig.append(main.el); fig.after(cap); cap.replaceChildren();
  };
}
