/**
 * Draws the map (practice-map.tsx), in one of three ways.
 *
 * Network: names only. They find their own places once: they push apart,
 * joined ones pull together, and the result is fitted to the window. Pointing
 * at one lights what it is joined to and opens pictures there; everything else
 * steps aside for the pictures and steps back afterwards.
 *
 * With pictures, and slime mould: every work is its picture, in a place worked
 * out ahead of time (map.json), joined by curves or by the mould's own routes.
 *
 * Pressing a name moves in on it and all it is joined to.
 */
import { lines, PIC, type MapNode } from "@/content/map";

export const LOOKS = { slime: "slime mould", network: "network", pictures: "with pictures" } as const;
export type Look = keyof typeof LOOKS;
export interface MapLink { url: string; still: string | null; note: string }
/** scripts/make-map.mjs: where things sit in a W by H space, the route of every join, and all routes laid over each other by thickness */
export interface Plan { W: number; H: number; at: Record<string, number[]>; routes: Record<string, string>; tubes: [number, string][] }
export interface MapHandle { hold(id: string | null): void; point(id: string | null): void; closer(by: number): void; whole(): void; stop(): void }
interface Box { tx: number; ty: number; rx: number; ry: number }
interface N extends MapNode, Box {
  /** free layout, then the place in this window; tx, ty is where it is asked to be, x, y where it is */
  fx: number; fy: number; hx: number; hy: number; x: number; y: number; vx: number; vy: number;
  deg: number; near: Set<N>; el: SVGElement; shot: boolean;
}
interface E { s: N; t: N; el: SVGPathElement; bend: number; many: boolean }
const HUB = "touchdesigner";

const NS = "http://www.w3.org/2000/svg";
const FONT = '"Times New Roman", Times, serif';
/** Room kept clear at the bottom of the window, and for the panel on the right. */
const EDGE = 16, FOOT = 40, PANEL = 290;

/* the same picture every time: randomness comes from each name itself */
const seeded = (a: number) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const clamp = (v: number, a: number, b: number) => (a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v)));

/** One pen stroke that goes round a little more than once and misses its start. */
function pen(rx: number, ry: number, r: () => number) {
  const n = 40, start = r() * 6.283, total = 6.6 + r() * 0.42, a1 = r() * 6.283, a2 = r() * 6.283, amp = 0.7 + r() * 0.8, spiral = (r() < 0.5 ? -1 : 1) * (1.3 + r() * 1.4);
  return "M" + Array.from({ length: n + 1 }, (_, i) => { const t = i / n, th = start + t * total, off = amp * (Math.sin(th * 2 + a1) * 0.6 + Math.sin(th * 3 + a2) * 0.4) + t * spiral; return `${(Math.cos(th) * (rx + off)).toFixed(1)},${(Math.sin(th) * (ry + off * 0.6)).toFixed(1)}`; }).join("L");
}

export function mountMap(svg: SVGSVGElement, list: MapNode[], joins: [string, string][], look: Look, links: Record<string, MapLink>, plan: Plan | null, on: { pick(id: string | null): void; over(id: string | null): void; open(url: string): void }): MapHandle {
  const gE = svg.querySelector("[data-lines]")!, gN = svg.querySelector("[data-names]")!, gP = svg.querySelector("[data-pics]")!;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, off = new AbortController(), signal = off.signal;
  const ctx = document.createElement("canvas").getContext("2d")!;
  const make = (tag: string, attrs: Record<string, string | number>, to: Element) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, String(attrs[k])); to.append(e); return e; };

  /* ---------- names and joins ---------- */
  const nodes: N[] = list.map((m) => {
    const r = seeded(hash(m.id)), work = m.type === "w";
    ctx.font = `${work ? "bold 15px" : "14.5px"} ${FONT}`;
    const w = ctx.measureText(m.label).width / 2, url = links[m.id]?.url, el = make(url ? "a" : "g", { class: "n " + m.type, "data-id": m.id, "aria-label": m.label, ...(url ? { href: url, ...(/^https?:/.test(url) ? { target: "_blank", rel: "noopener noreferrer" } : {}) } : { tabindex: 0, role: "button" }) }, gN) as SVGElement;
    const shot = !!plan && !!links[m.id]?.still, under = shot ? lines(m.label) : [];
    const rx = shot ? PIC.w / 2 : w * 1.06 + 11, ry = shot ? (PIC.h + 4 + under.length * 14) / 2 : 13;
    if (shot) {
      const wide = Math.max(...under.map((l) => ctx.measureText(l).width)) * 0.92 + 6;
      make("rect", { class: "hit", x: -wide / 2, y: PIC.h - ry, width: wide, height: ry * 2 - PIC.h }, el);
      make("image", { href: links[m.id].still!, x: -rx, y: -ry, width: PIC.w, height: PIC.h, preserveAspectRatio: "xMidYMid slice" }, el);
      make("rect", { class: "edge", x: -rx, y: -ry, width: PIC.w, height: PIC.h }, el);
      under.forEach((l, i) => { make("text", { y: PIC.h - ry + 12 + i * 14 }, el).textContent = l; });
    } else {
      make("ellipse", { class: "hit", rx, ry }, el); make("path", { class: "o", d: pen(rx, ry, r) }, el);
      make("text", { y: 0.5 }, el).textContent = m.label;
    }
    return { ...m, fx: 0, fy: 0, hx: 0, hy: 0, tx: 0, ty: 0, x: 0, y: 0, vx: 0, vy: 0, rx, ry, deg: 0, near: new Set<N>(), el, shot };
  });
  const by = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const mould = look === "slime" && !!plan, gT = mould ? make("g", { class: "tubes" }, gE) : null;
  if (gT) plan!.tubes.forEach(([width, d]) => make("path", { d, "stroke-width": width }, gT));
  const edges: E[] = joins.map(([a, b]) => {
    const s = by[a], t = by[b], many = b === HUB; s.near.add(t); t.near.add(s); if (!many) { s.deg++; t.deg++; }
    return { s, t, many, el: make("path", { class: many ? "e many" : "e", ...(mould ? { d: plan!.routes[`${a}>${b}`] } : {}) }, gE) as SVGPathElement, bend: (0.18 + (hash(b + a) % 100) / 550) * (hash(a + b) & 1 ? 1 : -1) };
  });

  /* ---------- keeping names off each other ---------- */
  /** `firm` ones stay; what they meet moves instead. Returns how many still touch. */
  function part<T extends { rx: number; ry: number }>(all: T[], X: keyof T, Y: keyof T, padX: number, padY: number, firm?: (n: T) => boolean) {
    let hits = 0; const v = (n: T, k: keyof T) => n[k] as number, add = (n: T, k: keyof T, d: number) => { (n[k] as number) += d; };
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
      const a = all[i], b = all[j], dx = v(b, X) - v(a, X), dy = v(b, Y) - v(a, Y), ox = a.rx + b.rx + padX - Math.abs(dx), oy = a.ry + b.ry + padY - Math.abs(dy); if (ox <= 0 || oy <= 0) continue;
      const fa = firm?.(a), fb = firm?.(b); if (fa && fb) continue;
      if (Math.min(ox, oy) > 0.6) hits++;
      const wa = fa ? 0 : fb ? 1 : 0.5;
      if (oy <= ox) { const p = (dy < 0 ? -1 : 1) * oy; add(a, Y, -p * wa); add(b, Y, p * (1 - wa)); } else { const p = (dx < 0 ? -1 : 1) * ox; add(a, X, -p * wa); add(b, X, p * (1 - wa)); }
    }
    return hits;
  }

  /* ---------- finding places, once ---------- */
  if (!plan) (function arrange() {
    const r = seeded(11); nodes.forEach((n, i) => { const a = i * 2.4, d = 26 * Math.sqrt(i + 1); n.fx = Math.cos(a) * d * 1.4 + r(); n.fy = Math.sin(a) * d + r(); });
    for (let al = 1; al > 0.003; al *= 0.985) {
      for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j], dx = b.fx - a.fx, dy = (b.fy - a.fy) * 1.3, s = (al * 420) / Math.max(30, dx * dx + dy * dy); a.vx -= dx * s; a.vy -= dy * s; b.vx += dx * s; b.vy += dy * s;
      }
      edges.forEach(({ s, t, many }) => { const dx = t.fx - s.fx, dy = t.fy - s.fy, l = Math.hypot(dx, dy) || 1, k = ((l - 70) / l) * al * (many ? 0.02 : 0.5 / Math.sqrt(Math.min(s.deg, t.deg) || 1)) * 0.5; s.vx += dx * k; s.vy += dy * k; t.vx -= dx * k; t.vy -= dy * k; });
      nodes.forEach((n) => { const c = al * (n.id === HUB ? 0.12 : n.deg < 2 ? 0.035 : 0.025); n.vx = (n.vx - n.fx * c * 0.7) * 0.6; n.vy = (n.vy - n.fy * c * 1.3) * 0.6; n.fx += n.vx; n.fy += n.vy; });
      part(nodes, "fx", "fy", 14, 10);
    }
    nodes.forEach((n) => { n.vx = n.vy = 0; });
  })();

  /* ---------- fitting the window: drawn a little smaller only if it must be. On a phone it is turned
     upright and made as tall as readable type needs, and scrolls with the page ---------- */
  let W = 0, H = 0, K = 1, dx0 = 0, dy0 = 0, phone = false;
  function shape() {
    const w = svg.clientWidth; phone = w < 700; const h = phone ? innerHeight - 72 : svg.clientHeight; if (w < 50 || h < 50) return;
    if (plan) {
      K = Math.min(w / plan.W, (h - 38) / plan.H); W = w / K; H = h / K; dx0 = (W - plan.W) / 2; dy0 = Math.max(0, (H - 38 / K - plan.H) / 2);
      nodes.forEach((n) => { n.hx = plan.at[n.id][0] + dx0; n.hy = plan.at[n.id][1] + dy0; });
      if (mould) gE.setAttribute("transform", `translate(${dx0.toFixed(1)},${dy0.toFixed(1)})`);
      return;
    }
    // where each came out, half by distance and half by order, so that no corner is left empty
    const tall = phone || h > w * 1.1, u = (n: N) => (tall ? n.fy : n.fx), v = (n: N) => (tall ? n.fx : n.fy), span = (f: (n: N) => number) => { const all = nodes.map(f), a = Math.min(...all), b = Math.max(...all); const rank = [...all].sort((p, q) => p - q); return (n: N) => (0.35 * (f(n) - a)) / (b - a) * 2 + (0.65 * rank.indexOf(f(n))) / (all.length - 1) * 2 - 1; }, across = span(u), along = span(v);
    for (let go = 0; go < 24; go++) {
      K = phone ? 0.9 : Math.pow(0.96, tall ? go : Math.max(0, go - 3)); W = w / K; H = (phone ? h * (1 + go * 0.06) : h) / K; const e = EDGE / 2 + 4, f = FOOT / K;
      nodes.forEach((n) => { n.hx = W / 2 + across(n) * (W / 2 - e - n.rx); n.hy = e + n.ry + ((along(n) + 1) / 2) * (H - f - e - n.ry * 2); });
      const airy = tall ? 0 : Math.max(0, 3 - go), px = tall ? 9 : 16 + airy * 9, py = tall ? 5 : 9 + airy * 6; // as much room between names as the window has
      let i = 0, hits = 1; while (hits && i++ < 320) { hits = part(nodes, "hx", "hy", px, py); nodes.forEach((n) => { n.hx = clamp(n.hx, e + n.rx, W - e - n.rx); n.hy = clamp(n.hy, e + n.ry, H - f - n.ry); }); }
      if (!hits) break;
    }
    svg.style.height = phone ? `${H * K}px` : "";
  }

  /* ---------- the pictures a name opens, and what steps aside for them ---------- */
  let over: N | null = null, held: N | null = null, opened: Box[] = [];
  const clash = (a: Box, b: Box, pad: number) => Math.max(0, a.rx + b.rx + pad - Math.abs(a.tx - b.tx)) * Math.max(0, a.ry + b.ry + pad - Math.abs(a.ty - b.ty));
  function scene() {
    nodes.forEach((n) => { n.tx = n.hx; n.ty = n.hy; n.el.classList.remove("away"); }); gP.replaceChildren(); opened = [];
    const c = over ?? held; if (!c || phone || plan) return;
    if (c === held && links[c.id]) return; // its picture is in the panel
    const lit = new Set<N>([c, ...c.near]), own = !!links[c.id], rest = nodes.filter((n) => !lit.has(n));
    const from = (own ? [c] : [...c.near]).filter((n) => links[n.id]?.still), many = from.length, foot = own ? 20 : 0;
    // the ones with least room around them choose first
    const tight = (n: N) => [...lit].filter((m) => Math.hypot(m.hx - n.hx, (m.hy - n.hy) * 2) < 200).length;
    from.sort((a, b) => tight(b) - tight(a));
    // a size at which every one finds a place, or else the most that do
    let set: [N, Box][] = [];
    for (const w of own ? [252, 200] : many < 5 ? [186, 156, 126] : many < 9 ? [138, 114, 96] : [108, 90, 78]) {
      for (let go = 0; go < 4 && set.length < many; go++) {
        const t = place(w); if (t.length > set.length) set = t;
        const had = new Set(t.map(([n]) => n)); from.sort((a, b) => Number(had.has(a)) - Number(had.has(b))); // whoever missed out goes first
      }
      if (set.length === many) break;
    }
    function place(w: number) {
    const h = Math.round(w / 1.5), pics: Box[] = [], done: [N, Box][] = [];
    for (const n of from) {
      const rx = w / 2, ry = (h + foot) / 2, gap = 4, down = n.ry + gap + ry, side = n.rx + gap + rx, slip = Math.max(0, rx - n.rx), drop = Math.max(0, ry - n.ry);
      const places = [[0, down], [0, -down], [slip, down], [-slip, down], [slip, -down], [-slip, -down], [side, 0], [-side, 0], [side, drop], [-side, drop], [side, -drop], [-side, -drop]];
      let best: Box | null = null, least = Infinity;
      places.forEach(([dx, dy], i) => {
        const b = { tx: n.tx + dx, ty: n.ty + dy, rx, ry }; if (b.tx - rx < 8 || b.tx + rx > W - 8 || b.ty - ry < 8 || b.ty + ry > H - FOOT / K) return;
        if (pics.some((p) => clash(b, p, 6)) || [...lit].some((m) => clash(b, m, 2) > (own ? 400 : 1))) return;
        const cost = rest.filter((m) => clash(b, m, 4)).length * 2 + i * 0.4; if (cost < least) { least = cost; best = b; }
      });
      if (best) { pics.push(best); done.push([n, best]); }
    }
    return done;
    }
    const pics = (opened = set.map(([, b]) => b));
    for (const [n, b] of set) {
      const { rx, ry } = b, w = rx * 2, h = ry * 2 - foot, { url, still, note } = links[n.id], g = make("a", { class: "pic", "data-id": n.id, href: url, tabindex: -1, "aria-hidden": "true", transform: `translate(${b.tx.toFixed(1)},${b.ty.toFixed(1)})`, ...(/^https?:/.test(url) ? { target: "_blank", rel: "noopener noreferrer" } : {}) }, gP);
      make("rect", { x: -rx, y: -ry, width: w, height: h + foot }, g);
      make("image", { href: still!, x: -rx, y: -ry, width: w, height: h, preserveAspectRatio: "xMidYMid slice" }, g);
      if (foot) make("text", { x: -rx, y: ry - 8 }, g).textContent = note;
    }
    if (!pics.length) return;
    const all: Box[] = [...nodes, ...pics], fixed = new Set<Box>([...lit, ...pics]);
    for (let i = 0; i < 160; i++) { const hits = part(all, "tx", "ty", 10, 6, (m) => fixed.has(m)); rest.forEach((n) => { n.tx = clamp(n.tx, n.rx + 6, W - n.rx - 6); n.ty = clamp(n.ty, n.ry + 6, H - FOOT / K - n.ry); }); if (!hits) break; }
    // no room left for these: they go rather than sit on top of something
    rest.forEach((n, i) => { if ([...fixed, ...rest.slice(0, i).filter((m) => !m.el.classList.contains("away"))].some((m) => clash(n, m, -3))) n.el.classList.add("away"); });
  }

  function paint() {
    const c = over ?? held, set = c && new Set<N>([c, ...c.near]); svg.classList.toggle("busy", !!c);
    nodes.forEach((n) => { n.el.classList.toggle("on", !!set?.has(n)); n.el.classList.toggle("sel", n === held); if (!links[n.id]) n.el.setAttribute("aria-pressed", String(n === held)); });
    edges.forEach((e) => e.el.classList.toggle("on", !!c && (e.s === c || e.t === c)));
    on.over(over?.id ?? null);
  }

  /* ---------- drawing ---------- */
  const rim = (n: N, ux: number, uy: number) => (n.shot ? Math.min(n.rx / Math.max(1e-6, Math.abs(ux)), n.ry / Math.max(1e-6, Math.abs(uy))) : 1 / Math.hypot(ux / n.rx, uy / n.ry)) + 2;
  function draw() {
    for (const n of nodes) n.el.setAttribute("transform", `translate(${n.x.toFixed(2)},${n.y.toFixed(2)})`);
    if (!mould) for (const { s, t, el, bend } of edges) {
      const dx = t.x - s.x, dy = t.y - s.y, l = Math.hypot(dx, dy) || 1; let d = "";
      // straight where the two are so close that a bend would vanish behind them
      const b = l < s.rx + t.rx + 24 ? 0 : bend, mx = (s.x + t.x) / 2 - dy * b, my = (s.y + t.y) / 2 + dx * b, p = Math.hypot(mx - s.x, my - s.y) || 1, q = Math.hypot(mx - t.x, my - t.y) || 1;
      const ux = (mx - s.x) / p, uy = (my - s.y) / p, vx = (mx - t.x) / q, vy = (my - t.y) / q, r1 = rim(s, ux, uy), r2 = rim(t, vx, vy);
      if (r1 + r2 < l) d = `M${(s.x + ux * r1).toFixed(1)},${(s.y + uy * r1).toFixed(1)}Q${mx.toFixed(1)},${my.toFixed(1)} ${(t.x + vx * r2).toFixed(1)},${(t.y + vy * r2).toFixed(1)}`;
      el.setAttribute("d", d);
    }
  }

  /* ---------- stepping aside, then still again ---------- */
  let raf = 0, last = 0;
  function tick(t: number) {
    const k = 1 - Math.exp(-Math.min(0.05, (t - last) / 1000) * 11); last = t; let moving = false;
    for (const n of nodes) { const dx = n.tx - n.x, dy = n.ty - n.y; if (Math.abs(dx) + Math.abs(dy) > 0.15) { n.x += dx * k; n.y += dy * k; moving = true; } else { n.x = n.tx; n.y = n.ty; } }
    draw(); raf = moving ? requestAnimationFrame(tick) : 0;
  }
  function go(now = calm) {
    scene(); paint();
    if (now) { nodes.forEach((n) => { n.x = n.tx; n.y = n.ty; }); draw(); } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }

  /* ---------- moving in and around: x, y is the top left corner, k how close ---------- */
  let v = { x: 0, y: 0, k: 1 }, glide = 0;
  const show = (n: typeof v) => { v = n; svg.setAttribute("viewBox", `${v.x.toFixed(2)} ${v.y.toFixed(2)} ${(W / v.k).toFixed(2)} ${(H / v.k).toFixed(2)}`); };
  function move(to: typeof v, now = calm) {
    cancelAnimationFrame(glide); if (now) return show(to);
    const a = v, t0 = performance.now(), mid = (n: typeof v) => [n.x + W / n.k / 2, n.y + H / n.k / 2], [ax, ay] = mid(a), [bx, by] = mid(to);
    const step = (t: number) => { const q = Math.min(1, Math.max(0, t - t0) / 480), e = 1 - Math.pow(1 - q, 3), k = a.k * Math.pow(to.k / a.k, e); show({ k, x: ax + (bx - ax) * e - W / k / 2, y: ay + (by - ay) * e - H / k / 2 }); if (q < 1) glide = requestAnimationFrame(step); };
    glide = requestAnimationFrame(step);
  }
  const whole = (now?: boolean) => move({ x: 0, y: 0, k: 1 }, now);
  /** closer or further, keeping the point px, py of the window where it is */
  function zoom(by: number, px = svg.clientWidth / 2, py = svg.clientHeight / 2, now = true) { const k = Math.max(0.6, Math.min(4, v.k * by)); move({ k, x: v.x + px / K / v.k - px / K / k, y: v.y + py / K / v.k - py / K / k }, now); }
  /** a name and all it is joined to, brought into the room beside the panel */
  function frame(n: N) {
    const set: Box[] = [n, ...n.near, ...opened], x0 = Math.min(...set.map((b) => b.tx - b.rx)), x1 = Math.max(...set.map((b) => b.tx + b.rx)), y0 = Math.min(...set.map((b) => b.ty - b.ry)), y1 = Math.max(...set.map((b) => b.ty + b.ry));
    const w = svg.clientWidth - PANEL - 24, h = svg.clientHeight - 62, k = Math.min(1.7, w / K / (x1 - x0), h / K / (y1 - y0));
    move({ k, x: (x0 + x1) / 2 - (12 + w / 2) / K / k, y: (y0 + y1) / 2 - (14 + h / 2) / K / k });
  }
  const fingers = new Map<number, [number, number]>(); let gap = 0, dragged = false;
  svg.addEventListener("pointerdown", (e) => { dragged = false; if (phone) return; fingers.set(e.pointerId, [e.clientX, e.clientY]); gap = 0; }, { signal });
  addEventListener("pointermove", (e) => {
    const p = fingers.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; if (!dragged && Math.hypot(dx, dy) < 5) return;
    dragged = true; svg.classList.add("drag"); fingers.set(e.pointerId, [e.clientX, e.clientY]); cancelAnimationFrame(glide);
    if (fingers.size === 1) show({ ...v, x: v.x - dx / K / v.k, y: v.y - dy / K / v.k });
    else { const [a, b] = [...fingers.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), o = svg.getBoundingClientRect(); if (gap) zoom(d / gap, (a[0] + b[0]) / 2 - o.left, (a[1] + b[1]) / 2 - o.top); gap = d; }
  }, { signal });
  for (const t of ["pointerup", "pointercancel"]) addEventListener(t, (e) => { fingers.delete((e as PointerEvent).pointerId); gap = 0; svg.classList.remove("drag"); }, { signal });
  // a wheel or a pinch comes closer, two fingers on a trackpad move around
  svg.addEventListener("wheel", (e) => {
    if (phone) return; e.preventDefault(); const o = svg.getBoundingClientRect();
    if (e.ctrlKey || !Number.isInteger(e.deltaY) || Math.abs(e.deltaY) > 60) zoom(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016)), e.clientX - o.left, e.clientY - o.top);
    else { cancelAnimationFrame(glide); show({ ...v, x: v.x + e.deltaX / K / v.k, y: v.y + e.deltaY / K / v.k }); }
  }, { passive: false, signal });

  /* ---------- pointing and pressing ---------- */
  let wait: ReturnType<typeof setTimeout> | undefined, px = -1, py = -1;
  const point = (n: N | null) => { clearTimeout(wait); if (n === over) return; over = n; go(); };
  const soon = (n: N | null) => { clearTimeout(wait); if (n !== over) wait = setTimeout(() => point(n), n ? 70 : 260); };
  const find = (t: EventTarget | null) => { const id = (t as Element | null)?.closest?.<SVGElement>(".n")?.dataset.id; return id ? by[id] : null; };
  svg.addEventListener("pointermove", (e) => {
    // a name that slid under a resting cursor was not pointed at
    if (e.pointerType !== "mouse" || dragged && fingers.size || (e.clientX === px && e.clientY === py)) return; px = e.clientX; py = e.clientY;
    if ((e.target as Element).closest(".pic")) clearTimeout(wait); else soon(find(e.target));
  }, { signal });
  svg.addEventListener("pointerleave", () => soon(null), { signal });
  svg.addEventListener("click", (e) => {
    const n = find(e.target), a = (e.target as Element).closest<SVGElement>("a[href]");
    if (a && (e.metaKey || e.ctrlKey || e.shiftKey)) return; // a new tab, as for any link
    e.preventDefault(); if (dragged) return;
    // a picture that has opened goes to its project; so does a second press on a name
    const url = a?.getAttribute("href"); if (url && (!n || n === held)) { if (/^https?:/.test(url)) open(url, "_blank", "noopener"); else on.open(url); return; }
    clearTimeout(wait); over = null; on.pick(n && n !== held ? n.id : null);
  }, { signal });
  svg.addEventListener("keydown", (e) => { const n = find(e.target); if (n && !links[n.id] && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); over = null; on.pick(n === held ? null : n.id); } }, { signal });
  svg.addEventListener("focusin", (e) => { if ((e.target as Element).matches(":focus-visible")) point(find(e.target)); }, { signal });
  svg.addEventListener("focusout", () => soon(null), { signal });
  let was = 0; const sized = new ResizeObserver(() => { const w = svg.clientWidth; if (w < 700 && w === was) return; was = w; shape(); over = null; go(true); if (held && !phone) frame(held); else whole(true); }); sized.observe(svg.parentElement!);

  was = svg.clientWidth; shape(); whole(true); go(true); svg.classList.add("ready");
  // the mould spreads out from the middle, once
  let grow = 0;
  if (gT && !calm) {
    const far = Math.hypot(plan!.W, plan!.H) / 2 + 20, clip = make("clipPath", { id: "grown" }, gE), ring = make("circle", { cx: plan!.at[HUB][0], cy: plan!.at[HUB][1], r: 0 }, clip), t0 = performance.now(); gT.setAttribute("clip-path", "url(#grown)");
    const step = (t: number) => { const q = Math.min(1, Math.max(0, t - t0) / 1800); ring.setAttribute("r", String(far * q * (2 - q))); if (q < 1) grow = requestAnimationFrame(step); else { gT.removeAttribute("clip-path"); clip.remove(); } };
    grow = requestAnimationFrame(step);
  }
  return {
    hold(id) { const had = held; held = id ? by[id] : null; over = null; go(); if (phone) return; if (held) frame(held); else if (had) whole(); },
    point: (id) => soon(id ? by[id] : null),
    closer: (n) => zoom(n, undefined, undefined, calm),
    whole: () => whole(),
    stop() { off.abort(); cancelAnimationFrame(glide); cancelAnimationFrame(grow); sized.disconnect(); clearTimeout(wait); cancelAnimationFrame(raf); [gE, gN, gP].forEach((g) => g.replaceChildren()); gE.removeAttribute("transform"); svg.classList.remove("ready", "busy"); svg.style.height = ""; },
  };
}
