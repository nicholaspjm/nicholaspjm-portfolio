import type { Metadata } from "next";
import { site } from "@/content/site";
import { pageMeta } from "@/lib/seo";
import { getListedProjects, getProjectBySlug } from "@/lib/projects";
import { selectedWorks } from "@/content/selected";
import { editableText } from "@/content/editable-text";
import type { Project } from "@/types/content";
import { NavButton } from "@/components/ui/nav-button";
import { NoiseRule } from "@/components/ui/noise";
import { ImageWarmer } from "@/components/ui/image-warmer";
import { Editable } from "@/components/ui/editable";
import { SectionArrange } from "@/components/ui/section-arrange";
import {
  arrange,
  ProjectBlock,
  SectionFoot,
  SeeMore,
} from "@/components/home/blocks";
import {
  PerfList,
  InTheWorksList,
  InTheWorksTeaser,
  ToolsList,
  DevList,
  TeachingList,
  AwardsPressList,
  EducationList,
} from "@/components/home/lists";

export const metadata: Metadata = {
  ...pageMeta({ description: site.tagline, path: "/" }),
  title: {
    // "creative technologist" is what the practice is called; "TouchDesigner"
    // is what people type. 23 of 25 works here are TouchDesigner pieces, so
    // leading with it is the honest description as well as the findable one.
    absolute: "Nicholas Marriott, TouchDesigner & new media artist, Melbourne",
  },
};

export default function Home() {
  const all = getListedProjects();
  // Base lists keep every project (the arrange panel needs hidden ones too);
  // the rendered lists apply the saved order and drop the hidden.
  const commissionedBase = all.filter(
    (p) => (p.section ?? "commissioned") === "commissioned",
  );
  const installationsBase = all.filter((p) => p.section === "installation");
  const explorationsBase = all.filter((p) => p.section === "sketch");
  // Curated highlight reel, hand-ordered in src/content/selected.ts.
  const selectedBase = selectedWorks
    .map((slug) => getProjectBySlug(slug))
    .filter((p): p is Project => Boolean(p));

  const commissioned = arrange(commissionedBase, "commissioned");
  const installations = arrange(installationsBase, "installation");
  const explorations = arrange(explorationsBase, "sketch");
  const selected = arrange(selectedBase, "selected");
  // Works already shown under selected works. On a phone they are dropped
  // from their own section further down, which otherwise repeats them.
  const selSlugs = new Set(selected.map((p) => p.slug));
  // On a phone the sections below selected works are also text-only lists:
  // selected works carries the pictures, the sections are for scanning.
  const sectionBlock = (p: Project) => (
    <div
      key={p.slug}
      className={selSlugs.has(p.slug) ? "sec-item dup-sel" : "sec-item"}
    >
      <ProjectBlock context="section" p={p} />
    </div>
  );

  const arrItems = (l: Project[]) =>
    l.map((p) => ({
      slug: p.slug,
      title: editableText[`work.${p.slug}.title`] ?? p.title,
    }));

  const rich = (
    <div className="leftcol">
      {/* The name is the visible title; the rest of the heading is for search
          engines and screen readers, carrying the terms the practice should
          be found by. */}
      <ImageWarmer />
      <h1 className="namemark">
        <span className="extra">Nicholas Marriott</span>{" "}
        <span className="namemark-handle">(nicholaspjm)</span>
        <span className="sr-only">
          , TouchDesigner, projection and new media artist in Naarm / Melbourne
        </span>
      </h1>

      {/* INTRO: first person --------------------------------------------- */}
      <Editable id="intro.line1" as="p">
        I&rsquo;m a designer and technologist working across audio-reactive
        visuals, interactive installation, and real-time systems, based in Naarm
        / Melbourne.
      </Editable>

      <Editable id="intro.line2" as="p" style={{ marginTop: "0.8em" }}>
        My practice sits between software engineering and live performance,
        building responsive systems for touring artists, brands, and cultural
        institutions. Recent work spans stage and festival visual design,
        music-video VFX, and interactive installation.
      </Editable>

      <p style={{ marginTop: "1.2em", lineHeight: 1.7 }}>
        <a href={`mailto:${site.email}`}>{site.email}</a>
        <br />
        <a href="https://instagram.com/nicholaspjm" target="_blank" rel="noreferrer">
          instagram
        </a>
        <br />
        <a href="https://youtube.com/@nicholaspjm" target="_blank" rel="noreferrer">
          youtube
        </a>
        <br />
        <a href="https://github.com/nicholaspjm" target="_blank" rel="noreferrer">
          github
        </a>
      </p>

      <div className="spacer-v" aria-hidden />

      {/* SELECTED WORKS: curated, hand-ordered highlights ---------------- */}
      <p style={{ marginTop: "1.4em" }}>
        <Editable id="label.selected" as="span" className="extra">
          selected works
        </Editable>
      </p>
      <InTheWorksTeaser />
      <SectionArrange sectionKey="selected" items={arrItems(selectedBase)} />
      {selected.map((p, i) => (
        <ProjectBlock
          key={`sel-${p.slug}`}
          context="selected"
          p={p}
          eager={i === 0}
        />
      ))}
      <SeeMore label="see all work" />

      {/* NOW ------------------------------------------------------------- */}
      <p className="atm-mark" style={{ marginTop: "2.4em" }}>
        now
      </p>
      <Editable
        id="now.statement"
        as="p"
        style={{ marginTop: "0.4em", maxWidth: "52ch" }}
      >
        Seeking experimentation and collaborative artistic exploration through
        the use of real-time technology.
      </Editable>

      <p className="callout" style={{ marginTop: "1.2em" }}>
        <Editable id="availability" as="span">
          Available for commissions, collaborations, teaching, and speaking.
        </Editable>{" "}
        Enquiries: <a href={`mailto:${site.email}`}>{site.email}</a>.
      </p>


      <NoiseRule />

      {/* VISUAL (commissioned work) --------------------------------------- */}
      <p style={{ marginTop: "1.4em" }}>
        <Editable id="label.commissions" as="span" className="extra">
          visual
        </Editable>
      </p>
      <SectionArrange
        sectionKey="commissioned"
        items={arrItems(commissionedBase)}
      />
      {commissioned.map(sectionBlock)}
      <SectionFoot id="foot.visual">
        Further commissions and collaborations include work with MTLA Studio,
        1080p Studios, Phase 3 Concepts, and Lyrical Lemonade.
      </SectionFoot>
      <SeeMore href="/work?section=visual" label="see all visual work" />

      <NoiseRule />

      {/* INSTALLATION & PERFORMANCE -------------------------------------- */}
      <p>
        <Editable id="label.installation" as="span" className="extra">
          installation &amp; performance
        </Editable>
      </p>
      <SectionArrange
        sectionKey="installation"
        items={arrItems(installationsBase)}
      />
      {installations.map(sectionBlock)}
      <PerfList />
      <SectionFoot id="foot.installation">
        Work has also been presented at Concordia, Pythia, Atmos, Thread, Step
        Count, Mach1, 1800Play, TOPIA, Ode, and Order Up.
      </SectionFoot>
      <SeeMore href="/work?section=installation" label="see all installation & performance" />
      <SeeMore href="/log" label="full gig log, including the small ones" />

      <NoiseRule char="/" />

      {/* PERSONAL EXPLORATIONS -------------------------------------------- */}
      <p>
        <Editable id="label.sketches" as="span" className="extra">
          personal explorations
        </Editable>
      </p>
      <SectionArrange sectionKey="sketch" items={arrItems(explorationsBase)} />
      {explorations.map(sectionBlock)}
      {/* /sketches had been reachable only from the old /info header. Folding
          the headers into one left it with no inbound link at all, so this
          section points at it, which is where it belonged anyway. */}
      <SeeMore href="/sketches" />

      <NoiseRule />

      {/* IN THE WORKS: done but not yet written up ------------------------ */}
      <p id="in-the-works" style={{ scrollMarginTop: "2em" }}>
        <Editable id="label.inTheWorks" as="span" className="extra">
          in the works
        </Editable>
      </p>
      <InTheWorksList />

      <NoiseRule />

      {/* DEVELOPER: apps, sites and web tools ---------------------------- */}
      <p id="developer">
        <Editable id="label.developer" as="span" className="extra">
          developer
        </Editable>
      </p>
      <DevList />

      <NoiseRule />

      {/* TOOLS: each row clickable to its repo --------------------------- */}
      <p id="tools">
        <Editable id="label.tools" as="span" className="extra">
          public tools
        </Editable>
      </p>
      <ToolsList />

      {/* TEACHING (no dividers from here down; bold headings separate) ---- */}
      <p style={{ marginTop: "2.2em" }}>
        <Editable id="label.teaching" as="span" className="static-label">
          teaching and talks
        </Editable>
      </p>
      <TeachingList />
      <SeeMore href="/cv" />
      <p style={{ marginTop: "0.5em" }}>
        <NavButton href="https://youtube.com/@nicholaspjm" external>
          youtube
        </NavButton>
      </p>

      {/* AWARDS & PRESS ---------------------------------------------------- */}
      <p style={{ marginTop: "2.2em" }}>
        <Editable id="label.awards" as="span" className="static-label">
          awards &amp; press
        </Editable>
      </p>
      <AwardsPressList />
      <SectionFoot id="foot.awards">
        Selected recognition and coverage shown here; further features and
        interviews are catalogued alongside the practice history.
      </SectionFoot>

      <p>
        <br />
      </p>

      {/* EDUCATION ----------------------------------------------------------- */}
      <p>
        <Editable id="label.education" as="span" className="static-label">
          education
        </Editable>
      </p>
      <EducationList />

      <p>
        <br />
      </p>

      {/* FOOTER ---------------------------------------------------------------- */}
      <p className="foot">
        For commissions, collaborations, and press, contact{" "}
        <a href={`mailto:${site.email}`}>{site.email}</a>. &copy;{" "}
        {new Date().getFullYear()} Nicholas Marriott, Naarm / Melbourne.
      </p>
    </div>
  );

  return rich;
}
