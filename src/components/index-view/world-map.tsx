"use client";

import { useEffect, useRef } from "react";
import { places } from "@/content/world";
import { useTried } from "./try-bar";
import { mountWorld, type WorldHandle } from "./world-engine";

/** Where the work has been shown (world-engine.ts). The places are listed beside it, which is what a keyboard and a screen reader use. */
export function WorldMap({ lit, tour, alone, held, pick, over, beside }: { lit: string[]; tour: string | null; /** nothing is pointed at, so it goes round by itself */ alone: boolean; held: string | null; pick(id: string | null): void; over(id: string | null): void; beside(x: number, y: number, seen: boolean): void }) {
  const canvas = useRef<HTMLCanvasElement>(null), map = useRef<WorldHandle | null>(null), way = useTried("world"), now = lit.join(" "), first = useRef(held);
  useEffect(() => { const m = (map.current = mountWorld(canvas.current!, { way, from: first.current, pick, over, beside })); return () => { m.stop(); map.current = null; }; }, [way, pick, over, beside]);
  useEffect(() => { map.current?.light(now ? now.split(" ") : [], tour, alone); }, [now, tour, alone, way]);
  useEffect(() => { map.current?.centre(held && places.some((p) => p.id === held) ? held : null); }, [held, way]);
  return <div className="web-map map-world"><canvas ref={canvas} aria-hidden /></div>;
}
