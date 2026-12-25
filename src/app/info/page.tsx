import { Fragment } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/content/site";
import { pageMeta } from "@/lib/seo";
import { asset } from "@/lib/asset";
import { GrownPicture } from "@/components/ui/grown-picture";
import { Editable } from "@/components/ui/editable";
import { ProfilePageSchema } from "@/components/layout/structured-data";

export const metadata: Metadata = pageMeta({
  title: "About & contact, TouchDesigner artist in Melbourne",
  description:
    "About Nicholas Marriott (nicholaspjm): TouchDesigner developer, creative technologist and new media artist based in Naarm / Melbourne. Available for commissions, projection design, installation, teaching and speaking.",
  path: "/info/",
});

/** The artist statement, in the third person. */
const statement = [
  "Nicholas Marriott is a new media artist based in Naarm/Melbourne, working in and with real-time systems, live coding, and emerging digital and physical forms. Their practice explores porous selves, refracted perceptions of identity and gender, and moments of pareidolia, increasingly weaving physical elements into traditionally digital work.",
];

const pictures = [1, 2, 3].map((n) => asset(`/images/about/${n}.jpg`));

export default function InfoPage() {
  return (
    <>
      <ProfilePageSchema />

      <h1>About / contact</h1>

      <div className="info">
        <section>
          <h2>About</h2>
          <p>
            Artist and creative technologist in Naarm / Melbourne, born in
            Aotearoa New Zealand in 1999. Audio-reactive visuals, interactive
            installations and motion for touring artists, brands and cultural
            institutions.
          </p>
          <p>
            Recent work for Avenged Sevenfold, The xx, Nine Inch Nails, Nike,
            Odetari, Ravyn Lenae, Its Murph and smokedope2016.
          </p>
          <p>
            Co-founder of <em>Touch Collective</em>, a creative-technology studio
            and workshop series. Teaches TouchDesigner through workshops, talks
            and tutorials.
          </p>
          <Editable id="availability" as="p">
            Available for commissions, collaborations, teaching, and speaking.
          </Editable>
          <p>
            <Link href="/cv/">CV</Link>
          </p>
          <h2 className="statement">Statement</h2>
          {statement.map((p) => (
            <p key={p} className="statement">{p}</p>
          ))}
        </section>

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
                    {soc.label === "Patreon" ? "PJCreations" : "@nicholaspjm"}
                  </a>
                </dd>
              </Fragment>
            ))}
            <dt>Based in</dt>
            <dd>Naarm / Melbourne, Australia</dd>
          </dl>
          <h2>Website</h2>
          <p>
            Designed and developed by Nicholas Marriott, in Next.js and
            TypeScript. The maps are drawn in code, and the organic map follows
            the way slime mould grows.
          </p>
        </section>

        <GrownPicture pictures={pictures} of={site.name} />
      </div>
    </>
  );
}
