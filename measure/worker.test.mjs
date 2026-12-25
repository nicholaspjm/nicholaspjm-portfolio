/** node --test measure/   Checks the endpoint against a real SQLite table, without a server. */
import { test, before } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";

const ts = createRequire(import.meta.url)("typescript");
const read = (f) => readFileSync(new URL(f, import.meta.url), "utf8");
const SITE = "https://nicholaspjm.com", CHROME = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/140.0 Safari/537.36", IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Instagram 400.0";

let worker, db, env;
before(async () => {
  const js = ts.transpileModule(read("worker.ts").replace('import tracker from "./tracker.txt";', 'const tracker = "TRACKER";'), { compilerOptions: { target: "ES2022", module: "ESNext" } }).outputText;
  worker = (await import("data:text/javascript;base64," + Buffer.from(js).toString("base64"))).default;
  db = new DatabaseSync(":memory:"); db.exec(read("schema.sql"));
  const prepare = (sql) => { let args = []; return { bind(...v) { args = v; return this; }, async run() { return db.prepare(sql).run(...args); } }; };
  env = { DB: { prepare } };
});

async function call(path, { cf = { country: "AU" }, headers = {}, ...o } = {}) {
  const req = new Request(SITE + path, { ...o, headers: { "user-agent": CHROME, ...headers } }); Object.defineProperty(req, "cf", { value: cf });
  const waits = [], res = await worker.fetch(req, env, { waitUntil: (p) => waits.push(p) }); await Promise.all(waits); return res;
}
const batch = (over = {}) => ({ v: "0123456789abcdef", l: "abcdef", n: 0, c: { r: "instagram.com", u: "||", w: 1440, h: 900, t: 0, b: "2fdff7d7", s: 29700000 }, e: [[0, "pv", "/", "land", "", 1440], [2.1, "clk", "k:tour-visuals@words", 1, 100, 200, "m"], [3, "arm", "map", "mould", "chance"]], ...over });
const post = (b, o = {}) => call("/_m/e", { method: "POST", body: typeof b === "string" ? b : JSON.stringify(b), ...o, headers: { origin: SITE, ...o.headers } });
const all = () => db.prepare("SELECT * FROM batches").all();
const wipe = () => db.exec("DELETE FROM batches");
const script = async (o) => (await (await call("/_m/t.js", o)).text());

test("the script goes only to people who may be measured", async () => {
  assert.equal(await script(), "TRACKER");
  for (const country of ["DE", "FR", "IE", "NO", "GB", "XX", "T1"]) assert.equal(await script({ cf: { country } }), "", country);
  assert.equal(await script({ cf: {} }), "");
  assert.equal(await script({ headers: { "sec-gpc": "1" } }), "");
  assert.equal(await script({ headers: { dnt: "1" } }), "");
  assert.equal(await script({ headers: { cookie: "a=1; npjm-measure=off" } }), "");
  for (const ua of ["Googlebot/2.1", "Mozilla/5.0 HeadlessChrome/140", "facebookexternalhit/1.1", "curl/8", "GPTBot/1.0"]) assert.equal(await script({ headers: { "user-agent": ua } }), "", ua);
  for (const ua of [IPHONE, "Mozilla/5.0 (iPhone) AppleWebKit Mobile [Pinterest/iOS]"]) assert.equal(await script({ headers: { "user-agent": ua } }), "TRACKER", ua);
});

test("a batch is stored once, even if it arrives twice", async () => {
  wipe(); await post(batch()); await post(batch()); await post(batch({ n: 1, c: undefined }));
  const rows = all(); assert.equal(rows.length, 2);
  const about = JSON.parse(rows[0].about); assert.deepEqual([about.c, about.d, about.r, about.w], ["AU", "desktop", "instagram.com", 1440]);
  assert.equal(rows[1].about, null); assert.equal(JSON.parse(rows[0].rows).length, 3);
});

test("phones and in-app browsers are recognised, browser strings are not kept", async () => {
  wipe(); await post(batch(), { headers: { "user-agent": IPHONE } });
  const [r] = all(), a = JSON.parse(r.about); assert.equal(a.d, "phone"); assert.equal(a.a, "instagram"); assert.ok(!JSON.stringify(r).includes("Mozilla"));
});

test("nothing is stored for people who are not measured, or from other sites", async () => {
  wipe();
  await post(batch(), { cf: { country: "DE" } }); await post(batch(), { headers: { cookie: "npjm-measure=off" } });
  await post(batch(), { headers: { origin: "https://elsewhere.com" } }); await post(batch(), { headers: { "user-agent": "Googlebot/2.1" } });
  assert.equal(all().length, 0);
});

test("anything unexpected is dropped", async () => {
  wipe();
  assert.equal((await post("not json")).status, 400); assert.equal((await post(batch({ v: "x" }))).status, 400); assert.equal((await post("x".repeat(80_000))).status, 413);
  await post(batch({ c: { r: "someone@mail.com", u: "a@b.com||" }, e: [[1, "cpy", "me@home.com"], [1, "zzz", "?"], [1, "pv", "<script>"], ["1", "pv", "/"], [2, "cpy", "email"]] }));
  const [r] = all(); assert.deepEqual(JSON.parse(r.rows), [[2, "cpy", "email"]]); assert.ok(!r.about.includes("@"));
});

test("the off and on links", async () => {
  const off = await call("/_m/off"); assert.equal(off.status, 302); assert.match(off.headers.get("set-cookie"), /npjm-measure=off; Max-Age=34560000.*Secure/); assert.equal(off.headers.get("location"), "/privacy/#measuring");
  assert.match((await call("/_m/on")).headers.get("set-cookie"), /Max-Age=0/);
  assert.deepEqual(await (await call("/_m/state", { headers: { cookie: "npjm-measure=off" } })).json(), { why: "off" });
  assert.deepEqual(await (await call("/_m/state", { cf: { country: "FR" } })).json(), { why: "region" });
});

test("visits older than 90 days are deleted", async () => {
  wipe(); const put = db.prepare("INSERT INTO batches VALUES (?, 'abcdef', 0, date('now', ?), null, '[]')"); put.run("old", "-91 days"); put.run("new", "-89 days");
  await worker.scheduled({}, env); assert.deepEqual(all().map((r) => r.visit), ["new"]);
});

test("a batch is kept even if the visitor leaves before it has been read", async () => {
  wipe(); let promised = null;
  const req = new Request(SITE + "/_m/e", { method: "POST", body: JSON.stringify(batch()), headers: { "user-agent": CHROME, origin: SITE } }); Object.defineProperty(req, "cf", { value: { country: "AU" } });
  worker.fetch(req, env, { waitUntil: (p) => { promised = p; } }).catch(() => {});
  assert.ok(promised, "promised at once, not after reading"); await promised; assert.equal(all().length, 1);
});
