import Link from "next/link";

const views = [
  { href: "/visual/", label: "images" },
  { href: "/work/", label: "list" },
];

/** All the work as images or as a list. `now` is the one being looked at. */
export function Views({ now }: { now?: string }) {
  return views.map((v) =>
    v.label === now ? (
      <span key={v.href} aria-current="page">{v.label}</span>
    ) : (
      <Link key={v.href} href={v.href}>{v.label}</Link>
    ),
  );
}
