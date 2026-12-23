/**
 * Draws and moves the map (practice-map.tsx).
 *
 * Names first find their own places: they push apart, joined ones pull
 * together, and the result is fitted to the window. From then on each one is
 * on a soft spring to its place, so the whole map can answer the visitor: it
 * leans with the cursor, joined names come closer to the one pointed at, one
 * that is pulled drags its neighbours along, and pressing one gathers
 * everything it is joined to around it.
 */
import type { MapNode } from "@/content/map";

export const LOOKS = ["labels", "words", "quiet", "network", "ovals"] as const;
export type Look = (typeof LOOKS)[number];
export interface MapHandle { hold(id: string | null, panel: HTMLElement | null): void; point(id: string | null): void; stop(): void }
interface N extends MapNode {
  /** free layout, then the place in this window, then where it is asked to be, then where it is */
  fx: number; fy: number; hx: number; hy: number; tx: number; ty: number; x: number; y: number; vx: number; vy: number;
  rx: number; ry: number; deg: number; near: Set<N>; lean: number; ph: number[]; el: SVGGElement;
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

export function mountMap(svg: SVGSVGElement, list: MapNode[], joins: [string, string][], look: Look, onPick: (id: string | null) => void): MapHandle {
  const gE = svg.querySelector("[data-lines]")!, gN = svg.querySelector("[data-names]")!, oval = look === "ovals", box = look === "labels" || look === "network";
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, off = new AbortController(), signal = off.signal;
  const ctx = document.createElement("canvas").getContext("2d")!;
  const make = (tag: string, attrs: Record<string, string | number>, to: Element) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, String(attrs[k])); to.append(e); return e; };

  /* ---------- names and joins ---------- */
  const nodes: N[] = list.map((m) => {
    const r = seeded(hash(m.id)), work = m.type === "w";
    ctx.font = `${work ? "bold 15px" : m.type === "r" || m.type === "v" ? "italic 14.5px" : "14.5px"} ${FONT}`;
    const w = ctx.measureText(m.label).width / 2, el = make("g", { class: "n " + m.type, "data-id": m.id, tabindex: 0, role: "button", "aria-label": m.label }, gN) as SVGGElement;
    const rx = oval ? w * 1.06 + 11 : w + (box ? 8 : 5), ry = oval ? 13 : 11;
    if (oval) { make("ellipse", { class: "hit", rx, ry }, el); make("path", { class: "o", d: pen(rx, ry, r) }, el); if (m.type === "r") make("path", { class: "o", d: pen(rx - 3.5, ry - 3, r) }, el); }
    else make("rect", { class: "hit", x: -rx, y: -ry, width: rx * 2, height: ry * 2 }, el);
    make("text", { y: 0.5 }, el).textContent = m.label;
    return { ...m, fx: 0, fy: 0, hx: 0, hy: 0, tx: 0, ty: 0, x: 0, y: 0, vx: 0, vy: 0, rx, ry, deg: 0, near: new Set<N>(), lean: work ? 5 : 11, ph: [r() * 6.283, r() * 6.283, 0.2 + r() * 0.2, 0.2 + r() * 0.2], el };
  });
  const by = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const edges: E[] = joins.map(([a, b]) => {
    const s = by[a], t = by[b], many = b === "touchdesigner"; s.near.add(t); t.near.add(s); if (!many) { s.deg++; t.deg++; }
    return { s, t, many, el: make("path", { class: many ? "e many" : "e" }, gE) as SVGPathElement, bend: (0.08 + (hash(b + a) % 100) / 1100) * (hash(a + b) & 1 ? 1 : -1) };
  });

  /* ---------- keeping names off each other ---------- */
  type XY = "f" | "h" | "t" | "";
  /** `firm` names stay; what they meet moves instead. Returns how many still touch. */
  function part(k: XY, padX: number, padY: number, firm?: (n: N) => boolean) {
    const X = (k + "x") as "x", Y = (k + "y") as "y"; let hits = 0;
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j], dx = b[X] - a[X], dy = b[Y] - a[Y], ox = a.rx + b.rx + padX - Math.abs(dx), oy = a.ry + b.ry + padY - Math.abs(dy); if (ox <= 0 || oy <= 0) continue;
      const fa = firm?.(a), fb = firm?.(b); if (fa && fb && k === "") continue;
      if (Math.min(ox, oy) > 0.6) hits++;
      const wa = fa && !fb ? 0 : fb && !fa ? 1 : 0.5;
      if (oy <= ox) { const p = (dy < 0 ? -1 : 1) * oy; a[Y] -= p * wa; b[Y] += p * (1 - wa); } else { const p = (dx < 0 ? -1 : 1) * ox; a[X] -= p * wa; b[X] += p * (1 - wa); }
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
      part("f", 14, 10);
    }
    nodes.forEach((n) => { n.vx = n.vy = 0; });
  })();

  /* ---------- fitting the window: drawn a little smaller only if it must be. On a phone it is turned
     upright and made as tall as readable type needs, and scrolls with the page ---------- */
  let W = 0, H = 0, K = 1;
  function shape() {
    const w = svg.clientWidth, phone = w < 700, h = phone ? innerHeight - 72 : svg.clientHeight; if (w < 50 || h < 50) return;
    const tall = phone || h > w * 1.1, u = (n: N) => (tall ? n.fy : n.fx), v = (n: N) => (tall ? n.fx : n.fy), span = (f: (n: N) => number) => { const all = nodes.map(f), a = Math.min(...all), b = Math.max(...all); return (n: N) => { const t = ((f(n) - a) / (b - a)) * 2 - 1; return Math.sign(t) * Math.pow(Math.abs(t), 0.8); }; }, across = span(u), along = span(v);
    for (let go = 0; go < 24; go++) {
      K = phone ? 0.9 : Math.pow(0.96, go); W = w / K; H = (phone ? h * (1 + go * 0.06) : h) / K; const e = EDGE / 2 + 4, f = FOOT / K;
      nodes.forEach((n) => { n.hx = W / 2 + across(n) * (W / 2 - e - n.rx); n.hy = e + n.ry + ((along(n) + 1) / 2) * (H - f - e - n.ry * 2); });
      let i = 0, hits = 1; while (hits && i++ < 320) { hits = part("h", tall ? 9 : 16, tall ? 5 : 9); nodes.forEach((n) => { n.hx = clamp(n.hx, e + n.rx, W - e - n.rx); n.hy = clamp(n.hy, e + n.ry, H - f - n.ry); }); }
      if (!hits) break;
    }
    svg.style.height = phone ? `${H * K}px` : "";
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  }

  /* ---------- where each name is asked to be ---------- */
  let over: N | null = null, held: N | null = null, pulled: N | null = null, panel: HTMLElement | null = null;
  function aim() {
    nodes.forEach((n) => { n.tx = n.hx; n.ty = n.hy; });
    if (held) {
      // the part of the window the panel leaves free
      const s = svg.getBoundingClientRect(), p = panel?.getBoundingClientRect(), low = !!p && p.width > s.width * 0.6;
      const x1 = p && !low ? (p.left - s.left) / K - 14 : W - 10, y0 = Math.max(0, -s.top / K), y1 = p && low ? (p.top - s.top) / K - 12 : Math.min(H, (innerHeight - s.top) / K) - 14, cx = x1 / 2, cy = (y0 + y1) / 2, ring = [...held.near], set = new Set([held, ...ring]);
      const a = (n: N) => Math.atan2((n.hy - held!.hy) * 1.6, n.hx - held!.hx), n = ring.length, turn = n ? a(ring.sort((p1, p2) => a(p1) - a(p2))[0]) : 0;
      const wide = Math.min(x1 / 2 - 90, 130 + n * 14), high = Math.min((y1 - y0) / 2 - 24, 56 + n * 14);
      held.tx = cx; held.ty = cy; ring.forEach((m, i) => { const t = turn + (i / n) * 6.283; m.tx = cx + Math.cos(t) * wide; m.ty = cy + Math.sin(t) * high; });
      const inside = () => set.forEach((m) => { m.tx = clamp(m.tx, m.rx + 8, x1 - m.rx); m.ty = clamp(m.ty, y0 + m.ry + 8, y1 - m.ry); });
      const rest = nodes.filter((m) => !set.has(m)), was = rest.map((m) => [m.rx, m.ry]); rest.forEach((m) => { m.rx = m.ry = -1e4; });
      for (let i = 0; i < 300; i++) { inside(); if (!part("t", 12, 8, (m) => m === held)) break; } inside();
      rest.forEach((m, i) => { [m.rx, m.ry] = was[i]; });
      for (let i = 0; i < 240; i++) if (!part("t", 8, 4, (m) => set.has(m))) break;
    } else if (over) {
      const o = over, set = new Set([o, ...o.near]);
      o.near.forEach((m) => { const dx = o.hx - m.hx, dy = o.hy - m.hy, l = Math.hypot(dx, dy) || 1, by = Math.min(70, l * 0.3); m.tx += (dx / l) * by; m.ty += (dy / l) * by; });
      for (let i = 0; i < 60; i++) if (!part("t", 10, 6, (m) => (i < 30 ? m === o : set.has(m)))) break;
    }
  }

  function paint() {
    const c = over ?? held, set = c && new Set<N>([c, ...c.near]); svg.classList.toggle("busy", !!c);
    nodes.forEach((n) => { n.el.classList.toggle("on", !!set?.has(n)); n.el.classList.toggle("sel", n === held); n.el.setAttribute("aria-pressed", String(n === held)); });
    edges.forEach((e) => e.el.classList.toggle("on", !!c && (e.s === c || e.t === c)));
  }

  /* ---------- drawing ---------- */
  const rim = (n: N, ux: number, uy: number) => (oval ? 1 / Math.hypot(ux / n.rx, uy / n.ry) : Math.min(n.rx / Math.max(1e-6, Math.abs(ux)), n.ry / Math.max(1e-6, Math.abs(uy)))) + (box ? 0 : 2);
  function draw() {
    for (const n of nodes) n.el.setAttribute("transform", `translate(${n.x.toFixed(2)},${n.y.toFixed(2)})`);
    for (const { s, t, el, bend } of edges) {
      const dx = t.x - s.x, dy = t.y - s.y, l = Math.hypot(dx, dy) || 1; let d = "";
      if (look === "network") { // out of one side and into the other, like cables between operators
        const g = dx < 0 ? -1 : 1, x1 = s.x + g * s.rx, x2 = t.x - g * t.rx, gap = (x2 - x1) * g, c = g * Math.max(24, Math.abs(gap) / 2);
        d = gap > -20 ? `M${x1.toFixed(1)},${s.y.toFixed(1)}C${(x1 + c).toFixed(1)},${s.y.toFixed(1)} ${(x2 - c).toFixed(1)},${t.y.toFixed(1)} ${x2.toFixed(1)},${t.y.toFixed(1)}` : `M${s.x.toFixed(1)},${(s.y + Math.sign(dy) * s.ry).toFixed(1)}L${t.x.toFixed(1)},${(t.y - Math.sign(dy) * t.ry).toFixed(1)}`;
      } else {
        // straight where the two are so close that a bend would vanish behind them
        const b = look === "labels" || l < s.rx + t.rx + 30 ? 0 : bend, mx = (s.x + t.x) / 2 - dy * b, my = (s.y + t.y) / 2 + dx * b, p = Math.hypot(mx - s.x, my - s.y) || 1, q = Math.hypot(mx - t.x, my - t.y) || 1;
        const ux = (mx - s.x) / p, uy = (my - s.y) / p, vx = (mx - t.x) / q, vy = (my - t.y) / q, r1 = rim(s, ux, uy), r2 = rim(t, vx, vy);
        if (r1 + r2 < l) d = `M${(s.x + ux * r1).toFixed(1)},${(s.y + uy * r1).toFixed(1)}Q${mx.toFixed(1)},${my.toFixed(1)} ${(t.x + vx * r2).toFixed(1)},${(t.y + vy * r2).toFixed(1)}`;
      }
      el.setAttribute("d", d);
    }
  }

  /* ---------- moving ---------- */
  let T = 0, mx = 0, my = 0, lx = 0, ly = 0, raf = 0, last = performance.now();
  function step(dt: number) {
    T += dt; lx += (mx - lx) * Math.min(1, dt * 4); ly += (my - ly) * Math.min(1, dt * 4);
    const pull = 26, slow = Math.exp(-10 * dt);
    for (const n of nodes) {
      if (n === pulled) continue;
      const still = held && (n === held || held.near.has(n)) ? 0.3 : n === over ? 0 : 1;
      let gx = n.tx + (lx * n.lean + 2 * Math.sin(T * n.ph[2] + n.ph[0])) * still, gy = n.ty + (ly * n.lean + 1.6 * Math.sin(T * n.ph[3] + n.ph[1])) * still;
      if (pulled?.near.has(n)) { gx += (pulled.x - pulled.tx) * 0.45; gy += (pulled.y - pulled.ty) * 0.45; }
      n.vx = (n.vx + (gx - n.x) * pull * dt) * slow; n.vy = (n.vy + (gy - n.y) * pull * dt) * slow; n.x += n.vx * dt * 3; n.y += n.vy * dt * 3;
    }
    if (pulled) part("", 6, 3, (n) => n === pulled);
  }
  const loop = (t: number) => { const dt = Math.min(0.033, (t - last) / 1000); last = t; step(dt); draw(); raf = requestAnimationFrame(loop); };
  const settle = () => { aim(); if (calm) { nodes.forEach((n) => { n.x = n.tx; n.y = n.ty; }); draw(); } };

  /* ---------- pointing, pressing and pulling ---------- */
  let wait: ReturnType<typeof setTimeout> | undefined;
  const point = (n: N | null) => { if (n === over) return; over = n; paint(); if (!held) settle(); };
  const soon = (n: N | null) => { clearTimeout(wait); if (n !== over) wait = setTimeout(() => point(n), n ? 40 : 140); };
  const find = (t: EventTarget | null) => { const id = (t as Element | null)?.closest?.<SVGGElement>(".n")?.dataset.id; return id ? by[id] : null; };
  const at = (e: PointerEvent) => { const o = svg.getBoundingClientRect(); return [(e.clientX - o.left) / K, (e.clientY - o.top) / K]; };
  let down: { n: N | null; x: number; y: number; ox: number; oy: number; id: number } | null = null;
  svg.addEventListener("pointerdown", (e) => { if (e.button > 0 || down) return; const n = find(e.target), [x, y] = at(e); down = { n, x, y, ox: n ? n.x - x : 0, oy: n ? n.y - y : 0, id: e.pointerId }; try { svg.setPointerCapture(e.pointerId); } catch {} }, { signal });
  svg.addEventListener("pointermove", (e) => {
    const [x, y] = at(e);
    if (e.pointerType === "mouse" || down) { mx = (x / W) * 2 - 1; my = (y / H) * 2 - 1; }
    if (!down) { if (e.pointerType === "mouse") soon(find(e.target)); return; }
    if (e.pointerId !== down.id || !down.n) return;
    if (!pulled && Math.hypot(x - down.x, y - down.y) > 6) { pulled = down.n; clearTimeout(wait); over = pulled; paint(); }
    if (pulled) { pulled.x = clamp(x + down.ox, pulled.rx, W - pulled.rx); pulled.y = clamp(y + down.oy, pulled.ry, H - pulled.ry); pulled.vx = pulled.vy = 0; if (calm) draw(); }
  }, { signal });
  const up = (e: PointerEvent) => {
    if (!down || e.pointerId !== down.id) return; const { n } = down, was = pulled; down = pulled = null;
    if (was) { over = null; paint(); settle(); } else if (e.type === "pointerup") { clearTimeout(wait); over = null; onPick(n && n !== held ? n.id : null); }
    if (e.pointerType !== "mouse") mx = my = 0;
  };
  svg.addEventListener("pointerup", up, { signal }); svg.addEventListener("pointercancel", up, { signal });
  svg.addEventListener("pointerleave", () => { mx = my = 0; if (!down) soon(null); }, { signal });
  svg.addEventListener("keydown", (e) => { const n = find(e.target); if (n && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); over = null; onPick(n === held ? null : n.id); } }, { signal });
  svg.addEventListener("focusin", (e) => { if ((e.target as Element).matches(":focus-visible")) point(find(e.target)); }, { signal });
  svg.addEventListener("focusout", () => point(null), { signal });
  // names glide to their new places as the window changes
  let was = 0; const sized = new ResizeObserver(() => { const w = svg.clientWidth; if (w < 700 && w === was) return; was = w; shape(); settle(); }); sized.observe(svg.parentElement!);

  shape(); aim(); nodes.forEach((n) => { n.x = calm ? n.tx : W / 2 + (n.tx - W / 2) * 0.6; n.y = calm ? n.ty : H / 2 + (n.ty - H / 2) * 0.6; }); draw(); svg.classList.add("ready");
  if (!calm) raf = requestAnimationFrame(loop);

  return {
    hold(id, p) { held = id ? by[id] : null; panel = p; over = null; paint(); settle(); },
    point: (id) => point(id ? by[id] : null),
    stop() { off.abort(); sized.disconnect(); clearTimeout(wait); cancelAnimationFrame(raf); gE.replaceChildren(); gN.replaceChildren(); svg.classList.remove("ready", "busy"); svg.style.height = ""; },
  };
}
