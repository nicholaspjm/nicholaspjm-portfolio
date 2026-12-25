"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { asset } from "@/lib/asset";
import { ytEmbed } from "@/lib/yt";
import { imageDims, videoDims, videoPosters } from "@/content/project-images";
import { editableText } from "@/content/editable-text";
import { isEditorEnabled, getEditMode, subscribe } from "@/lib/edit-store";
import type { RowImage } from "./image-row";

type Size = "S" | "M" | "L";
const SIZES: Size[] = ["S", "M", "L"];
const DEFAULT_SIZE: Size = "M";

/** Stable identity for an image/clip: its filename. */
function keyOf(img: RowImage): string {
  const p = img.src ?? img.video ?? img.youtube ?? "";
  return p.split("/").pop() || p;
}

interface Item {
  img: RowImage;
  key: string;
  size: Size;
  /** its size was picked, so being first does not change it */
  set?: boolean;
}

/** Width over height, so a row of mixed shapes can share one height. */
function ratioOf(img: RowImage): number {
  const d = img.src ? imageDims[img.src] : img.video ? videoDims[img.video] : undefined;
  return d ? Math.round((d[0] / d[1]) * 1000) / 1000 : 16 / 9;
}

/** Parse the saved "key:M,key2:S" config into order + per-key size. */
function parseConfig(raw: string | undefined) {
  const order: string[] = [];
  const sizes: Record<string, Size> = {};
  if (raw) {
    for (const part of raw.split(",")) {
      const [k, s] = part.split(":");
      if (!k) continue;
      order.push(k);
      if (s === "S" || s === "M" || s === "L") sizes[k] = s;
    }
  }
  return { order, sizes };
}

/**
 * Full-width, wrapping project gallery that shows every image and clip. In the
 * dev editor each item gains reorder (◀ ▶) and size (S/M/L) controls; the
 * resulting order + sizes save to editable-text.json under gallery.<slug> and
 * ride along with the next push. Videos autoplay muted only while on screen.
 */
export function ProjectGallery({
  slug,
  images,
  title,
}: {
  slug: string;
  images: RowImage[];
  title: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const editMode = useSyncExternalStore(subscribe, getEditMode, () => false);

  const initial = useMemo<Item[]>(() => {
    const { order, sizes } = parseConfig(editableText[`gallery.${slug}`]);
    const byKey = new Map(images.map((im) => [keyOf(im), im]));
    const out: Item[] = [];
    const seen = new Set<string>();
    // saved order first...
    for (const k of order) {
      const img = byKey.get(k);
      if (img && !seen.has(k)) {
        out.push({ img, key: k, size: sizes[k] ?? DEFAULT_SIZE, set: k in sizes });
        seen.add(k);
      }
    }
    // ...then anything new dropped into the folder since.
    for (const im of images) {
      const k = keyOf(im);
      if (!seen.has(k)) {
        out.push({ img: im, key: k, size: DEFAULT_SIZE });
        seen.add(k);
      }
    }
    return out;
  }, [slug, images]);

  const [items, setItems] = useState<Item[]>(initial);
  // Only saved when the user actually rearranged or resized something here.
  const [dirty, setDirty] = useState(false);
  // Click-to-enlarge: the item currently shown in the lightbox.
  const [zoom, setZoom] = useState<Item | null>(null);
  useEffect(() => {
    if (!zoom) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoom(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoom]);

  // Play clips only while on screen so a page full of video stays light.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const vids = [...el.querySelectorAll<HTMLVideoElement>("video.vid")];
    if (vids.length === 0) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const v = e.target as HTMLVideoElement;
          if (e.isIntersecting) void v.play?.().catch(() => {});
          else v.pause?.();
        }
      },
      { threshold: 0.2 },
    );
    vids.forEach((v) => io.observe(v));
    return () => io.disconnect();
    // Re-observe when edit mode toggles in case media elements remount.
  }, [items, editMode]);

  if (items.length === 0) return null;

  const editing = isEditorEnabled && editMode;

  const move = (i: number, d: number) => {
    setDirty(true);
    setItems((prev) => {
      const j = i + d;
      if (j < 0 || j >= prev.length) return prev;
      const next = [...prev];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  };
  const resize = (i: number, s: Size) => {
    setDirty(true);
    setItems((prev) =>
      prev.map((it, idx) => (idx === i ? { ...it, size: s } : it)),
    );
  };

  const serialized = items.map((it) => `${it.key}:${it.size}`).join(",");
  const defaultSerialized = images
    .map((im) => `${keyOf(im)}:${DEFAULT_SIZE}`)
    .join(",");

  // The first *still* gets priority, not item 0: a work that leads with a
  // clip or embed would otherwise lazy-load the image that is actually its
  // largest paint.
  const firstStill = items.findIndex(
    (it) => !it.img.youtube && !it.img.video && it.img.src,
  );

  return (
    <div className="project-gallery" ref={ref}>
      {items.map((it, i) => {
        const img = it.img;
        const alt = img.alt ?? title;
        // Intrinsic size, so the browser reserves the right width before the
        // file arrives (the CSS sets height with width:auto).
        const dims = img.src ? imageDims[img.src] : undefined;
        const media = img.youtube ? (
          <iframe
            className="yt"
            src={ytEmbed(img.youtube, img.start)}
            title={alt}
            loading="lazy"
            allow="autoplay; encrypted-media; picture-in-picture"
          />
        ) : img.video ? (
          <video
            className="vid"
            src={asset(img.video)}
            poster={videoPosters[img.video] ? asset(videoPosters[img.video]) : undefined}
            muted
            loop
            playsInline
            preload="none"
            aria-label={alt}
          />
        ) : img.src ? (
          // The first still is above the fold; load it eagerly with priority
          // so it paints fast, and lazy-load the rest.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={asset(img.src)}
            alt={alt}
            width={dims?.[0]}
            height={dims?.[1]}
            loading={i === firstStill ? "eager" : "lazy"}
            fetchPriority={i === firstStill ? "high" : "auto"}
            decoding="async"
          />
        ) : null;
        const capId = `imgcap.${slug}.${it.key}`;
        const cap = editableText[capId];
        const enlargeable = !editing && Boolean(img.src || img.video);
        return (
          <figure
            key={it.key}
            className={`gallery-item size-${it.size.toLowerCase()}${i === 0 && !it.set && ratioOf(img) > 1.2 ? " lead" : ""}`}
            style={{ "--r": ratioOf(img) } as CSSProperties}
          >
            {enlargeable ? (
              <span
                className="zoomable"
                onClick={() => setZoom(it)}
                title="Click to enlarge"
              >
                {media}
              </span>
            ) : (
              media
            )}
            {editing ? (
              <figcaption
                className="gallery-cap editable-on"
                data-edit-id={capId}
                data-edit-default=""
                contentEditable
                suppressContentEditableWarning
                onInput={(e) =>
                  (e.currentTarget as HTMLElement).setAttribute(
                    "data-edit-dirty",
                    "1",
                  )
                }
              >
                {cap ?? ""}
              </figcaption>
            ) : cap ? (
              <figcaption className="gallery-cap">{cap}</figcaption>
            ) : null}
            {editing && (
              <div className="gallery-ctl">
                <button onClick={() => move(i, -1)} disabled={i === 0} title="Move left">
                  ◀
                </button>
                {SIZES.map((s) => (
                  <button
                    key={s}
                    className={s === it.size ? "on" : ""}
                    onClick={() => resize(i, s)}
                  >
                    {s}
                  </button>
                ))}
                <button
                  onClick={() => move(i, 1)}
                  disabled={i === items.length - 1}
                  title="Move right"
                >
                  ▶
                </button>
              </div>
            )}
          </figure>
        );
      })}
      {editing && (
        <span
          data-edit-id={`gallery.${slug}`}
          data-edit-default={defaultSerialized}
          data-edit-value={serialized}
          data-edit-dirty={dirty ? "1" : undefined}
          hidden
        />
      )}
      {/* Click-to-enlarge lightbox: click anywhere (or Esc) to close. */}
      {zoom && (
        <div
          className="lightbox"
          onClick={() => setZoom(null)}
          role="dialog"
          aria-label={`${title} enlarged`}
        >
          {zoom.img.src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={asset(zoom.img.src)} alt={zoom.img.alt ?? title} />
          ) : zoom.img.video ? (
            <video
              src={asset(zoom.img.video)}
              controls
              autoPlay
              loop
              playsInline
            />
          ) : null}
          <span className="lightbox-hint">click anywhere to close</span>
        </div>
      )}
    </div>
  );
}
