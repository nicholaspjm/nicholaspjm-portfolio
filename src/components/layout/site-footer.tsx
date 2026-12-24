import Link from "next/link";
import { Views } from "./views";
import { site } from "@/content/site";

/** Contact, and the small print. */
export function SiteFooter() {
  return (
    <footer className="foot-nav">
      <p>
        <a href={`mailto:${site.email}`}>{site.email}</a>
        {site.social.map((s) => (
          <a key={s.href} href={s.href} target="_blank" rel="noreferrer">
            {s.label.toLowerCase()}
          </a>
        ))}
      </p>
      <p>
        <Views />
        <Link href="/privacy/">privacy</Link>
      </p>
    </footer>
  );
}
