/**
 * Measures how the site is used, for its owner only. Served by worker.ts, which
 * sends nothing at all to visitors who must not or do not want to be measured.
 *
 * It only listens: no page is changed, no cookie is set, and nothing typed is
 * ever read. A random number ties one visit together. It is kept in this tab's
 * session storage and replaced after 30 quiet minutes or when the day changes.
 *
 * Everything becomes a short row, [seconds since the visit began, code, ...].
 * README.md lists the codes. Rows leave in small batches with sendBeacon.
 */
(() => {
  type Row = (string | number)[];
  const w = window, d = document;
  const once = w as unknown as { npjmMeasure?: 1 };
  if (once.npjmMeasure || navigator.webdriver) return;
  once.npjmMeasure = 1;

  const URL_TO = "/_m/e", KEEP = "npjm-visit", TICK = 500, IDLE = 60_000, QUIET = 1_800_000;
  const one = (v: number) => Math.round(v * 10) / 10;
  const tag = (d.currentScript as HTMLScriptElement | null)?.dataset.v ?? "";
  const rand = (n: number) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => b.toString(16).padStart(2, "0")).join("");

  /* ---------- one visit ---------- */
  interface Visit { i: string; s: number; l: number }
  const day = (t: number) => new Date(t).toDateString();
  function visitNow(): Visit {
    const now = Date.now();
    try {
      const v = JSON.parse(sessionStorage.getItem(KEEP) ?? "") as Visit;
      if (v.i && now - v.l < QUIET && day(v.l) === day(now)) return v;
    } catch {}
    return { i: rand(8), s: now, l: now };
  }
  let visit = visitNow(), load = rand(3), seq = 0, rows: Row[] = [], made = 0;
  const save = () => { visit.l = Date.now(); try { sessionStorage.setItem(KEEP, JSON.stringify(visit)); } catch {} };
  const at = () => one((Date.now() - visit.s) / 1000);
  /** A runaway page must never send without end. */
  const put = (...r: Row) => { const row = [at(), ...r]; if (made++ < 1500) rows.push(row); return row; };

  function send() {
    if (!rows.length) return;
    const body = JSON.stringify({ v: visit.i, l: load, n: seq, c: seq ? undefined : first, e: rows });
    if (navigator.sendBeacon(URL_TO, body)) { seq++; rows = []; save(); }
  }

  /* ---------- where they came from, and on what ---------- */
  const params = new URLSearchParams(location.search);
  const word = (s: string | null) => (s && /^[\w .-]{1,40}$/.test(s) ? s.toLowerCase() : "");
  const from = () => { try { const h = new URL(d.referrer).hostname.replace(/^www\./, ""); return h === location.hostname.replace(/^www\./, "") ? "" : h; } catch { return ""; } };
  const context = () => ({
    r: from(), u: [params.get("utm_source") ?? params.get("ref"), params.get("utm_medium"), params.get("utm_campaign")].map(word).join("|"),
    w: Math.round(innerWidth / 10) * 10, h: Math.round(innerHeight / 10) * 10, t: matchMedia("(pointer:coarse)").matches ? 1 : 0,
    k: d.documentElement.dataset.theme === "dark" ? 1 : 0, m: matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0, b: tag, s: Math.floor(visit.s / 60_000),
  });
  let first = context();

  /* ---------- what is this? ---------- */
  const slug = (s: string | null | undefined) => (s ?? "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40);
  const ZONES: [string, string][] = [[".topnav", "head"], [".foot-nav", "foot"], [".about-this", "panel"], [".cap", "cap"], [".more-work", "more"], [".pn", "more"], [".wall", "wall"], [".list", "list"], ["[data-stack]", "stack"], [".views,.all-work", "views"], [".all-rows", "list"], [".visual-field", "images"], [".topics", "tutorials"], [".web-map", "map"], [".tool-rows", "tools"], [".col-works", "names"], [".fig", "words"], [".filed", "filed"], [".links", "links"], [".cv-sheet,.cv-head", "cv"], [".info", "info"], [".media", "media"], [".prose", "text"]];
  const zone = (e: Element) => ZONES.find(([s]) => e.closest(s))?.[1] ?? "page";
  const target = (a: HTMLAnchorElement) => /^(mailto|tel):/.exec(a.href)?.[1] ?? (a.origin === location.origin ? a.pathname + a.hash : a.host.replace(/^www\./, "") + a.pathname + (a.pathname === "/watch" ? "/" + new URLSearchParams(a.search).get("v") : "")).slice(0, 80);
  const place = (e: Element, s: string) => [...d.querySelectorAll(s)].indexOf(e);
  /** A name for whatever is under the pointer, made only of the site's own ids, addresses and headings. */
  function name(t: Element | null): string {
    if (!t?.closest) return "";
    const up = (s: string) => t.closest<HTMLElement>(s);
    let e: HTMLElement | null;
    if ((e = up("svg .n"))) return "n:" + e.dataset.id + (up(".ringed") ? "@ring" : "");
    if ((e = up("svg .pic"))) return `n:${e.dataset.id}@pic`;
    if ((e = up(".web-list button"))) return "row:" + slug(e.textContent); // the list has names only
    if ((e = up("[data-jump]"))) return "jump:" + slug(e.dataset.jump);
    if ((e = up(".shown a"))) return `w:${e.dataset.id}@beside`;
    if ((e = up("[data-word]"))) return `k:${e.dataset.word}@wall`;
    if ((e = up("[data-id]"))) return `${e.tagName === "BUTTON" ? "k" : "w"}:${e.dataset.id}@${zone(e)}`;
    if ((e = up("a[href]"))) return `a:${target(e as HTMLAnchorElement)}@${zone(e)}`;
    if ((e = up(".looks button"))) return "look:" + slug(e.textContent);
    if ((e = up(".about-this button"))) {
      if (e.matches(".shut")) return "panel:close";
      const n = [...d.querySelectorAll<HTMLElement>("svg .n")].find((x) => x.getAttribute("aria-label") === e!.textContent);
      return n ? "panel:" + n.dataset.id : "panel";
    }
    if (up(".grown")) return "grown";
    if (up(".desk")) return "desk";
    if (up(".me,.me-line")) return "about";
    if ((e = up(".sort-row button"))) return `b:${slug(e.textContent)}@filter`;
    if (up(".dark-toggle")) return "dark";
    if (up("[data-more]")) return "b:more@cap";
    if ((e = up(".zoom button"))) return `b:${slug(e.textContent)}@map`;
    if (up(".lightbox")) return "lightbox";
    if ((e = up(".gallery-item"))) return "i:" + place(e, ".gallery-item");
    if ((e = up(".blockmedia"))) return "m:" + place(e, ".blockmedia");
    if ((e = up(".prose p"))) return "p:" + place(e, ".prose p");
    if ((e = up("h1,h2,.h"))) return `h:${slug(e.textContent)}@${zone(e)}`;
    if ((e = up(".tool-rows li"))) return "tool:" + slug(e.querySelector("b")?.textContent);
    if ((e = up("button"))) return `b:${slug(e.className) || "button"}@${zone(e)}`;
    if (up("[data-stack]")) return "stack";
    if (up(".web svg")) return "map";
    if (up(".map-world")) return "world";
    if (up(".ringed")) return "ring";
    if ((e = up("input"))) return "field@" + zone(e);
    if ((e = up(".cap,.credits,.filed,.fig,.sheet,.info section"))) return "bare:" + (slug(e.className) || "info");
    return `bare:${t.tagName.toLowerCase()}@${zone(t)}`;
  }

  /* ---------- the page they are on ---------- */
  const clean = (p: string) => (/^\/[a-z0-9/-]{0,70}$/.test(p) ? p : "/other");
  let path = "", busyFor = 0, deep = 0, turns = 0, peak = 0, going = 0, lastY = 0, putY = 0, zoomed = false;
  let last = Date.now(), awake = true;
  const active = () => !d.hidden && Date.now() - last < IDLE;

  /* what was on screen, and for how long */
  const LOOK = ".fig .k,.fig .p,.fig .t,[data-stack],.wall .cell,.wall h2,.list .row,.land,.net .card,.web svg[role],.map-world,.ringed,.web-list,.tool-rows li,.info section,.prose p,.credits,.filed,.links,.gallery-item,.blockmedia,.more-work .cell,.foot-nav,.work-rows li,.cv-sheet,.vblob,.grown,.desk,.me,.me-line,.topics .vid-cell";
  const label = new Map<Element, string>(), since = new Map<Element, number>();
  let shown = new Map<string, number>();
  const io = new IntersectionObserver((list) => {
    for (const e of list) {
      const big = e.intersectionRatio >= 0.5 || e.intersectionRect.height >= innerHeight * 0.4;
      if (big && !since.has(e.target)) since.set(e.target, Date.now());
      else if (!big) leave(e.target);
    }
  }, { threshold: [0, 0.25, 0.5, 0.75, 1] });
  /** Time stops counting a minute after the last sign of life. */
  const until = () => Math.min(Date.now(), last + IDLE);
  function leave(e: Element) {
    const t = since.get(e); since.delete(e); if (t === undefined || !awake) return;
    const k = label.get(e)!, ms = until() - t; if (ms > 0) shown.set(k, (shown.get(k) ?? 0) + ms);
  }
  function watch() {
    d.querySelectorAll(LOOK).forEach((e) => {
      if (label.has(e)) return;
      let k = name(e);
      if (e.matches(".foot-nav")) k = "foot"; else if (e.matches(".web-list")) k = "maplist"; else if (e.matches(".credits,.filed,.links")) k = slug(e.className);
      else if (e.matches(".prose p")) k += "/" + (e.textContent ?? "").trim().split(/\s+/).length; // how many words there were to read
      else if (e.matches(".cv-sheet")) k = "cv"; else if (e.matches(".info section")) k = "h:" + slug(e.querySelector("h2")?.textContent);
      else if (e.matches(".wall h2")) k = `h:${slug(e.textContent)}@wall`;
      else if (e.matches(".t")) k = name(e.querySelector("a"));
      label.set(e, k); io.observe(e);
    });
  }
  function settle() {
    const now = Date.now();
    [...since.keys()].forEach((e) => { leave(e); since.set(e, now); });
    const list = [...shown].filter(([, ms]) => ms >= 500).flatMap(([k, ms]) => [k, one(ms / 1000)]); shown = new Map();
    for (let i = 0; i < list.length; i += 120) put("see", ...list.slice(i, i + 120));
  }
  /** Stop or restart every clock as attention goes and comes back. */
  function attention(on: boolean) {
    if (on === awake) return;
    if (!on) { [...since.keys()].forEach((e) => { leave(e); since.set(e, 0); }); rest(); shut(); }
    else { const now = Date.now(); since.forEach((_, e) => since.set(e, now)); }
    awake = on;
  }

  /* where the mouse spends its time, on a grid 50 across and 40px down */
  let heat = new Map<number, number>(), mx = -1, my = 0, moved = 0;

  /* what the pointer rests on. Things also slide under a still mouse, so it
     only counts once the mouse itself moves; the strips slide most, and "opn" speaks for them */
  let over = "", next = "", overAt = 0;
  function rest() { if (over) { const s = one((until() - overAt) / 1000); if (s >= 0.3) put("hov", over, s); } over = next = ""; }
  /* which strip, or which row on a phone, is open */
  let open = "", openAt = 0, held = "", arm = "";
  function shut() { if (open) { const s = one((until() - openAt) / 1000); if (s >= 1) put("opn", open, s); } open = ""; }

  function begin(arrived: boolean) {
    path = location.pathname; busyFor = deep = turns = peak = going = 0; zoomed = false; lastY = putY = scrollY; held = arm = "";
    label.clear(); since.clear(); shown.clear(); io.disconnect(); heat.clear(); mx = -1;
    const h = decodeURIComponent(location.hash.slice(1));
    put("pv", clean(path), arrived ? "land" : "go", /^[a-z0-9-]{1,40}$/.test(h) ? h : "", Math.round(innerWidth / 10) * 10);
    watch();
  }
  function tally() {
    rest(); shut(); settle();
    const cells = [...heat].flat(); heat = new Map();
    for (let i = 0; i < cells.length; i += 800) put("ht", Math.round(innerWidth / 10) * 10, ...cells.slice(i, i + 800));
    if (busyFor) put("end", clean(path), one(busyFor), Math.round(Math.min(1, deep) * 100), turns); busyFor = 0;
  }

  /* ---------- twice a second ---------- */
  let ticks = 0;
  function tick() {
    if (location.pathname !== path) { tally(); begin(false); }
    if (d.hidden) return;
    const on = active(); if (on && !awake) fresh(); attention(on); if (!on) return;
    busyFor += TICK / 1000;
    if (++ticks % 4 === 1) watch();
    if (mx >= 0 && Date.now() - moved < 10_000 && (path === "/" || path === "/map/")) { const c = Math.floor((my + scrollY) / 40) * 50 + Math.min(49, Math.floor((mx / innerWidth) * 50)); heat.set(c, (heat.get(c) ?? 0) + 1); }
    // a word held on the index, or a name gathered on the map
    const h = d.querySelector<HTMLElement>(".fig .k.held, .web svg .n[aria-pressed='true'], .web-world .web-list [aria-pressed='true']")?.dataset.id ?? "";
    // which way of drawing the map they were given, or asked for
    const web = d.querySelector<HTMLElement>(".web[data-by]")?.dataset, a = web ? `${web.look}/${web.by}` : "";
    if (a !== arm) { if (a) put("arm", "map", web!.look!, web!.by!); arm = a; }
    if (h !== held) { put("hld", h, ticks < 4 ? 0 : 1); held = h; }
    const list = d.querySelectorAll<HTMLElement>(".fig.busy .col-works .p.on"), o = list.length === 1 ? list[0].dataset.id! : "";
    if (o !== open) { shut(); open = o; openAt = Date.now(); }
    // where a scroll came to rest
    if (scrollY !== putY && scrollY === lastY) { const tall = d.documentElement.scrollHeight; deep = Math.max(deep, (scrollY + innerHeight) / tall); put("scr", Math.round(scrollY), tall); putY = scrollY; }
    if (!deep) deep = innerHeight / d.documentElement.scrollHeight;
    lastY = scrollY;
    if (rows.length >= 60 || ticks % 40 === 0) send();
  }

  /* ---------- listening ---------- */
  const on = (t: EventTarget, type: string, f: (e: never) => void, passive = true) => t.addEventListener(type, f as EventListener, { capture: true, passive });
  const alive = () => { last = Date.now(); };
  const mouse = (e: PointerEvent) => { alive(); if (e.pointerType === "mouse") { mx = e.clientX; my = e.clientY; moved = last; } };

  on(d, "pointermove", (e: PointerEvent) => { mouse(e); if (next) { over = next; next = ""; overAt = last; } });
  on(d, "pointerover", (e: PointerEvent) => { if (e.pointerType !== "mouse") return; const k = name(e.target as Element); if (k === (over || next)) return; rest(); if (!/^(bare|stack$|map$|ring$)|@(stack|map)$/.test(k)) next = k; });
  on(d.documentElement, "pointerleave", (e: PointerEvent) => { if (e.target === d.documentElement) { rest(); mx = -1; } });
  on(w, "scroll", () => {
    alive(); const y = scrollY, way = Math.sign(y - peak);
    // turning back by half a screen or more counts as a change of mind
    if (!going) { if (Math.abs(y - peak) > innerHeight / 2) { going = way; peak = y; } }
    else if ((y - peak) * going > 0) peak = y;
    else if (Math.abs(y - peak) > innerHeight / 2) { turns++; going = way; peak = y; }
  });

  let down: { el: Element; x: number; y: number; t: number; pull: boolean; panel: boolean } | null = null;
  on(d, "pointerdown", (e: PointerEvent) => { mouse(e); down = { el: e.target as Element, x: e.clientX, y: e.clientY, t: last, pull: false, panel: !!d.querySelector(".about-this") }; });
  on(d, "pointerup", (e: PointerEvent) => {
    if (!down?.el.closest?.(".web-map svg") || Math.hypot(e.clientX - down.x, e.clientY - down.y) <= 8) return;
    down.pull = true; put("pul", "map"); // the map was dragged along
  });

  const PRESS = "a,button,[role=button],summary,input,select,label,video[controls],.zoomable,.lightbox,[data-stack]";
  let row: Row | null = null, burst: { t: number; x: number; y: number }[] = [];
  function click(e: MouseEvent) {
    // the figure passes a press on a strip to that work's own link: same press, better name
    if (!e.isTrusted) { if (row) row[2] = name(e.target as Element).replace(/@\w+$/, "@stack"); return; }
    alive(); if (e.type === "auxclick" && e.button !== 1) return;
    const from = down && last - down.t < 3000 ? down : null, el = from?.el ?? (e.target as Element); down = null;
    if (from?.pull) return;
    if (e.detail && getSelection()?.isCollapsed === false && !el.closest(PRESS)) return; // selecting text, not pressing
    let k = name(el), live = !!el.closest(PRESS) || k === "world" || getComputedStyle(el).cursor === "pointer";
    if (k === "map") { live = !!from?.panel; k = live ? "map:clear" : "map:blank"; }
    const how = !e.detail ? "k" : (e as PointerEvent).pointerType === "touch" ? "t" : "m";
    // the menu stays at the top of the window, so a press on it is counted there and not wherever the page had got to
    row = put("clk", k, live ? 1 : 0, Math.round((e.clientX / innerWidth) * 1000), Math.round(e.clientY + (el.closest(".topnav, .land nav") ? 0 : scrollY)), how);
    const mine = row; setTimeout(() => { if (row === mine) row = null; });
    // three presses on one spot within a second or so
    burst = [...burst.filter((b) => last - b.t < 1200 && Math.hypot(b.x - e.clientX, b.y - e.clientY) < 40), { t: last, x: e.clientX, y: e.clientY }];
    if (e.detail && burst.length >= 3 && !/^(dark|look|panel|b:|jump|row)/.test(k)) { put("rag", k); burst = []; }
    // a link that was pressed but went nowhere
    const a = el.closest("a"); if (!a || a.origin !== location.origin || a.pathname === path || e.metaKey || e.ctrlKey || e.shiftKey || e.type === "auxclick") return;
    const was = path; setTimeout(() => { if (!d.hidden && location.pathname === was) put("stk", k); }, 2000);
  }
  on(d, "click", click); on(d, "auxclick", click);
  on(d, "contextmenu", (e: MouseEvent) => { const a = (e.target as Element).closest?.("a"); if (a) put("ctx", name(a)); });
  // only which detail was copied, never the text
  on(d, "copy", () => { const s = getSelection()?.toString() ?? ""; put("cpy", s.includes("@nicholaspjm") ? "email" : /480\s?748/.test(s) ? "phone" : "other"); });
  let keys = false;
  on(d, "keydown", (e: KeyboardEvent) => { alive(); if (e.key === "Tab" && !keys) { keys = true; put("kbd"); } });
  on(d, "play", (e: Event) => { const v = e.target as HTMLVideoElement; if (!v.autoplay && !v.matches(".vid,[data-stack] *")) put("ply", name(v)); });
  on(w, "blur", () => { setTimeout(() => { const f = d.activeElement; if (f?.tagName === "IFRAME") put("yt", name(f)); }); });
  w.visualViewport?.addEventListener("resize", () => { if (!zoomed && (w.visualViewport?.scale ?? 1) > 1.25) { zoomed = true; put("pin"); } });
  const wide = () => (innerWidth < 900 ? 0 : 1); let size = wide();
  on(w, "resize", () => { if (wide() !== size) { size = wide(); put("rsz", Math.round(innerWidth / 10) * 10); } });

  /* ---------- trouble ---------- */
  on(w, "error", (e: ErrorEvent) => {
    const t = e.target as Element | Window;
    if (t !== w && t instanceof Element) { const s = (t as HTMLImageElement).currentSrc || (t as HTMLImageElement).src; try { const u = new URL(s); if (u.origin === location.origin) put("bad", u.pathname.slice(0, 85)); } catch {} return; }
    if (!e.filename?.startsWith(location.origin)) return; // someone's browser extension
    put("err", (e.message ?? "").replace(/(["'`]).*?\1/g, "…").replace(/[^\w .:…()-]/g, " ").slice(0, 80), new URL(e.filename).pathname.split("/").pop()!.slice(0, 40) + ":" + e.lineno);
  });
  let paint = 0, slow = 0, jank = 0;
  const perf = (type: string, f: (e: PerformanceEntry) => void, more = {}) => { try { new PerformanceObserver((l) => l.getEntries().forEach(f)).observe({ type, buffered: true, ...more }); } catch {} };
  perf("largest-contentful-paint", (e) => { paint = e.startTime; });
  perf("event", (e) => { if ((e as unknown as { interactionId?: number }).interactionId) slow = Math.max(slow, e.duration); }, { durationThreshold: 104 });
  perf("long-animation-frame", (e) => { if (e.duration > 150) jank++; });
  let timed = false;
  function speed() {
    const n = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined; if (timed || !n) return; timed = true;
    put("prf", ...[n.responseStart, paint, n.loadEventEnd || performance.now(), slow].map(Math.round), jank, n.loadEventEnd ? 1 : 0);
  }

  /* ---------- coming and going ---------- */
  let gone = false; // leaving a page can be announced twice
  function hide() { if (gone) return; gone = true; attention(false); tally(); speed(); put("hid"); send(); }
  on(d, "visibilitychange", () => { if (d.hidden) hide(); else { gone = false; alive(); fresh(); attention(true); put("vis"); } });
  on(w, "pagehide", () => { if (!d.hidden) hide(); });
  on(w, "pageshow", (e: PageTransitionEvent) => { if (e.persisted) { gone = false; alive(); fresh(); attention(true); } });
  /** Back after a long break, or on another day: that is a new visit. */
  function fresh() { const v = visitNow(); if (v.i === visit.i) return; visit = v; load = rand(3); seq = made = 0; rows = []; first = { ...context(), r: "", u: "||" }; begin(true); }

  const start = () => { last = Date.now(); begin(true); if (d.hidden) { awake = false; gone = true; put("hid"); } save(); setInterval(tick, TICK); setTimeout(send, 4000); };
  if ((d as Document & { prerendering?: boolean }).prerendering) d.addEventListener("prerenderingchange", start, { once: true }); else start();
})();
