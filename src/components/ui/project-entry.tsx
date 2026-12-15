"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { getEditMode, subscribe } from "@/lib/edit-store";
import { Editable } from "./editable";

/**
 * A project entry line (number / title / year / summary). Normally the whole
 * block is a link to the work; while the content editor is in edit mode it
 * renders as a plain div instead so the title and summary can be clicked and
 * edited without following the link. Title/summary are editable and keyed by
 * slug so an edit applies wherever the work is listed.
 */
export function ProjectEntry({
  slug,
  title,
  summary,
  feature = false,
  prev,
  summaryId,
}: {
  slug: string;
  title: string;
  summary: string;
  feature?: boolean;
  prev: string;
  /** Editable key for the text under the title; defaults to the summary. */
  summaryId?: string;
}) {
  const editMode = useSyncExternalStore(subscribe, getEditMode, () => false);
  const cls = feature ? "entry feature" : "entry";

  const inner = (
    <>
      <Editable id={`work.${slug}.title`} as="span" className="ptitle">
        {title}
      </Editable>
      <br />
      <Editable id={summaryId ?? `work.${slug}.summary`} as="span">
        {summary}
      </Editable>
    </>
  );

  if (editMode) return <div className={cls}>{inner}</div>;

  return (
    <Link href={`/work/${slug}`} className={cls} data-prev={prev} data-work={slug}>
      {inner}
    </Link>
  );
}
