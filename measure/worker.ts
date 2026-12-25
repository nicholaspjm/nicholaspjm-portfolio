/**
 * Two addresses on nicholaspjm.com, and nothing else:
 *
 *   /_m/t.js        the tracker, or an empty file for anyone who is not measured
 *   /_m/e           receives its batches and stores them
 *   /_m/off, /on    stop or start measuring on this device, for anyone who asks
 *   /_m/state       whether this device is measured, for the privacy page
 *
 * Nothing can be read back through it. IP addresses and browser names are used
 * to answer the request and are never stored. Rows older than KEEP_DAYS go.
 */
import tracker from "./tracker.txt";

interface Statement { bind(...v: unknown[]): Statement; run(): Promise<unknown> }
interface Env { DB: { prepare(sql: string): Statement }; DEV?: string }
interface Context { waitUntil(p: Promise<unknown>): void }
type Req = Request & { cf?: { country?: string; isEUCountry?: string; asOrganization?: string } };

const KEEP_DAYS = 90;

/** Where a script like this needs a yes first: EU, the rest of the EEA, and the UK. Unknown counts as yes. */
const ASK_FIRST = new Set("AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB GG JE IM GI AX GF GP MQ RE YT MF XX T1".split(" "));
const BOTS = /bot\b|crawl|spider|slurp|scrap|facebookexternalhit|facebookcatalog|externalagent|embedly|preview|lighthouse|pagespeed|inspectiontool|headless|phantom|puppeteer|playwright|selenium|curl|wget|python|httpx|go-http|java\/|okhttp|axios|node-fetch|uptime|validator|ahrefs|semrush|baidu|petal|archive\.org/i;
/** Visits from server farms are kept but marked, so the report can set them aside. */
const FARMS = /amazon|aws|google (llc|cloud)|microsoft|digitalocean|hetzner|ovh|linode|vultr|contabo|leaseweb|oracle|alibaba|tencent|scaleway|datacamp|m247|choopa/i;

type Why = "off" | "signal" | "region" | "bot" | "";
const country = (req: Req, env: Env) => (env.DEV && new URL(req.url).searchParams.get("country")) || (env.DEV && req.headers.get("x-country")) || req.cf?.country || "XX";
function whyNot(req: Req, env: Env): Why {
  if (/(?:^|;\s*)npjm-measure=off/.test(req.headers.get("cookie") ?? "")) return "off";
  if (req.headers.get("sec-gpc") === "1" || req.headers.get("dnt") === "1") return "signal";
  if (ASK_FIRST.has(country(req, env)) || (req.cf?.isEUCountry === "1" && !env.DEV)) return "region";
  const ua = req.headers.get("user-agent") ?? "";
  return !ua || BOTS.test(ua) ? "bot" : "";
}

const NO_STORE = { "cache-control": "private, no-store", "x-robots-tag": "noindex" };
const nothing = () => new Response(null, { status: 204, headers: NO_STORE });

const device = (ua: string) => (/iPad|Tablet|Android(?!.*Mobile)/i.test(ua) ? "tablet" : /Mobi|iPhone|Android/i.test(ua) ? "phone" : "desktop");
/** Apps that open links in their own browser often hide where the visitor came from. */
const APPS: [RegExp, string][] = [[/Instagram/, "instagram"], [/FBAN|FBAV/, "facebook"], [/LinkedInApp/, "linkedin"], [/musical_ly|Bytedance|TikTok/i, "tiktok"], [/MicroMessenger/, "wechat"], [/Twitter/, "x"], [/Pinterest/, "pinterest"], [/Snapchat/, "snapchat"]];

/* ---------- checking what arrives ---------- */
const CODES = new Set("pv end see hov opn hld arm scr clk rag stk ctx cpy pul kbd ply yt pin rsz ht hid vis prf bad err".split(" "));
/** Plain site ids, addresses and short codes only. Anything shaped like an email address is refused. */
const SAFE = /^[\p{L}\p{N} _.:/#@|…()&'+%~-]{0,90}$/u, MAIL = /[^\s@]+@[^\s@]+\.[a-z]{2,}/i;
const fine = (v: unknown) => (typeof v === "number" ? Number.isFinite(v) && Math.abs(v) < 1e8 : typeof v === "string" && SAFE.test(v) && !MAIL.test(v));
const good = (r: unknown): r is (string | number)[] => Array.isArray(r) && r.length >= 2 && r.length <= 1200 && typeof r[0] === "number" && CODES.has(r[1]) && r.every(fine);
const text = (v: unknown, shape: RegExp) => (typeof v === "string" && shape.test(v) && !MAIL.test(v) ? v : "");
const count = (v: unknown, max: number) => (typeof v === "number" && v >= 0 && v <= max ? Math.round(v) : 0);

interface Batch { v?: unknown; l?: unknown; n?: unknown; c?: Record<string, unknown>; e?: unknown }

async function receive(req: Req, env: Env): Promise<Response> {
  if (req.method !== "POST") return new Response(null, { status: 405 });
  let origin = "";
  try { origin = new URL(req.headers.get("origin") ?? "").host; } catch {}
  if (origin !== new URL(req.url).host || whyNot(req, env)) return nothing();
  if (Number(req.headers.get("content-length") ?? 0) > 70_000) return new Response(null, { status: 413 });
  const raw = await req.text();
  if (raw.length > 70_000) return new Response(null, { status: 413 });
  let b: Batch;
  try { b = JSON.parse(raw) as Batch; } catch { return new Response(null, { status: 400 }); }
  const visit = text(b.v, /^[0-9a-f]{16}$/), load = text(b.l, /^[0-9a-f]{6}$/);
  if (!visit || !load || typeof b.n !== "number" || !Number.isInteger(b.n) || b.n < 0 || b.n > 400 || !Array.isArray(b.e)) return new Response(null, { status: 400 });
  const rows = b.e.slice(0, 400).filter(good); if (!rows.length) return nothing();

  const ua = req.headers.get("user-agent") ?? "", c = b.c ?? {}, now = new Date();
  const about = b.n ? null : JSON.stringify({
    r: text(c.r, /^[a-z0-9.-]{0,60}$/), u: text(c.u, /^[\w .|-]{0,125}$/), b: text(c.b, /^[\w.-]{0,24}$/), w: count(c.w, 9000), h: count(c.h, 9000), t: count(c.t, 1), k: count(c.k, 1), m: count(c.m, 1), s: count(c.s, 1e8),
    c: country(req, env), d: device(ua), a: APPS.find(([re]) => re.test(ua))?.[1] ?? "", f: FARMS.test(req.cf?.asOrganization ?? "") ? 1 : 0,
  });
  // the same batch arriving twice is stored once
  await env.DB.prepare("INSERT OR IGNORE INTO batches (visit, load, seq, day, about, rows) VALUES (?, ?, ?, ?, ?, ?)")
    .bind(visit, load, b.n, now.toISOString().slice(0, 10), about, JSON.stringify(rows)).run().catch((e) => console.error("store failed", String(e)));
  return nothing();
}

function choose(url: URL, off: boolean) {
  const secure = url.protocol === "https:" ? "; Secure" : "";
  return new Response(null, { status: 302, headers: { ...NO_STORE, location: "/privacy/#measuring", "set-cookie": `npjm-measure=${off ? "off; Max-Age=34560000" : "; Max-Age=0"}; Path=/; HttpOnly; SameSite=Lax${secure}` } });
}

const worker = {
  async fetch(req: Req, env: Env, ctx: Context): Promise<Response> {
    const url = new URL(req.url);
    switch (url.pathname) {
      case "/_m/t.js": return new Response(whyNot(req, env) ? "" : tracker, { headers: { ...NO_STORE, "content-type": "text/javascript; charset=utf-8" } });
      // a page sends its last batch as it closes: the work is promised before anything is read, or it stops when the visitor is gone
      case "/_m/e": { const done = receive(req, env); ctx.waitUntil(done); return done; }
      case "/_m/off": return choose(url, true);
      case "/_m/on": return choose(url, false);
      case "/_m/state": return Response.json({ why: whyNot(req, env) }, { headers: NO_STORE });
    }
    return new Response(null, { status: 404 });
  },
  async scheduled(_: unknown, env: Env) {
    await env.DB.prepare("DELETE FROM batches WHERE day < date('now', ?)").bind(`-${KEEP_DAYS} days`).run();
  },
};
export default worker;
