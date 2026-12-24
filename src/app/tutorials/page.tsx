import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { tools } from "@/content/tools";
import { topics } from "@/content/tutorials";
import { Videos } from "@/components/ui/videos";
import { byId, urlOf } from "@/components/index-view/data";

export const metadata: Metadata = {
  ...pageMeta({
    title: "TouchDesigner tutorials",
    description:
      "TouchDesigner tutorials by Nicholas Marriott (nicholaspjm), by technique: point clouds, particles, blob tracking, hand tracking, slit-scan and datamosh, with the tools for each and related projects.",
    path: "/tutorials/",
  }),
  // A proposal: nothing links here yet. Take this out and add the page to
  // sitemap.ts when it goes in the header.
  robots: { index: false, follow: true },
};

const out = { target: "_blank", rel: "noopener noreferrer" };

export default function TutorialsPage() {
  return (
    <>
      <h1>Tutorials</h1>
      <p className="sort-row">
        {topics.map((t) => <a key={t.id} href={`#${t.id}`}>{t.title}</a>)}
      </p>
      <div className="topics">
        {topics.map((t) => (
          <section key={t.id} id={t.id}>
            <div className="about-topic">
              <h2>{t.title}</h2>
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
      <p className="sort-row">
        <a href="https://youtube.com/@nicholaspjm" {...out}>All videos on YouTube</a>
        <a href="https://www.patreon.com/PJCreations" {...out}>Project files on Patreon</a>
        <Link href="/tools/">My tools</Link>
      </p>
    </>
  );
}
