/* eslint-disable @next/next/no-img-element */
import type { Work } from "@/content/works";
import { picture, urlOf, yearOf } from "./data";
import { WorkLink } from "./work-link";

/** A work as a picture with its name, role and one sentence under it. */
export function WorkCell({ work, size = "" }: { work: Work; size?: string }) {
  const src = picture(work.wide ?? work.still);
  return (
    <WorkLink href={urlOf(work)} data-id={work.id} className={`cell ${src ? size : "text"}`}>
      {src && (
        <span className={work.whole ? "shot whole" : "shot"}>
          <img src={src} alt={`${work.name}: ${work.role.toLowerCase()}`} loading="lazy" decoding="async" />
        </span>
      )}
      <b>{work.name}</b>
      <i>
        {work.role}, {yearOf(work)}
      </i>
      <span>{work.text}</span>
    </WorkLink>
  );
}
