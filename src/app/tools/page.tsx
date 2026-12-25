import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { asset } from "@/lib/asset";
import { tools, type Tool } from "@/content/tools";
import { topics } from "@/content/tutorials";
import { ToolDesk } from "@/components/ui/tool-desk";
import { Videos } from "@/components/ui/videos";
import { byId, urlOf } from "@/components/index-view/data";

export const metadata: Metadata = pageMeta({
  title: "TouchDesigner tools & tutorials",
  description:
    "TouchDesigner tools and tutorials by Nicholas Marriott (nicholaspjm): components and software to download, and videos on point clouds, particles, blob tracking, hand tracking and datamosh.",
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

const out = { target: "_blank", rel: "noopener noreferrer" };

/**
 * The tools, then the tutorials by technique. Each technique has an address,
 * /tools/#point-clouds and so on, for a video's description to link to. The
 * text is in src/content/tools.ts and tutorials.ts.
 */
export default function ToolsPage() {
  const td = tools.filter((t) => t.stack.includes("TouchDesigner"));
  const list = [...td, ...tools.filter((t) => !td.includes(t))];
  return (
    <>
      <h1>Tools and tutorials</h1>
      <p className="sort-row desk-note">
        <a href="#tools">Tools</a>
        <a href="#tutorials">Tutorials</a>
        <a href="https://www.patreon.com/PJCreations" {...out}>Project files on Patreon</a>
        <a href="https://github.com/nicholaspjm" {...out}>Code on GitHub</a>
      </p>
      <div id="tools">
      <ToolDesk tools={list.map((t) => ({ name: t.name, picture: t.picture ? asset(`/images/${t.picture.src}`) : null, shape: t.picture?.shape ?? 1.5, group: td.includes(t) ? "TouchDesigner" : "Software", row: <Row t={t} /> }))} />
      </div>

      <h2 className="part" id="tutorials">Tutorials</h2>
      <p className="sort-row">
        {topics.map((t) => <a key={t.id} href={`#${t.id}`}>{t.title}</a>)}
        <a href="https://youtube.com/@nicholaspjm" {...out}>All on YouTube</a>
      </p>
      <div className="topics">
        {topics.map((t) => (
          <section key={t.id} id={t.id}>
            <div className="about-topic">
              <h3>{t.title}</h3>
              {t.tools && (
                <p>
                  <i>Tools</i>
                  {tools.filter((x) => t.tools!.includes(x.name)).map((x) => <a key={x.name} href={x.links[0].href} {...out}>{x.name}</a>)}
                </p>
              )}
              {t.works && (
                <p>
                  <i>Related work</i>
                  {t.works.map((id) => <Link key={id} href={urlOf(byId[id])}>{byId[id].name}</Link>)}
                </p>
              )}
            </div>
            <Videos list={t.videos} />
          </section>
        ))}
      </div>
    </>
  );
}
