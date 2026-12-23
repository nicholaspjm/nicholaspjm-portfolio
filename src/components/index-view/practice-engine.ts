/**
 * Draws the map (practice-map.tsx).
 *
 * Names find their own places once: they push apart, joined ones pull
 * together, and the result is fitted to the window. After that a name only
 * moves to make room. Pointing at one lights what it is joined to, where it
 * already is, and opens pictures beside those names; everything else steps
 * aside for the pictures and steps back afterwards.
 */
import type { MapNode } from "@/content/map";

export const LOOKS = ["blocks", "words", "circles"] as const;
export type Look = (typeof LOOKS)[number];
export interface MapLink { url: string; still: string | null; note: string }
export interface MapHandle { hold(id: string | null): void; point(id: string | null): void; stop(): void }
interface Box { tx: number; ty: number; rx: number; ry: number }
interface N extends MapNode, Box {
  /** free layout, then the place in this window; tx, ty is where it is asked to be, x, y where it is */
  fx: number; fy: number; hx: number; hy: number; x: number; y: number; vx: number; vy: number;
  deg: number; near: Set<N>; el: SVGElement;
}
interface E { s: N; t: N; el: SVGPathElement; bend: number; many: boolean }

const NS = "http://www.w3.org/2000/svg";
const FONT = '"Times New Roman", Times, serif';
const EDGE = 16, FOOT = 40;

/* the same picture every time: randomness comes from each name itself */
const seeded = (a: number) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const clamp = (v: number, a: number, b: number) => (a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v)));

/** One pen stroke that goes round a little more than once and misses its start. */
function pen(rx: number, ry: number, r: () => number) {
  const n = 40, start = r() * 6.283, total = 6.6 + r() * 0.42, a1 = r() * 6.283, a2 = r() * 6.283, amp = 0.7 + r() * 0.8, spiral = (r() < 0.5 ? -1 : 1) * (1.3 + r() * 1.4);
  return "M" + Array.from({ length: n + 1 }, (_, i) => { const t = i / n, th = start + t * total, off = amp * (Math.sin(th * 2 + a1) * 0.6 + Math.sin(th * 3 + a2) * 0.4) + t * spiral; return `${(Math.cos(th) * (rx + off)).toFixed(1)},${(Math.sin(th) * (ry + off * 0.6)).toFixed(1)}`; }).join("L");
}

export function mountMap(svg: SVGSVGElement, list: MapNode[], joins: [string, string][], look: Look, links: Record<string, MapLink>, onPick: (id: string | null) => void, onOpen: (url: string) => void): MapHandle {
  const gE = svg.querySelector("[data-lines]")!, gN = svg.querySelector("[data-names]")!, gP = svg.querySelector("[data-pics]")!, oval = look === "circles", box = look === "blocks";
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, off = new AbortController(), signal = off.signal;
  const ctx = document.createElement("canvas").getContext("2d")!;
  const make = (tag: string, attrs: Record<string, string | number>, to: Element) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, String(attrs[k])); to.append(e); return e; };

  /* ---------- names and joins ---------- */
  const nodes: N[] = list.map((m) => {
    const r = seeded(hash(m.id)), work = m.type === "w";
    ctx.font = `${work ? "bold 15px" : m.type === "r" || m.type === "v" ? "italic 14.5px" : "14.5px"} ${FONT}`;
    const w = ctx.measureText(m.label).width / 2, url = links[m.id]?.url, el = make(url ? "a" : "g", { class: "n " + m.type, "data-id": m.id, "aria-label": m.label, ...(url ? { href: url, ...(/^https?:/.test(url) ? { target: "_blank", rel: "noopener noreferrer" } : {}) } : { tabindex: 0, role: "button" }) }, gN) as SVGElement;
    const rx = oval ? w * 1.06 + 11 : w + (box ? 8 : 5), ry = oval ? 13 : 11;
    if (oval) { make("ellipse", { class: "hit", rx, ry }, el); make("path", { class: "o", d: pen(rx, ry, r) }, el); if (m.type === "r") make("path", { class: "o", d: pen(rx - 3.5, ry - 3, r) }, el); }
    else make("rect", { class: "hit", x: -rx, y: -ry, width: rx * 2, height: ry * 2 }, el);
    make("text", { y: 0.5 }, el).textContent = m.label;
    return { ...m, fx: 0, fy: 0, hx: 0, hy: 0, tx: 0, ty: 0, x: 0, y: 0, vx: 0, vy: 0, rx, ry, deg: 0, near: new Set<N>(), el };
  });
  const by = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const edges: E[] = joins.map(([a, b]) => {
    const s = by[a], t = by[b], many = b === "touchdesigner"; s.near.add(t); t.near.add(s); if (!many) { s.deg++; t.deg++; }
    return { s, t, many, el: make("path", { class: many ? "e many" : "e" }, gE) as SVGPathElement, bend: (0.08 + (hash(b + a) % 100) / 1100) * (hash(a + b) & 1 ? 1 : -1) };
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
  (function arrange() {
    const r = seeded(11); nodes.forEach((n, i) => { const a = i * 2.4, d = 26 * Math.sqrt(i + 1); n.fx = Math.cos(a) * d * 1.4 + r(); n.fy = Math.sin(a) * d + r(); });
    for (let al = 1; al > 0.003; al *= 0.985) {
      for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j], dx = b.fx - a.fx, dy = (b.fy - a.fy) * 1.3, s = (al * 420) / Math.max(30, dx * dx + dy * dy); a.vx -= dx * s; a.vy -= dy * s; b.vx += dx * s; b.vy += dy * s;
      }
      edges.forEach(({ s, t, many }) => { const dx = t.fx - s.fx, dy = t.fy - s.fy, l = Math.hypot(dx, dy) || 1, k = ((l - 70) / l) * al * (many ? 0.02 : 0.5 / Math.sqrt(Math.min(s.deg, t.deg) || 1)) * 0.5; s.vx += dx * k; s.vy += dy * k; t.vx -= dx * k; t.vy -= dy * k; });
      nodes.forEach((n) => { const c = al * (n.id === "touchdesigner" ? 0.12 : n.deg < 2 ? 0.035 : 0.025); n.vx = (n.vx - n.fx * c * 0.7) * 0.6; n.vy = (n.vy - n.fy * c * 1.3) * 0.6; n.fx += n.vx; n.fy += n.vy; });
      part(nodes, "fx", "fy", 14, 10);
    }
    nodes.forEach((n) => { n.vx = n.vy = 0; });
  })();

  /* ---------- fitting the window: drawn a little smaller only if it must be. On a phone it is turned
     upright and made as tall as readable type needs, and scrolls with the page ---------- */
  let W = 0, H = 0, K = 1, phone = false;
  function shape() {
    const w = svg.clientWidth; phone = w < 700; const h = phone ? innerHeight - 72 : svg.clientHeight; if (w < 50 || h < 50) return;
    const tall = phone || h > w * 1.1, u = (n: N) => (tall ? n.fy : n.fx), v = (n: N) => (tall ? n.fx : n.fy), span = (f: (n: N) => number) => { const all = nodes.map(f), a = Math.min(...all), b = Math.max(...all); return (n: N) => { const t = ((f(n) - a) / (b - a)) * 2 - 1; return Math.sign(t) * Math.pow(Math.abs(t), 0.8); }; }, across = span(u), along = span(v);
    for (let go = 0; go < 24; go++) {
      K = phone ? 0.9 : Math.pow(0.96, tall ? go : Math.max(0, go - 3)); W = w / K; H = (phone ? h * (1 + go * 0.06) : h) / K; const e = EDGE / 2 + 4, f = FOOT / K;
      nodes.forEach((n) => { n.hx = W / 2 + across(n) * (W / 2 - e - n.rx); n.hy = e + n.ry + ((along(n) + 1) / 2) * (H - f - e - n.ry * 2); });
      const airy = tall ? 0 : Math.max(0, 3 - go), px = tall ? 9 : 16 + airy * 9, py = tall ? 5 : 9 + airy * 6; // as much room between names as the window has
      let i = 0, hits = 1; while (hits && i++ < 320) { hits = part(nodes, "hx", "hy", px, py); nodes.forEach((n) => { n.hx = clamp(n.hx, e + n.rx, W - e - n.rx); n.hy = clamp(n.hy, e + n.ry, H - f - n.ry); }); }
      if (!hits) break;
    }
    svg.style.height = phone ? `${H * K}px` : "";
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  }

  /* ---------- the pictures a name opens, and what steps aside for them ---------- */
  let over: N | null = null, held: N | null = null;
  const clash = (a: Box, b: Box, pad: number) => Math.max(0, a.rx + b.rx + pad - Math.abs(a.tx - b.tx)) * Math.max(0, a.ry + b.ry + pad - Math.abs(a.ty - b.ty));
  function scene() {
    nodes.forEach((n) => { n.tx = n.hx; n.ty = n.hy; n.el.classList.remove("away"); }); gP.replaceChildren();
    const c = over ?? held; if (!c || phone) return;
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
    const pics = set.map(([, b]) => b);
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
  }

  /* ---------- drawing ---------- */
  const rim = (n: N, ux: number, uy: number) => (oval ? 1 / Math.hypot(ux / n.rx, uy / n.ry) : Math.min(n.rx / Math.max(1e-6, Math.abs(ux)), n.ry / Math.max(1e-6, Math.abs(uy)))) + (box ? 0 : 2);
  /** one above the other: out of the bottom and into the top */
  const down = (s: N, t: N, g: number) => { const y1 = s.y + g * s.ry, y2 = t.y - g * t.ry, c = g * Math.max(10, Math.abs(y2 - y1) * 0.55); return `M${s.x.toFixed(1)},${y1.toFixed(1)}C${s.x.toFixed(1)},${(y1 + c).toFixed(1)} ${t.x.toFixed(1)},${(y2 - c).toFixed(1)} ${t.x.toFixed(1)},${y2.toFixed(1)}`; };
  function draw() {
    for (const n of nodes) n.el.setAttribute("transform", `translate(${n.x.toFixed(2)},${n.y.toFixed(2)})`);
    for (const { s, t, el, bend } of edges) {
      const dx = t.x - s.x, dy = t.y - s.y, l = Math.hypot(dx, dy) || 1; let d = "";
      if (box) { // out of one side and into the other, like cables between operators
        const g = dx < 0 ? -1 : 1, x1 = s.x + g * s.rx, x2 = t.x - g * t.rx, gap = (x2 - x1) * g, c = g * Math.max(24, Math.abs(gap) / 2);
        d = gap > 24 ? `M${x1.toFixed(1)},${s.y.toFixed(1)}C${(x1 + c).toFixed(1)},${s.y.toFixed(1)} ${(x2 - c).toFixed(1)},${t.y.toFixed(1)} ${x2.toFixed(1)},${t.y.toFixed(1)}` : down(s, t, dy < 0 ? -1 : 1);
      } else {
        // straight where the two are so close that a bend would vanish behind them
        const b = l < s.rx + t.rx + 30 ? 0 : bend, mx = (s.x + t.x) / 2 - dy * b, my = (s.y + t.y) / 2 + dx * b, p = Math.hypot(mx - s.x, my - s.y) || 1, q = Math.hypot(mx - t.x, my - t.y) || 1;
        const ux = (mx - s.x) / p, uy = (my - s.y) / p, vx = (mx - t.x) / q, vy = (my - t.y) / q, r1 = rim(s, ux, uy), r2 = rim(t, vx, vy);
        if (r1 + r2 < l) d = `M${(s.x + ux * r1).toFixed(1)},${(s.y + uy * r1).toFixed(1)}Q${mx.toFixed(1)},${my.toFixed(1)} ${(t.x + vx * r2).toFixed(1)},${(t.y + vy * r2).toFixed(1)}`;
      }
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

  /* ---------- pointing and pressing ---------- */
  let wait: ReturnType<typeof setTimeout> | undefined, px = -1, py = -1;
  const point = (n: N | null) => { clearTimeout(wait); if (n === over) return; over = n; go(); };
  const soon = (n: N | null) => { clearTimeout(wait); if (n !== over) wait = setTimeout(() => point(n), n ? 70 : 260); };
  const find = (t: EventTarget | null) => { const id = (t as Element | null)?.closest?.<SVGElement>(".n")?.dataset.id; return id ? by[id] : null; };
  svg.addEventListener("pointermove", (e) => {
    // a name that slid under a resting cursor was not pointed at
    if (e.pointerType !== "mouse" || (e.clientX === px && e.clientY === py)) return; px = e.clientX; py = e.clientY;
    if ((e.target as Element).closest(".pic")) clearTimeout(wait); else soon(find(e.target));
  }, { signal });
  svg.addEventListener("pointerleave", () => soon(null), { signal });
  svg.addEventListener("click", (e) => {
    const m = e as PointerEvent, n = find(e.target), a = (e.target as Element).closest<SVGElement>("a[href]");
    if (a) {
      // by touch the first press shows it and the second opens it
      if (n && (phone || (m.pointerType === "touch" && held !== n))) { e.preventDefault(); over = null; onPick(n === held ? null : n.id); return; }
      const url = a.getAttribute("href")!; if (!/^https?:/.test(url) && !m.metaKey && !m.ctrlKey && !m.shiftKey) { e.preventDefault(); onOpen(url); }
    } else { clearTimeout(wait); over = null; onPick(n && n !== held ? n.id : null); }
  }, { signal });
  svg.addEventListener("keydown", (e) => { const n = find(e.target); if (n && !links[n.id] && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); over = null; onPick(n === held ? null : n.id); } }, { signal });
  svg.addEventListener("focusin", (e) => { if ((e.target as Element).matches(":focus-visible")) point(find(e.target)); }, { signal });
  svg.addEventListener("focusout", () => soon(null), { signal });
  let was = 0; const sized = new ResizeObserver(() => { const w = svg.clientWidth; if (w < 700 && w === was) return; was = w; shape(); over = null; go(true); }); sized.observe(svg.parentElement!);

  was = svg.clientWidth; shape(); go(true); svg.classList.add("ready");
  return {
    hold(id) { held = id ? by[id] : null; over = null; go(); },
    point: (id) => soon(id ? by[id] : null),
    stop() { off.abort(); sized.disconnect(); clearTimeout(wait); cancelAnimationFrame(raf); [gE, gN, gP].forEach((g) => g.replaceChildren()); svg.classList.remove("ready", "busy"); svg.style.height = ""; },
  };
}
