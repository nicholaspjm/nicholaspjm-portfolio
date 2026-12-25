/* eslint-disable @next/next/no-img-element */
import type { Work } from "@/content/works";
import { strip, urlOf, yearOf } from "./data";
import { WorkLink } from "./work-link";

/** A work as a picture with its name, role and one sentence under it. */
export function WorkCell({ work, size = "", of = work.id }: { work: Work; size?: string; /** the work it answers for in the figure and the ring */ of?: string }) {
  const src = work.still && strip(work.id, 720);
  return (
    <WorkLink href={urlOf(work)} data-id={of} className={`cell ${src ? size : "text"}`}>
      {src && (
        <span className={work.whole ? "shot whole" : "shot"}>
          <img src={src} srcSet={`${src} 720w, ${strip(work.id, 1440)} 1440w`} sizes={`(max-width: 899px) 100vw, ${size === "large" ? 660 : size === "half" ? 500 : 330}px`} alt={`${work.name}: ${work.role.toLowerCase()}`} loading="lazy" decoding="async" />
        </span>
      )}
      <b>{work.name}</b>
      <i>
        {work.role}, {yearOf(work)}
      </i>
      {work.text && <span>{work.text}</span>}
    </WorkLink>
  );
}
