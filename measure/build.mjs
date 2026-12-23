#!/usr/bin/env node
/** tracker.ts -> tracker.txt, the small file the worker sends out. Runs by itself before `wrangler dev` and `wrangler deploy`. */
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const need = createRequire(import.meta.url);
const ts = need("typescript"), { minify } = need("next/dist/compiled/terser");
const here = (f) => fileURLToPath(new URL(f, import.meta.url));

const js = ts.transpileModule(readFileSync(here("tracker.ts"), "utf8"), { compilerOptions: { target: "ES2020", module: "ESNext", removeComments: true } }).outputText;
const { code } = await minify(js, { ecma: 2020, compress: { passes: 3, unsafe_arrows: true }, mangle: true });
writeFileSync(here("tracker.txt"), code);
console.log(`tracker: ${code.length} bytes, ${gzipSync(code).length} compressed`);
