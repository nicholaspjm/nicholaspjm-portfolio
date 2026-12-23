import { Fragment } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/content/site";
import { pageMeta } from "@/lib/seo";
import { Editable } from "@/components/ui/editable";
import { ProfilePageSchema } from "@/components/layout/structured-data";

export const metadata: Metadata = pageMeta({
  title: "About & contact, TouchDesigner artist in Melbourne",
  description:
    "About Nicholas Marriott (nicholaspjm): TouchDesigner developer, creative technologist and new media artist based in Naarm / Melbourne. Available for commissions, projection design, installation, teaching and speaking.",
  path: "/info/",
});

/** Each opens the front page with the work of that kind. */
const services = [
  ["Tour visuals", "tour-visuals"],
  ["Festival stage visuals", "festival-stage-visuals"],
  ["Lighting design", "lighting-design"],
  ["Music video visuals and VFX", "music-video-visuals"],
  ["Installations and interactive art", "installation-design"],
  ["App and web development", "app-development"],
  ["TouchDesigner workshops and talks", "workshops-and-talks"],
];

export default function InfoPage() {
  return (
    <>
      <ProfilePageSchema />

      <h1>Info and contact</h1>

      <div className="info">
        <section>
          <h2>Contact</h2>
          <p className="mail">
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </p>
          <dl>
            <dt>Phone</dt>
            <dd>
              <a href="tel:+61480748953">+61 480 748 953</a>
            </dd>
            {site.social.map((soc) => (
              <Fragment key={soc.href}>
                <dt>{soc.label}</dt>
                <dd>
                  <a href={soc.href} target="_blank" rel="noreferrer">
                    @nicholaspjm
                  </a>
                </dd>
              </Fragment>
            ))}
            <dt>Based in</dt>
            <dd>Naarm / Melbourne, Australia</dd>
          </dl>
          <h2>Available for</h2>
          <ul>
            {services.map(([name, word]) => (
              <li key={word}>
                <Link href={`/#${word}`}>{name}</Link>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2>About</h2>
          <Editable id="info.about.p1" as="p" >
            I&rsquo;m an artist and creative technologist based in Naarm / Melbourne, b.
            1999 in Aotearoa New Zealand. My practice works across audio-reactive
            visuals, interactive installation, and motion, building real-time
            systems for touring artists, brands, and cultural institutions.
          </Editable>
          <p>
            Recent work includes visuals for Avenged Sevenfold, The xx, Nine Inch
            Nails, Nike, Odetari, Ravyn Lenae, Its Murph and smokedope2016. I&rsquo;m a co-founder of{" "}
            <em>Touch Collective</em>, a creative-technology studio and workshop
            series, and I teach TouchDesigner through workshops, talks, and
            published tutorials.
          </p>
          <p>
            I&rsquo;m available for commissions, art direction, teaching, and
            speaking. A full record of projects, performances, awards, and press
            is on the <Link href="/cv">CV</Link>.
          </p>
        </section>
      </div>
    </>
  );
}
