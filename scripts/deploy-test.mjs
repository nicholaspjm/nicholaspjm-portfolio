/**
 * Puts the last build on the test address (wrangler.test.jsonc), with a header
 * that keeps it out of search engines and nothing held in the browser's cache.
 */
import { execFileSync } from "node:child_process";
import { cpSync, readFileSync, rmSync, writeFileSync } from "node:fs";

rmSync("out-test", { recursive: true, force: true });
cpSync("out", "out-test", { recursive: true });
const headers = readFileSync("out-test/_headers", "utf8").replaceAll("max-age=86400", "max-age=0, must-revalidate");
writeFileSync("out-test/_headers", headers.replace("  X-Content-Type-Options: nosniff\n", "  X-Content-Type-Options: nosniff\n  X-Robots-Tag: noindex, nofollow\n"));
execFileSync("npx", ["wrangler", "deploy", "--config", "wrangler.test.jsonc"], { stdio: "inherit" });
