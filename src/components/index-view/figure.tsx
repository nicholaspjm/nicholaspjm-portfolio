"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { mount, type FigureData } from "./engine";

/** Holds the server-rendered markup and hands it to the figure once it exists. */
export function Figure({ data, children }: { data: FigureData; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => (root.current ? mount(root.current, data) : undefined), [data]);
  return (
    <div ref={root} className={`iv iv-${data.mode}`}>
      {children}
    </div>
  );
}
