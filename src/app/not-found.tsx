import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <div>
      <h1>Page not found</h1>
      <p>
        Nothing lives at this address. It may have moved when the site was
        rebuilt.
      </p>
      <p>
        <Link href="/">front page</Link>
        <br />
        <Link href="/work">everything as a list</Link>
        <br />
        <Link href="/visual">every image</Link>
        <br />
        <a href={`mailto:${site.email}`}>{site.email}</a>
      </p>
    </div>
  );
}
