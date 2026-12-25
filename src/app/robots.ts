import type { MetadataRoute } from "next";
import { site } from "@/content/site";

// `output: "export"` builds these as files, and Next requires route handlers
// to say so explicitly rather than inferring it.
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    // Cloudflare's own addresses. It adds hidden links to one of them as a trap for
    // bots, which only ever gets a 404, and nothing here can answer or redirect it.
    rules: { userAgent: "*", allow: "/", disallow: "/cdn-cgi/" },
    sitemap: new URL("/sitemap.xml", site.url).href,
  };
}
