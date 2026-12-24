"use client";

import { useSyncExternalStore } from "react";
import { places, whereNow } from "@/content/world";

const listen = (f: () => void) => { const t = setInterval(f, 1000); return () => clearInterval(t); };
const minute = () => Math.floor(Date.now() / 60000);

/** Where the work is being made at the moment (content/world.ts), and what time it is there. */
export function Now({ held, lights, pick, over }: { held: string | null; lights: string[]; pick(id: string): void; over(id: string | null): void }) {
  const m = useSyncExternalStore(listen, minute, () => 0); if (!m) return null;
  const { place, zone } = whereNow(), name = places.find((p) => p.id === place)!.name;
  const time = new Intl.DateTimeFormat("en-AU", { timeZone: zone, hour: "numeric", minute: "2-digit" }).format(m * 60000);
  return (
    <button type="button" data-id={place} className={lights.includes(place) ? "on" : undefined} aria-pressed={place === held} onClick={() => pick(place)} onPointerEnter={() => over(place)} onPointerLeave={() => over(null)} onFocus={() => over(place)} onBlur={() => over(null)}>
      {name}, <time>{time}</time>
    </button>
  );
}
