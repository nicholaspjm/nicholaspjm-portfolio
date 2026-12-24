"use client";

import { useEffect, useRef } from "react";
import { places } from "@/content/world";
import { useTried } from "./try-bar";
import { mountWorld, type WorldHandle } from "./world-engine";

/** Where the work has been shown (world-engine.ts). The places are listed beside it, which is what a keyboard and a screen reader use. */
export function WorldMap({ words, pictures, lit, tour, held, pick, over }: { words: Record<string, string>; pictures: Record<string, string | null>; lit: string[]; tour: string | null; held: string | null; pick(id: string | null): void; over(id: string | null): void }) {
  const canvas = useRef<HTMLCanvasElement>(null), map = useRef<WorldHandle | null>(null), way = useTried("world"), now = lit.join(" ");
  useEffect(() => { const m = (map.current = mountWorld(canvas.current!, { way, words, pictures, pick, over })); return () => { m.stop(); map.current = null; }; }, [way, words, pictures, pick, over]);
  useEffect(() => { map.current?.light(now ? now.split(" ") : [], tour); }, [now, tour, way]);
  useEffect(() => { map.current?.centre(held && places.some((p) => p.id === held) ? held : null); }, [held, way]);
  return <div className="web-map map-world"><canvas ref={canvas} aria-hidden /></div>;
}
