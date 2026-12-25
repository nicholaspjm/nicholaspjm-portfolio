import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { MapView } from "@/components/index-view/index-view";

export const metadata: Metadata = pageMeta({
  title: "Map of work in TouchDesigner, live visuals & installation",
  description:
    "How the work of Nicholas Marriott connects: tour and festival visuals, music video visuals, installations, performance and software, drawn around TouchDesigner and the techniques they share.",
  path: "/map/",
  image: "/og-map.png",
});

export default function MapPage() {
  return (
    <>
      <h1 className="sr-only">Map of work by Nicholas Marriott</h1>
      <MapView />
    </>
  );
}
