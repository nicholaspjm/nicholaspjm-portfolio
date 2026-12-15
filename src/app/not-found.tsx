import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <div className="leftcol" style={{ paddingTop: "1.2em" }}>
      <h1>
        <span className="extra">404</span>
      </h1>
      <p style={{ marginTop: "0.8em" }}>
        Nothing lives at this address. It may have moved when the site was
        rebuilt.
      </p>
      <p style={{ marginTop: "0.8em", lineHeight: 1.7 }}>
        <Link href="/">index →</Link>
        <br />
        <Link href="/work">list of every work →</Link>
        <br />
        <Link href="/visual">visual view →</Link>
        <br />
        <a href={`mailto:${site.email}`}>{site.email}</a>
      </p>
    </div>
  );
}
