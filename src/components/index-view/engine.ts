/**
 * The front page figure and its phone view. (The map is practice-map.tsx.)
 *
 * React renders every word, work and picture (so they are in the HTML for
 * search engines and for anyone without scripts); this attaches to that markup
 * and does the parts CSS cannot: the lines and the stack of squeezed pictures.
 * `mount` returns a function that undoes it all.
 */

export interface FigureWork { id: string; still: string | null; clip: string | null }
export interface FigureData {
  works: FigureWork[];
  /** word id -> ids of the works filed under it */
  has: Record<string, string[]>;
  kinds: string[];
  techniques: string[];
  places: string[];
  /** tool's id in the right column -> the picture it opens */
  tools: Record<string, string>;
  /** the works listed on the front page; those in the stack, and the first of
   *  every group after the first, where it leaves a gap; then the same for a
   *  phone. A tool's card is in the stack too, closed until it is asked for. */
  front: string[];
  stack: string[];
  stackBreaks: string[];
  phone: string[];
  phoneBreaks: string[];
}

type Box = HTMLAnchorElement & { pic?: HTMLImageElement; full?: number };
interface Stack { el: HTMLElement; box: Record<string, Box>; mid: Record<string, number>; h: number; after: (() => void) | null; order(list: string[], breaks: string[]): void; size(w: number, h: number): void; aim(id: string | null, set: string[], kin: string[], now?: boolean, share?: number): void; draw(): void; stop(): void }
/** The word being held survives moving between the front page and the map. */
export const kept: { word: string | null } = { word: null };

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
  const { has, kinds, techniques, places, tools, front } = data;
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

  /** What a word opens: the listed works filed under it, or, when it has none
   *  or is a single credit, whatever it does have. */
  const opens = (word: string) => { const here = has[word].filter((w) => front.includes(w)); return small.matches || places.includes(word) || !here.length ? has[word] : here; };

  let over: string | null = "xx", held: string | null = null, awake = false;

  /* ---------- the stack: pictures squeezed to lines, one or a few open ---------- */
  function makeStack(el: HTMLElement, gap = 6): Stack {
    const box = byId("[data-stack] [data-id]") as Record<string, Box>, cur: Record<string, number> = {}, want: Record<string, number> = {}, mid: Record<string, number> = {}, gone = new Set<string>(), items = Object.keys(box);
    let cuts = new Set<string>(), shown: string[] = [];
    let raf = 0, last = 0, at = -1, width = 0;
    const room = () => st.h - cuts.size * gap;
    const fit = (id: string) => { const b = box[id], i = b.pic; if (i?.naturalWidth && width) { b.full = (width * i.naturalHeight) / i.naturalWidth; i.style.height = b.full + "px"; } };
    const st: Stack = {
      el, box, mid, h: 0, after: null,
      // the listed ones in their order, then the ones that wait
      order(list, breaks) { shown = list; cuts = new Set(breaks); items.sort((a, b) => (shown.indexOf(a) + 1 || 999) - (shown.indexOf(b) + 1 || 999)); },
      size(w, h) { width = w; st.h = h; el.style.width = w + "px"; el.style.height = h + "px"; items.forEach(fit); },
      aim(id, set, kin, now, share = 0.64) {
        const here = items.filter((w) => !gone.has(w)), T = room();
        set = set.filter((w) => here.includes(w)); kin = kin.filter((w) => here.includes(w) && !set.includes(w));
        const rest = here.filter((w) => shown.includes(w) && !set.includes(w) && !kin.includes(w)), full = Math.min(width * 0.667, T * share), n = set.length;
        items.forEach((w) => (want[w] = 0)); at = n === 1 ? items.indexOf(set[0]) : -1;
        if (!n) rest.forEach((w) => (want[w] = T / rest.length));
        else if (n > 1 && kin.length) { // a word: its listed works large, its other works beside them smaller
          const thin = Math.min(4, (T * 0.16) / (rest.length || 1)), one = (T - rest.length * thin) / (n * 2.4 + kin.length);
          set.forEach((w) => (want[w] = one * 2.4)); kin.forEach((w) => (want[w] = one)); rest.forEach((w) => (want[w] = thin));
        } else {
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
      items.forEach((w, i) => { const k = at < 0 ? 9 : 13 / (1 + Math.abs(i - at) * 0.07), d = want[w] - cur[w]; if (Math.abs(d) > 0.15) { cur[w] += d * (1 - Math.exp(-dt * k)); moving = true; } else cur[w] = want[w]; });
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
      if (!node[w] && over === w && box[w].contains(e.target as Node)) return; // not listed here, so its picture is its link
      e.preventDefault();
      if (e.pointerType === "touch" && !small.matches && over !== w) { awake = true; over = w; aim(); } else node[w]?.click(); // the word's own link, so moving between pages stays instant
    });
    return st;
  }

  /* ---------- the figure ---------- */
  const fig = q("[data-fig]"), svg = q("[data-fig] > svg"), cap = q("[data-cap]"), top = q("[data-top]"), node = byId("[data-fig] .col [data-id]");
  const main = makeStack(q("[data-stack]"));
  const columns = [".col-kinds", ".col-works", ".col-places"].map((c) => all(`[data-fig] ${c} .g`).map((g) => ({ head: g.querySelector<HTMLElement>(".h"), list: [...g.querySelectorAll<HTMLElement>(".k, .p, .t")] })));
  const wires: { a: string; b: string; kind: 0 | 1 | 2; p: SVGPathElement }[] = [];
  ids.forEach((w) => {
    of[w].forEach((o) => { if (places.includes(o)) wires.push({ a: o, b: w, kind: 2, p: line(svg) }); else if (front.includes(w)) wires.push({ a: o, b: w, kind: 0, p: line(svg) }); });
    if (front.includes(w) && work[w].still) wires.push({ a: w, b: w, kind: 1, p: line(svg) });
  });
  for (const t in tools) wires.push({ a: t, b: tools[t], kind: 2, p: line(svg) });
  let geo = { ph: false, W: 0, xL: 0, xP: 0, xE: 0, xA: 0, xB: 0, xN: 0 };
  const at: Record<string, [number, number]> = {};

  function build() {
    const ph = small.matches;
    if (ph && main.el.parentNode !== top) top.prepend(main.el, cap); else if (!ph && main.el.parentNode !== fig) { fig.append(main.el); fig.after(cap); }
    const W = fig.parentElement!.clientWidth; if (W < 50) return;
    fig.classList.add("ready");
    const most = (list: string[]) => Math.ceil(Math.max(...list.map((i) => node[i].offsetWidth))), wide = innerWidth >= 1180, side = wide ? most(places) + 4 : 0;
    const xL = ph ? Math.round(W * 0.37) : Math.max(most([...kinds, ...techniques]), ...columns[0].map((g) => g.head?.offsetWidth ?? 0)) + 2;
    const xP = xL + (ph ? W * 0.08 : wide ? Math.max(72, W * 0.06) : 52), xE = xP + most(front) + 10, xA = xE + (wide ? Math.max(60, W * 0.045) : 44), xN = side ? W - side : W, xB = side ? xN - Math.max(72, W * 0.06) : W;
    // what is left once the caption and the top of the pictures below have their share of the window
    const H = ph ? 750 : Math.max(508, Math.min(innerHeight - 252, 880));
    geo = { ph, W, xL, xP, xE, xA, xB, xN }; fig.style.height = H + "px";
    main.order(ph ? data.phone : data.stack, ph ? data.phoneBreaks : data.stackBreaks);
    const css = document.documentElement.style; css.setProperty("--p", xP + "px"); css.setProperty("--x", xA + "px");
    if (ph) { main.el.style.left = "0"; main.size(W, Math.round(Math.min(W * 0.6 + 54, innerHeight * 0.4))); } else { main.el.style.left = xA + "px"; main.size(xB - xA, H); }
    // lines keep one rhythm; spare height goes between the groups
    const column = (gs: (typeof columns)[number], x: number, right: boolean) => {
      const n = gs.reduce((s, g) => s + g.list.length + (g.head ? 1 : 0), 0) - 0.5, even = (H - 8) / (n + (gs.length - 1) * 0.55), r = Math.min(even, 25), gap = gs.length > 1 ? (H - 8 - r * n) / (gs.length - 1) : 0; let y = 8;
      const put = (e: HTMLElement) => { e.style.top = n1(y) + "px"; e.style.right = right ? W - x + "px" : ""; e.style.left = right ? "" : x + "px"; if (e.dataset.id) at[e.dataset.id] = [right ? x : x + e.offsetWidth, y]; y += r; };
      gs.forEach((g) => { if (g.head) put(g.head); g.list.forEach(put); y += gap; });
    };
    // entries with a note take two lines, tools one; what is left goes between groups first
    const side3 = (x: number) => {
      const gs = columns[2].map((g) => [g.head!, ...g.list]), size = (e: HTMLElement, i: number) => (!i ? 23 : e.matches(".k") ? 39 : 21), all = gs.flatMap((g) => g.map(size)).reduce((a, b) => a + b, 0);
      const left = Math.max(0, H - 6 - all), gap = Math.min(left / 2, 52), more = (left - gap * 2) / columns[2].flatMap((g) => g.list).length; let y = 8;
      gs.forEach((g) => { g.forEach((e, i) => { e.style.top = n1(y) + "px"; e.style.left = x + "px"; const id = e.dataset.id ?? e.querySelector<HTMLElement>("[data-id]")?.dataset.id; if (id) at[id] = [x, y]; y += size(e, i) + (i ? more : 0); }); y += gap; });
    };
    column(columns[0], xL, true); column(columns[1], xP, false); if (!ph) side3(xN);
    aim(true);
  }
  main.after = () => {
    const { ph, W, xL, xP, xA, xB, xN, xE } = geo, mid = main.mid; if (!xL || ph) return;
    wires.forEach(({ a, b, kind, p }) => {
      if (kind === 0) p.setAttribute("d", curve(xL + 8, at[a][1], xP - 8, at[b][1]));
      else if (kind === 1) p.setAttribute("d", `M${n1(at[a][0] + 8)},${n1(at[a][1])}H${n1(xE)}` + onward(xE, at[a][1], xA - 5, mid[a]));
      else if (xN < W && at[a] && main.box[b]?.style.visibility === "") p.setAttribute("d", curve(xB + 5, mid[b], xN - 8, at[a][1]));
      else p.removeAttribute("d");
    });
  };

  /* ---------- what is pointed at ---------- */
  function aim(now?: boolean) {
    const id = over || held, one = isWork(id), set = !id ? [] : one ? [id] : opens(id), near = new Set(!id ? [] : one ? [id, ...of[id]] : [id, ...set]);
    const mark = (k: string, e: HTMLElement) => { e.classList.toggle("on", near.has(k)); e.classList.toggle("held", k === held); if (e.tagName === "BUTTON") e.setAttribute("aria-pressed", String(k === held)); };
    for (const k in node) mark(k, node[k]); if (one) for (const t in tools) if (tools[t] === id) node[t].classList.add("on");
    main.aim(id, set, one ? (held && opens(held).includes(id) ? opens(held).filter((w) => w !== id) : []) : id ? has[id].filter((w) => !set.includes(w)) : [], now, small.matches ? 0.82 : 0.64); fig.classList.toggle("busy", awake); caption(set.length === 1 ? set[0] : id);
    wires.forEach(({ a, b, kind, p }) => p.classList.toggle("on", kind === 1 ? set.includes(a) : a === id || b === id)); cut();
    stopFilm(); const frame = one ? main.box[id] : null;
    if (awake && one && work[id].clip && frame) filmT = setTimeout(() => startFilm(id, frame), 650);
  }
  const notes = byId("[data-notes] [data-id]");
  function caption(id: string | null) { cap.replaceChildren(...(id ? [...notes[id].cloneNode(true).childNodes] : [])); }

  let film: HTMLVideoElement | null = null, filmT: ReturnType<typeof setTimeout> | undefined;
  function stopFilm() { clearTimeout(filmT); if (film) { film.pause(); film.removeAttribute("src"); film.load(); film.remove(); film = null; } }
  function startFilm(id: string, to: HTMLElement) { const v = (film = document.createElement("video")); v.muted = v.loop = v.playsInline = true; v.style.visibility = "hidden"; v.onplaying = () => { v.style.visibility = ""; }; v.src = work[id].clip!; to.append(v); v.play().catch(() => {}); }

  let soon: ReturnType<typeof setTimeout> | undefined;
  function point(id: string) { clearTimeout(soon); soon = setTimeout(() => { if (over === id && awake) return; awake = true; over = id; aim(); }, 60); }
  function hold(id: string | null) { clearTimeout(soon); held = kept.word = id; try { history.replaceState(history.state, "", id ? "#" + id : location.pathname + location.search); } catch {} }
  function listen(e: HTMLElement, id: string) {
    on(e, "focus", () => { if (e.matches(":focus-visible")) point(id); });
    on<PointerEvent>(e, "click", (ev) => {
      if (isWork(id)) { if (ev.pointerType === "touch" && !(over === id && awake)) { ev.preventDefault(); clearTimeout(soon); awake = true; over = id; aim(); } }
      else { hold(held === id ? null : id); awake = true; over = id; aim(); }
    });
  }
  for (const k in node) { const id = tools[k] ?? k; listen(node[k], id); on<PointerEvent>(node[k], "pointerenter", (e) => { if (e.pointerType === "mouse") point(id); }); }
  on(fig, "pointerleave", () => { clearTimeout(soon); if (held && over !== held) { over = held; aim(); } });
  on<KeyboardEvent>(window, "keydown", (e) => { if (e.key === "Escape" && held) drop(); });

  /* ---------- the wall of pictures: a pressed word cuts it down to what it gathers ---------- */
  const cells = byId("[data-wall] .cell"), wall = root.querySelector<HTMLElement>("[data-wall]"), parts = all<HTMLElement>("[data-wall] section"), again = all("[data-wall] .side [data-word]"), bar = root.querySelector<HTMLElement>("[data-bar]"), only = root.querySelector<HTMLElement>("[data-only]");
  function cut() {
    if (!wall) return; const set = held && has[held]; wall.classList.toggle("cut", !!set); bar!.hidden = !!set; only!.hidden = !set; if (set) only!.querySelector("b")!.textContent = notes[held!].querySelector("b")!.textContent;
    for (const w in cells) cells[w].hidden = !!set && !set.includes(w);
    parts.forEach((s) => { s.hidden = !!set && ![...s.querySelectorAll<HTMLElement>(".cell")].some((c) => !c.hidden); });
    again.forEach((b) => { b.classList.toggle("held", b.dataset.word === held); b.setAttribute("aria-pressed", String(b.dataset.word === held)); });
  }
  const drop = () => { over = held; hold(null); aim(); };
  const showWall = () => scrollBy({ top: wall!.getBoundingClientRect().top - 10, behavior: calm ? "auto" : "smooth" });
  on(cap, "click", (e) => { if (!(e.target as Element).closest("[data-more]")) return; if (over && !isWork(over) && held !== over) { hold(over); aim(); } showWall(); });
  if (only) on(only.querySelector("button")!, "click", drop);
  all("[data-go]").forEach((b, i) => on(b, "click", () => scrollBy({ top: parts[i].getBoundingClientRect().top - 10, behavior: calm ? "auto" : "smooth" })));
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
  on(window, "hashchange", () => { held = kept.word = fromHash(); view(); });
  view();

  return () => {
    off.abort(); stopFilm(); clearTimeout(soon); clearTimeout(rz); main.stop(); cancelAnimationFrame(sraf);
    root.querySelectorAll("svg path").forEach((p) => p.remove()); fig.classList.remove("ready");
    fig.append(main.el); fig.after(cap); cap.replaceChildren();
  };
}
