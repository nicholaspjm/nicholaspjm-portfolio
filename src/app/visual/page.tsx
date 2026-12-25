import type { Metadata } from "next";
import { interleave } from "@/lib/interleave";
import { getListedProjects } from "@/lib/projects";
import { VisualField, type VisualItem } from "@/components/ui/visual-field";
import { Views } from "@/components/layout/views";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Visual index of every image",
  description:
    "Every image from every project in one scattered field: projection, installation and live-visual work by Nicholas Marriott. Click through to the work.",
  path: "/visual/",
});

export default function VisualPage() {
  // Everything a work carries: photos, gifs, local clips, YouTube embeds.
  // One list per work, then round-robined, so a project's images are spread
  // through the field instead of sitting together in a block.
  const items: VisualItem[] = interleave(
    // pictures of the work, not of screens: the software is in the list
    getListedProjects().filter((p) => p.section !== "software").map((p) =>
      (p.images ?? [])
        .filter((img) => img.src || img.video || img.youtube)
        .map((img) => ({
          src: img.src,
          video: img.video,
          youtube: img.youtube,
          start: img.start,
          slug: p.slug,
          title: p.title,
          year: p.year,
        })),
    ),
  );

  return (
    <>
      <h1 className="all-work">All work <Views now="images" /></h1>
      <VisualField items={items} />
    </>
  );
}
