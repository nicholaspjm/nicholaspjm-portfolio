import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getAllProjectSlugs,
  getProjectBySlug,
  getProjectNeighbors,
} from "@/lib/projects";
import { Blocks } from "@/components/content/block-renderer";
import { workBySlug, wordsOf } from "@/content/works";
import { related } from "@/components/index-view/data";
import { WorkCell } from "@/components/index-view/work-cell";
import { ProjectGallery } from "@/components/ui/project-gallery";
import { Editable } from "@/components/ui/editable";
import {
  ProjectSchema,
  BreadcrumbSchema,
} from "@/components/layout/structured-data";
import { pageMeta, projectOgImage, projectStill } from "@/lib/seo";
import { site } from "@/content/site";

export function generateStaticParams() {
  return getAllProjectSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata(
  props: PageProps<"/work/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const project = getProjectBySlug(slug);
  if (!project) return {};
  // Works that lead with a YouTube embed or a clip carry no still to crop,
  // so they fall back to the site card rather than shipping a broken image.
  const still = projectStill(project);
  return pageMeta({
    title: project.title,
    description: project.summary,
    path: `/work/${slug}/`,
    image: still ? projectOgImage(slug) : undefined,
  });
}

export default async function ProjectPage(props: PageProps<"/work/[slug]">) {
  const { slug } = await props.params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();
  const { prev, next } = getProjectNeighbors(slug);

  // YouTube videos render inside the gallery (resizable, reorderable, like any
  // image), so drop embed blocks that would show the same video twice.
  const galleryYt = (project.images ?? [])
    .map((im) => im.youtube)
    .filter((id): id is string => Boolean(id));
  const blocks = project.blocks.filter(
    (b) => !(b.kind === "embed" && galleryYt.some((id) => b.url.includes(id))),
  );
  const mediaBlocks = blocks.filter((b) => b.kind !== "text");
  // while the write-up waits, a list of dates or places under its own heading still counts as details
  let textBlocks = blocks.filter((b) => b.kind === "text" && (!project.soon || b.heading));

  // Many pages open their longer text with a fuller version of the summary.
  // Showing both reads as the same sentence twice, so when the first
  // paragraph covers the summary, it replaces it instead.
  const words = (t: string) =>
    new Set(t.toLowerCase().replace(/<[^>]+>/g, "").match(/[a-z0-9']+/g) ?? []);
  const sumWords = words(project.summary);
  const firstPara =
    textBlocks[0]?.kind === "text" ? textBlocks[0].paragraphs[0] : undefined;
  const covered =
    !project.soon &&
    firstPara !== undefined &&
    sumWords.size > 0 &&
    [...sumWords].filter((w) => words(firstPara).has(w)).length / sumWords.size >= 0.6;
  if (covered && textBlocks[0].kind === "text") {
    const [, ...rest] = textBlocks[0].paragraphs;
    textBlocks = [
      ...(rest.length ? [{ ...textBlocks[0], paragraphs: rest }] : []),
      ...textBlocks.slice(1),
    ];
  }
  // The role belongs with the credits, and only once.
  const showRole =
    project.role &&
    !(project.credits ?? []).some((c) =>
      c.toLowerCase().includes(project.role!.toLowerCase()),
    );

  const work = workBySlug(slug);
  // who it was for is already in its name
  const filed = work ? wordsOf(work.id).filter((w) => !work.name.startsWith(w.name)) : [];
  const more = work ? related(work.id, 3) : [];

  return (
    <article className="project">
      <ProjectSchema project={project} />
      <BreadcrumbSchema title={project.title} slug={project.slug} />

      {/* Words on the left and pictures on the right, as on the front page, so
          the first picture is on screen beside the first sentence. */}
      <div className="about">
        <Editable id={`work.${project.slug}.title`} as="h1">
          {project.title}
        </Editable>

        <div className="prose">
          {project.soon ? (
            <p className="soon">Write-up coming soon</p>
          ) : covered ? (
            <p dangerouslySetInnerHTML={{ __html: firstPara! }} />
          ) : (
            <p>
              <Editable id={`work.${project.slug}.summary`} as="span">
                {project.summary}
              </Editable>
            </p>
          )}
          {textBlocks.length > 0 && <Blocks blocks={textBlocks} />}
        </div>

        {(project.link || (project.links && project.links.length > 0)) && (
          <p className="links">
            {[...(project.link ? [project.link] : []), ...(project.links ?? [])].map((l) => (
              <a key={l.href} href={l.href} {...(l.href.startsWith("/") ? {} : { target: "_blank", rel: "noopener noreferrer" })}>
                {l.label.toLowerCase()}
              </a>
            ))}
          </p>
        )}

        {/* One line per credit. Each line edits in the studio. */}
        <div className="credits">
          <Editable id={`meta.${project.slug}.date`} as="p">
            {project.date ?? project.year}
          </Editable>
          {(project.credits ?? []).map((c, i) => (
            <Editable key={i} id={`meta.${project.slug}.credit${i}`} as="p">
              {c}
            </Editable>
          ))}
          {showRole && (
            <Editable id={`work.${project.slug}.role`} as="p">
              {project.role!}
            </Editable>
          )}
          {project.tags && project.tags.length > 0 && (
            <Editable id={`meta.${project.slug}.tools`} as="p">
              {project.tags.join(", ")}
            </Editable>
          )}
        </div>

        {/* The words this work is filed under: each opens the front page with
            everything else that shares it. */}
        {filed.length > 0 && (
          <ul className="filed" aria-label="Filed under">
            {filed.map((w) => (
              <li key={w.id}>
                <Link href={`/#${w.id}`} prefetch={false}>
                  {w.name}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="media">
        <Blocks blocks={mediaBlocks} />
        {project.images && project.images.length > 0 && (
          <ProjectGallery
            slug={project.slug}
            images={project.images}
            title={project.title}
          />
        )}
        {/* the same plate it has on the front page */}
        {mediaBlocks.length === 0 && !project.images?.length && (
          <p className="plate no-picture">
            <span>{project.title}</span>
            <small>Pictures coming soon</small>
          </p>
        )}
        <p className="enquire">
          Enquiries <a href={`mailto:${site.email}?subject=${encodeURIComponent(project.title)}`}>{site.email}</a>
        </p>
      </div>

      {more.length > 0 ? (
        <section className="more-work">
          <h2>Related work</h2>
          <div className="grid">
            {more.map((w) => (
              <WorkCell key={w.id} work={w} />
            ))}
          </div>
        </section>
      ) : (
        <nav className="pn" aria-label="More work">
          {prev && <Link href={`/work/${prev.slug}/`}>{prev.title}</Link>}
          {next && <Link href={`/work/${next.slug}/`}>{next.title}</Link>}
        </nav>
      )}
    </article>
  );
}
