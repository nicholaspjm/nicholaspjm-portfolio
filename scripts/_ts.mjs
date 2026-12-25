/** Lets a script import the site's own .ts files: finds the ending, the "@/" paths and the JSON beside them. */
import { registerHooks } from "node:module";
const src = new URL("../src/", import.meta.url).href;
registerHooks({
  resolve(name, from, next) {
    let to = name.startsWith("@/") ? src + name.slice(2) : name;
    if (/^(\.\.?\/|file:)/.test(to) && !/\.\w+$/.test(to)) to += ".ts";
    const found = next(to, from);
    return found.url.endsWith(".json") ? { ...found, format: "json", importAttributes: { type: "json" } } : found;
  },
});
