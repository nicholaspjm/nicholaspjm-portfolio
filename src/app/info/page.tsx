import { Fragment } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { inTheWorks } from "@/content/in-the-works";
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

export default function InfoPage() {
  return (
    <>
      <ProfilePageSchema />

      <h1>Info / contact</h1>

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
          <h2>Downloads</h2>
          <p>
            <Link href="/tools/">Public tools</Link>, for TouchDesigner and the browser
          </p>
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
            A full record of projects, performances, awards, and press is on
            the <Link href="/cv">CV</Link>.
          </p>

          <h2>Now</h2>
          <Editable id="now.statement" as="p">
            Seeking experimentation and collaborative artistic exploration
            through the use of real-time technology.
          </Editable>
          <Editable id="availability" as="p">
            Available for commissions, collaborations, teaching, and speaking.
          </Editable>

          <h2>In the works</h2>
          <ul>
            {inTheWorks.map((w) => (
              <li key={w.title}>
                {w.title}
                {w.detail && <span className="soft"> {w.detail.replace(/\.$/, "")}</span>}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
