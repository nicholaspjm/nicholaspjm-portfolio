import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { asset } from "@/lib/asset";
import { tools, type Tool } from "@/content/tools";
import { ToolDesk } from "@/components/ui/tool-desk";

export const metadata: Metadata = pageMeta({
  title: "TouchDesigner tools & software to download",
  description:
    "Public tools by Nicholas Marriott: TouchDesigner components for datamoshing, colour palettes, woven type and notes, and software for live-coding stage lighting and blob tracking.",
  path: "/tools/",
});

/** An installer, where there is one, is the download; then GitHub is only the code. */
const where = (l: Tool["links"][number], t: Tool) =>
  l.label === "site" ? "cuecuedj.app"
  : l.label === "app store" ? "Get it on the App Store"
  : l.label === "open" ? "Open in the browser"
  : l.label === "download" ? "Download the app"
  : l.label === "patreon" ? "Download on Patreon"
  : t.links.some((o) => o.label === "download") ? "Code on GitHub" : "Download on GitHub";

function Row({ t }: { t: Tool }) {
  return (
    <>
      <b>{t.name} <small>{t.year}</small></b>
      <span className="sum">{t.summary}</span>
      <span className="get">
        {[...t.links].sort((a, b) => Number(a.label === "github") - Number(b.label === "github")).map((l) => (
          <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
            {where(l, t)}
          </a>
        ))}
      </span>
    </>
  );
}

/** All of the text is in src/content/tools.ts. */
export default function ToolsPage() {
  const td = tools.filter((t) => t.stack.includes("TouchDesigner"));
  const list = [...td, ...tools.filter((t) => !td.includes(t))];
  return (
    <>
      <h1>My tools</h1>
      <p className="desk-note">
        Many of the project files I have made are available on <a href="https://www.patreon.com/PJCreations" target="_blank" rel="noopener noreferrer">Patreon</a>, or as free tutorials on <a href="https://youtube.com/@nicholaspjm" target="_blank" rel="noopener noreferrer">YouTube</a>. The code for the software is on <a href="https://github.com/nicholaspjm" target="_blank" rel="noopener noreferrer">GitHub</a>.
      </p>
      <ToolDesk tools={list.map((t) => ({ name: t.name, uses: t.uses, picture: t.picture ? asset(`/images/${t.picture.src}`) : null, shape: t.picture?.shape ?? 1.5, group: td.includes(t) ? "TouchDesigner" : "Software", row: <Row t={t} /> }))} />
    </>
  );
}
