import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { tools, type Tool } from "@/content/tools";

export const metadata: Metadata = pageMeta({
  title: "TouchDesigner tools & software to download",
  description:
    "Public tools by Nicholas Marriott: TouchDesigner components for datamoshing, colour palettes, woven type and notes, and software for live-coding stage lighting and blob tracking.",
  path: "/tools/",
});

/** An installer, where there is one, is the download; then GitHub is only the code. */
const where = (l: Tool["links"][number], t: Tool) =>
  l.label === "open" ? "Open in the browser"
  : l.label === "download" ? "Download the app"
  : l.label === "patreon" ? "Download on Patreon"
  : t.links.some((o) => o.label === "download") ? "Code on GitHub" : "Download on GitHub";

function Rows({ list }: { list: Tool[] }) {
  return (
    <ul className="work-rows tool-rows">
      {list.map((t) => (
        <li key={t.name}>
          <b>{t.name}</b>
          <span className="sum">
            {t.summary}
          </span>
          <span className="get">
            {[...t.links].sort((a, b) => Number(a.label === "github") - Number(b.label === "github")).map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
                {where(l, t)}
              </a>
            ))}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** All of the text is in src/content/tools.ts. */
export default function ToolsPage() {
  const td = tools.filter((t) => t.stack.includes("TouchDesigner"));
  return (
    <>
      <h1>Download tools</h1>
      <p>Things I&rsquo;ve made for my own work and released for other people to use. New ones go up on <a href="https://www.patreon.com/PJCreations" target="_blank" rel="noopener noreferrer">Patreon</a> and <a href="https://github.com/nicholaspjm" target="_blank" rel="noopener noreferrer">GitHub</a>.</p>
      <h2>For TouchDesigner</h2>
      <Rows list={td} />
      <h2>Other software</h2>
      <Rows list={tools.filter((t) => !td.includes(t))} />
    </>
  );
}
