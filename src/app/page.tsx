import type { Metadata } from "next";
import { site } from "@/content/site";
import { pageMeta } from "@/lib/seo";
import { IndexView } from "@/components/index-view/index-view";

export const metadata: Metadata = {
  ...pageMeta({ description: site.tagline, path: "/" }),
  title: {
    // "creative technologist" is what the practice is called; "TouchDesigner"
    // is what people type. 23 of 25 works here are TouchDesigner pieces, so
    // leading with it is the honest description as well as the findable one.
    absolute: "Nicholas Marriott, TouchDesigner & new media artist, Melbourne",
  },
};

/** All of the wording and grouping is in src/content/works.ts. */
export default function Home() {
  return (
    <>
      {/* The name is already in the header; this carries the rest of it for
          search engines and screen readers. */}
      <h1 className="sr-only">
        Nicholas Marriott (nicholaspjm), TouchDesigner, projection and new
        media artist in Naarm / Melbourne
      </h1>
      <IndexView />
    </>
  );
}
