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

/** Pictures with strong light and dark, which is what survives being drawn in one colour. */
const pictures = [
  { src: "hybrid-1-0/DSC_8857.jpeg", name: "Hybrid 1.0, 2025" },
  { src: "live-coding/05.jpg", name: "Live audiovisual performance, 2025" },
  { src: "the-xx-festival-tour/IMG_0307.JPG", name: "The xx, 2026" },
  { src: "cat-among-animals/02.jpg", name: "Cat Among Animals, 2025" },
  { src: "a3-festival-2026/01.jpg", name: "A3 Festival, 2026" },
].map((p) => ({ ...p, src: asset(`/images/thumbs/${p.src}`) }));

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
        </section>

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
        </section>

        <GrownPicture pictures={pictures} />
      </div>
    </>
  );
}
