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

/** Drawn from the artist's own notes and project texts. */
const statement = [
  "I treat the machine as a collaborator. I write the rules, it answers, and the work is what grows between us, live, in front of people.",
  "Many pieces start from biology: slime mould, cell growth, wind moving through an Australian landscape. A tree drawn by a fractal is never quite a tree, and I am interested in that gap. I leave distortion in for the same reason. It is where a system looks imperfect, and so a little human.",
  "On stage I let live code lead, so that a story comes out of movement and changing forms.",
];

const elsewhere = [
  { name: "CueCue, the DJ app", href: "https://cuecuedj.app/" },
  { name: "Abstracted organica, It's Nice That", href: "https://www.itsnicethat.com/articles/the-view-from-naarm-abstracted-organica-graphic-design-160326" },
  { name: "Nine Inch Nails, official video", href: "https://www.youtube.com/watch?v=SnMyroAH0rg" },
];

/** The work being made and performed. Pictures with strong light and dark, which is what survives being drawn in one colour. */
const pictures = [
  { src: "cat-among-animals/IMG_5473.jpg", name: "Cat Among Animals, live at Oddany Gallery, 2025", href: "/work/cat-among-animals/" },
  { src: "pitch-far-from-god/01.jpg", name: "Three-hour set at Pitch Music & Arts, 2025", href: "/work/pitch-far-from-god/" },
  { src: "hybrid-1-0/DSC_8857.jpeg", name: "Hybrid 1.0, 2025", href: "/work/hybrid-1-0/" },
  { src: "live-coding/05.jpg", name: "Live audiovisual performance, 2025", href: "/work/live-coding/" },
  { src: "the-xx-festival-tour/IMG_0307.JPG", name: "The xx, Coachella, 2026", href: "/work/the-xx-festival-tour/" },
  { src: "ryozenji-temple/04.jpg", name: "Ryozenji Temple, Japan, 2026", href: "/work/ryozenji-temple/" },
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
                    {soc.label === "Patreon" ? "PJCreations" : "@nicholaspjm"}
                  </a>
                </dd>
              </Fragment>
            ))}
            <dt>Based in</dt>
            <dd>Naarm / Melbourne, Australia</dd>
          </dl>
          <h2>Elsewhere</h2>
          <ul>
            {elsewhere.map((l) => (
              <li key={l.href}>
                <a href={l.href} target="_blank" rel="noreferrer">{l.name}</a>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Statement</h2>
          {statement.map((p) => (
            <p key={p}>{p}</p>
          ))}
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
