import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { asset } from "@/lib/asset";
import { tools, type Tool } from "@/content/tools";
import { ToolBench } from "@/components/ui/tool-bench";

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
      <b>{t.name}</b>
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
      <p className="sort-row">
        <a href="https://www.patreon.com/PJCreations" target="_blank" rel="noopener noreferrer">Patreon</a>
        <a href="https://github.com/nicholaspjm" target="_blank" rel="noopener noreferrer">GitHub</a>
      </p>
      <ToolBench
        clip={asset("/videos/projects/its-murph-weightless-tour/hd-20abstract-7-mov.mp4")}
        tools={list.map((t) => ({ name: t.name, trick: t.trick, group: td.includes(t) ? "TouchDesigner" : "Software", row: <Row t={t} /> }))}
      />
    </>
  );
}
