/**
 * The front page and the map: every work, the words it is filed under, and how
 * those words are grouped. This is the one file to edit for that wording.
 *
 * Two rules for the text. A label has to make sense to a stranger on its own:
 * the real name first, then what it was. And every fact has to be on the
 * project's own page or in content/cv.csv.
 */

export interface Work {
  id: string;
  /** Name, then what was made, each word with a capital. Keep to about 44 characters. */
  name: string;
  role: string;
  /** Empty until the wording has been approved: only what is known is shown. */
  text: string;
  /** Project page, when there is one. The year comes from it. */
  slug?: string;
  /** Somewhere else to go instead, for work without a project page. */
  href?: string;
  year?: string;
  /** Picture under public/images. Without one the work shows as text. */
  still?: string;
  /** Sharper file for the wall, where pictures are large. */
  wide?: string;
  /** Show the whole picture rather than filling the frame (app screens). */
  whole?: boolean;
  /** Clip under public/videos/projects, and the second it starts from. A work
   *  with a clip takes its picture from that exact frame, so nothing changes
   *  under the visitor when it starts to play: run `npm run frames` after
   *  changing either. Where a photo is stronger than the clip, leave the clip out. */
  clip?: string;
  start?: number;
  /** A YouTube video to play instead, for work whose film is only there. */
  yt?: { id: string; start?: number };
}

const all: Work[] = [
  { id: "a7x", slug: "avenged-sevenfold-world-tour", name: "Avenged Sevenfold World Tour, Visual Design", role: "Tour visuals", text: "", still: "covers/avenged-sevenfold.jpg", clip: "avenged-sevenfold-world-tour/stage.mp4" },
  { id: "nabii", slug: "nabii-asia-tour", name: "Nabii Asia Tour, Visual Design", role: "Tour visual design", text: "", still: "projects/nabii-asia-tour/01.jpg", clip: "nabii-asia-tour/sunset.mp4", start: 1.4 },
  { id: "threadtour", slug: "thread-asia-tour", name: "Thread Asia Tour, Visual Design", role: "Tour visual design", text: "", still: "projects/thread-asia-tour/01.jpg", clip: "thread-asia-tour/club.mp4" },
  { id: "xx", slug: "the-xx-festival-tour", name: "The xx, Coachella & Festival Tour", role: "Tour visual design", text: "Audio-reactive TouchDesigner visual design for The xx's 2026 festival tour, including Coachella Main Stage.", still: "thumbs/the-xx-festival-tour/IMG_0307.JPG", wide: "projects/the-xx-festival-tour/IMG_0307.JPG" },
  { id: "murph", slug: "its-murph-weightless-tour", name: "Its Murph Weightless Tour, Visual Design", role: "Tour visual design", text: "Tour visual design for Its Murph's 2026 Weightless Tour across North America.", still: "projects/its-murph-weightless-tour/01.jpg", clip: "its-murph-weightless-tour/murphv2.mp4", start: 17.6 },
  { id: "ravyn", slug: "ravyn-lenae-sips-and-sounds", name: "Ravyn Lenae at Sips & Sounds, Visual Design", role: "Stage visual design", text: "Stage visual design for Ravyn Lenae's set at Sips & Sounds Music Festival, Austin, TX." },
  { id: "nu", slug: "nu-saul-williams", name: "Nū Opening for Saul Williams, Visual Design", role: "Live concert visuals", text: "Live visuals for Nū's opening set for Saul Williams meets Carlos Niño & Friends at Melbourne Recital Centre, RISING 2026.", still: "thumbs/nu-saul-williams/01.jpg" },
  { id: "meredith", slug: "nu-meredith", name: "Nū at Meredith Music Festival, Visual Design", role: "Live concert visuals", text: "", still: "projects/nu-meredith/01.jpg", clip: "nu-meredith/stage-1.mp4" },
  { id: "a3", slug: "a3-festival", name: "A3 Festival 2025, Visual Design", role: "Visual design, live performance", text: "Main-stage visual design and live performance at A3 Festival.", wide: "frames/hd/a3.jpg", clip: "a3-festival/img-5261.mp4", start: 12.6 },
  { id: "a326", slug: "a3-festival-2026", name: "A3 Festival 2026, Visual Design", role: "Visual design, live performance", text: "", still: "thumbs/a3-festival-2026/01.jpg", wide: "projects/a3-festival-2026/01.jpg" },
  { id: "topia", slug: "topia-festival", name: "TOPIA Festival, Visual Design", role: "Visual design, live performance", text: "", still: "projects/topia-festival/02.jpg", clip: "topia-festival/front-1.mp4" },
  { id: "ryozenji", slug: "ryozenji-temple", name: "Ryozenji Temple, Visual Performance", role: "Live visual performance", text: "", still: "projects/ryozenji-temple/01.jpg", clip: "ryozenji-temple/during-the-set.mp4" },
  { id: "syserror", slug: "system-error", name: "SYS_ERROR, Visual Design", role: "Live visuals", text: "", still: "projects/system-error/01.jpg", clip: "system-error/stage.mp4" },
  { id: "pitch26", slug: "pitch-2026", name: "Pitch Music & Arts 2026, Visual Design", role: "Visual design, live performance", text: "", still: "projects/pitch-2026/02.jpg", clip: "pitch-2026/installation.mp4" },
  { id: "ftc26", slug: "for-the-cause-2026", name: "For The Cause 2026, Lighting Design", role: "Lighting design, main-stage visuals", text: "Lighting design and operation for For The Cause (FTC) 2026, an intimate festival on Boonwurrung Country.", still: "thumbs/for-the-cause-2026/IMG_1492.JPEG" },
  { id: "ftc25", slug: "for-the-cause-25", name: "For The Cause 2025, Visual Design", role: "Visual and lighting design", text: "Main-stage visual design for For The Cause (FTC), an intimate festival on Boonwurrung Country.", wide: "frames/hd/ftc25.jpg", clip: "for-the-cause-25/orb-green.mp4", start: 5 },
  { id: "thread", slug: "thread-congee-club", name: "Thread & Congee Club, Visual Design", role: "Live visual design", text: "Real-time, audio-reactive GLSL visuals for Thread and Congee Club's first birthday at Miscellania, Naarm / Melbourne.", wide: "frames/hd/thread.jpg", clip: "thread-congee-club/tdmovieout-82-1.mp4", start: 7.4 },
  { id: "handclap", slug: "handclap-album-launch", name: "Hand Clap Album Launch, Visual Design", role: "Live concert visuals", text: "Visuals for Hand Clap's album launch, Naarm / Melbourne.", still: "thumbs/handclap-album-launch/01.jpg" },
  { id: "live", slug: "live-coding", name: "Live Audiovisual Performances", role: "Audiovisual performance", text: "A series of live audiovisual performances across 2024 and 2025, at dshut, Six12 and Oddany Gallery: sound and visuals built live in front of an audience.", still: "thumbs/live-coding/02.jpg", wide: "projects/live-coding/02.jpg" },
  { id: "cat", slug: "cat-among-animals", name: "Cat Among Animals, Live Coding", role: "Live coding, visual performance", text: "Collaborative live-coded audiovisual performance with Steve Pan, curated by Chloé at Oddany Gallery.", clip: "cat-among-animals/together.mp4" },
  { id: "pitchffg", slug: "pitch-far-from-god", name: "Pitch Music & Arts 2025, Live Performance", role: "Visual design, live performance", text: "A three-hour improvised audiovisual set at Pitch Music & Arts, Grampian Plains, Victoria.", still: "thumbs/pitch-far-from-god/01.jpg" },
  { id: "nin", slug: "nin-as-alive-as-you-need-me-to-be", name: "Nine Inch Nails, Music Video", role: "Music video visual design", text: "Official music video visual design for Nine Inch Nails.", still: "thumbs/nin-as-alive-as-you-need-me-to-be/01.jpg", wide: "projects/nin-as-alive-as-you-need-me-to-be/01.jpg", yt: { id: "SnMyroAH0rg", start: 40 } },
  { id: "odetari", slug: "odetari-dont-die", name: "Odetari ft. SOYEON, Music Video", role: "Visual effects", text: "VFX for Odetari's official music video for “DON'T DIE”, featuring SOYEON of (G)I-DLE.", still: "covers/odetari-dont-die.jpg", yt: { id: "h3FZlwFDwy4", start: 30 } },
  { id: "smoke", slug: "smokedope2016-2016lyfe", name: "smokedope2016 “2016LYFE”, Music Video", role: "Music video visual design", text: "Official music video visual design for smokedope2016 via Lyrical Lemonade. Gaussian splat environments built from 3D scans.", wide: "frames/hd/smoke.jpg", clip: "smokedope2016-2016lyfe/04.mp4" },
  { id: "nike", slug: "nike-air-liquid-max", name: "Nike Air Liquid Max, Commercial", role: "Visual effects, visual design", text: "Gaussian-splat VFX commercial for Nike's Air Liquid Max product launch campaign.", still: "thumbs/nike-air-liquid-max/IMG_0125.JPEG" },
  { id: "cheahdx", slug: "cheahdx-purespace", name: "cheahdx / Purespace, Album Artwork", role: "Album artwork, visual identity", text: "Album artwork and visual identity for releases by cheahdx and the Purespace label.", still: "thumbs/cheahdx-purespace/IMG_0010.JPEG" },
  { id: "chadstone", slug: "through-the-looking-glass-chadstone", name: "Through the Looking Glass, Light Installation", role: "Concept, visual design", text: "A large-scale reactive light environment, Naarm / Melbourne.", wide: "frames/hd/chadstone.jpg", clip: "through-the-looking-glass-chadstone/columns.mp4", start: 0.7 },
  { id: "hybrid", slug: "hybrid-1-0", name: "Hybrid 1.0, LED Installation", role: "Concept, visual design", text: "Live audiovisual installation, 640 LEDs, acrylic, aluminium, steel wire. Presented in the Platform Presents group exhibition Hybrid 1.0, Naarm / Melbourne.", still: "thumbs/hybrid-1-0/DSC_8857.jpeg", wide: "projects/hybrid-1-0/DSC_8857.jpeg" },
  { id: "mach1", slug: "mach1-festival", name: "Mach1 Festival, Installation", role: "Installation and visual design", text: "Festival tent installation and visual design for Mach1 Festival.", still: "projects/mach1-festival/DSCF0525.jpg", clip: "mach1-festival/tdmovieout-25.mp4", start: 4 },
  { id: "forgotten", slug: "forgotten-once-remembered", name: "Forgotten, Once Remembered, Interactive Dance", role: "Concept, interactive systems", text: "Interactive audiovisual dance piece with Grace Kim (Nabii), interpreted by Carmen Y 易嘉敏. Pitch Music & Arts and Babie Club.", wide: "frames/hd/forgotten.jpg", clip: "forgotten-once-remembered/01.mp4", start: 6.4 },
  { id: "atmos", slug: "atmos-norla-dome", name: "Atmos at Norla Dome, Visual Design", role: "Projection mapping, live performance", text: "Live, projection-mapped visuals for Atmos at the Norla Dome, Naarm / Melbourne.", wide: "frames/hd/atmos.jpg", clip: "atmos-norla-dome/img-1123.mp4" },
  { id: "organica", slug: "abstracted-organica", name: "Abstracted Organica, Generative Series", role: "Generative series", text: "A recent series spanning multiple practices, where Australian landscapes meet real-time biomimicry (DLA, Physarum). A term coined by Gabriella Brown for It's Nice That.", wide: "frames/hd/organica.jpg", clip: "abstracted-organica/mach1-26.mp4" },
  { id: "autumn", slug: "autumn-contemplations", name: "Autumn Contemplations, Generative Series", role: "Generative series", text: "A personal series of real-time studies: slow, organic systems in an autumn palette.", still: "projects/autumn-contemplations/hd.jpg", clip: "autumn-contemplations/autumn-contemplations.mp4", start: 5 },
  { id: "cuecue", name: "CueCue, DJ Library App", role: "Application design and development", text: "An iPhone and Android app for playing and organising the music on your DJ USBs.", href: "https://cuecuedj.app", year: "2026", still: "dev/cuecue/01.jpg", whole: true },
  { id: "dream", name: "Dream Deposit, Interactive Archive", role: "Web development, projection", text: "The site and projection for nabii's installation. Visitors type a dream and it joins a shared collective.", href: "https://nicholaspjm.github.io/dream-deposit-live/", year: "2026", still: "dev/dream-deposit/01.jpg" },
  { id: "patchplot", name: "patchplot, Lighting Plan Software", role: "Software design and development", text: "A lighting plot planner for clubs and small venues.", href: "https://nicholaspjm.github.io/patchplot/", year: "2026", still: "dev/patchplot/01.jpg" },
  { id: "gobo", name: "gobo, Live Coding for Stage Lights", role: "Software design and development", text: "Live-code DMX lighting in the browser.", href: "https://gobolive.cc/", year: "2026", still: "dev/gobo/01.jpg" },
  { id: "nts", name: "NTS Desktop, Unofficial Radio Player", role: "Software design and development", text: "An unofficial desktop player for NTS Radio, for Mac and Windows. Free, open source, and a fork of romeovs/nts-desktop. Not made or endorsed by NTS.", href: "https://github.com/nicholaspjm/nts-desktop", year: "2026", still: "dev/nts/01.jpg", whole: true },
  { id: "woven", slug: "woven-touch", name: "Woven Touch, Interactive Type Tool", role: "Real-time instrument, released tool", text: "A TouchDesigner instrument that weaves text, images, and 3D geometry into drooping woven thread. Real time, with gravity and click-drag interaction.", wide: "frames/hd/woven.jpg", clip: "woven-touch/thread-19.mp4" },
  { id: "gum", slug: "crafting-new-worlds-with-biomimicry", name: "Biomimicry in TouchDesigner, Talk", role: "Talk, real-time simulations", text: "", still: "projects/crafting-new-worlds-with-biomimicry/01.jpg", clip: "crafting-new-worlds-with-biomimicry/lenia-sound.mp4" },
  { id: "touchco", slug: "touch-collective", name: "Touch Collective, Workshops", role: "Co-founder, education", text: "" },
];

/** A clip's picture is the frame it starts from, unless there is a sharper photograph of the same work. */
export const works = all.map((w) => (w.clip && !w.still ? { ...w, still: `frames/${w.id}.jpg` } : w));

/** A name in its two halves: whose or what it is, and what was made. */
export const halves = (name: string): [string, string] => { const i = name.lastIndexOf(", "); return i < 0 ? [name, ""] : [name.slice(0, i), name.slice(i + 2)]; };

export type WordKind = "kind" | "technique" | "place";
/** A word and the works filed under it. `works` is a space-separated id list. */
interface Entry { name: string; works: string; note?: string }
/** A group without a title carries on from the one above, after a gap. */
interface EntryGroup { title?: string; kind: WordKind; words: Entry[] }

const entries: EntryGroup[] = [
  // What someone would book, commission or come to see. No two should be ways of
  // saying the same thing, and a personal piece is filed by what it is.
  { title: "Visual design", kind: "kind", words: [
    { name: "Tour visuals", works: "xx a7x murph nabii threadtour" },
    { name: "Festival stage visuals", works: "xx a7x ravyn a3 a326 topia meredith nu ftc26 ftc25 pitch26" },
    { name: "Stage lighting design", works: "ftc26 ftc25 threadtour patchplot gobo" },
    { name: "Music videos and VFX", works: "nin odetari smoke nike" },
    { name: "Commercial and brand work", works: "nike chadstone" },
    { name: "Album artwork", works: "cheahdx" },
  ] },
  { title: "Art and performance", kind: "kind", words: [
    { name: "Live audiovisual performance", works: "ryozenji a326 a3 pitchffg nu meredith live cat atmos topia pitch26 forgotten syserror thread handclap" },
    { name: "Installations", works: "chadstone hybrid mach1 dream" },
    { name: "Interactive art", works: "forgotten chadstone dream woven" },
    { name: "Generative art", works: "organica autumn mach1 cheahdx" },
  ] },
  { title: "Software", kind: "kind", words: [
    { name: "App development", works: "cuecue nts" },
    { name: "Web development", works: "dream patchplot gobo" },
    { name: "Software for artists", works: "woven gobo patchplot cuecue" },
  ] },
  { title: "Teaching", kind: "kind", words: [
    { name: "Workshops and talks", works: "gum touchco" },
  ] },
  { title: "Methods", kind: "technique", words: [
    { name: "TouchDesigner", works: "xx murph a3 ravyn ftc26 ftc25 nu handclap thread nin odetari smoke nike chadstone hybrid mach1 forgotten live cat pitchffg atmos autumn woven touchco a7x nabii threadtour meredith a326 topia ryozenji syserror pitch26 gum" },
    { name: "GLSL shaders", works: "nin ftc25 ftc26 live thread autumn woven gum" },
    { name: "3D scans and splats", works: "nike smoke nin" },
    { name: "Audio-reactive visuals", works: "xx thread hybrid" },
    { name: "Live coding", works: "live cat pitchffg gobo" },
    { name: "Biomimicry", works: "organica mach1 gum" },
  ] },
  // Who it was for comes first, then where the rest was shown, newest year
  // first. Each says what was made, so none reads as a bigger claim than it is.
  { title: "Work for", kind: "place", words: [
    { name: "Avenged Sevenfold", note: "world tour and Rock in Rio, 2026", works: "a7x" },
    { name: "The xx", note: "Coachella main stage and festival tour, 2026", works: "xx" },
    { name: "Nine Inch Nails", note: "“As Alive As You Need Me To Be” video, 2025", works: "nin" },
    { name: "Nike", note: "Air Liquid Max launch commercial, 2026", works: "nike" },
    { name: "Ravyn Lenae", note: "Sips & Sounds Festival, Texas, 2026", works: "ravyn" },
    { name: "Odetari ft. SOYEON", note: "“DON'T DIE” video, 2026", works: "odetari" },
  ] },
  { title: "Shown at", kind: "place", words: [
    { name: "RISING festival, Melbourne", note: "visuals for Nū, 2026", works: "nu" },
    { name: "Meredith Music Festival", note: "visuals for Nū, 2026", works: "meredith" },
    { name: "Ryozenji Temple, Japan", note: "live visual performance, 2026", works: "ryozenji" },
    { name: "A3 Festival", note: "live visuals, 2025 and 2026", works: "a326 a3" },
    { name: "Pitch Music & Arts festival", note: "live visuals, 2025 and 2026", works: "pitch26 pitchffg forgotten" },
    { name: "TOPIA Festival, Melbourne", note: "main stage visuals, 2025", works: "topia" },
  ] },
  { title: "Featured in", kind: "place", words: [
    { name: "It's Nice That", note: "on Abstracted Organica, 2026", works: "organica" },
    { name: "Rolling Stone Australia", note: "on the Nine Inch Nails video, 2025", works: "nin" },
    { name: "Lyrical Lemonade", note: "premiered the smokedope2016 video, 2025", works: "smoke" },
  ] },
];

/** The works in sections, much as the site has always had them. `list` is the order on
 *  the front page, `wall` the order of the pictures underneath, where the first
 *  of each group is the large one, and `kinds` are the words beside them.
 *  Installations come first, then performances, the newest first. */
const shelves = [
  { title: "Visual design", short: "Visual", list: "a7x xx nabii murph threadtour ravyn nin odetari smoke nike ftc25 cheahdx", wall: "xx nin a7x murph nike smoke odetari nabii ftc25 cheahdx threadtour ravyn", kinds: ["Tour visuals", "Festival stage visuals", "Music videos and VFX", "Commercial and brand work", "Album artwork"] },
  { title: "Installation & performance", short: "Installation", list: "hybrid mach1 chadstone meredith a326 ryozenji syserror nu handclap pitch26 ftc26 a3 cat topia live thread forgotten pitchffg atmos", wall: "hybrid mach1 chadstone meredith a326 ryozenji syserror nu handclap pitch26 ftc26 a3 cat topia live thread forgotten pitchffg atmos", kinds: ["Live audiovisual performance", "Installations", "Interactive art", "Stage lighting design"] },
  { title: "Generative & interactive", short: "Generative", list: "organica autumn woven", wall: "organica autumn woven", kinds: ["Generative art", "Interactive art"] },
  { title: "Software", short: "Software", list: "cuecue dream patchplot gobo nts", wall: "cuecue dream patchplot gobo nts", kinds: ["App development", "Web development", "Software for artists"] },
  { title: "Teaching", short: "Teaching", list: "touchco gum", wall: "gum touchco", kinds: ["Workshops and talks"] },
];

export interface Word { id: string; name: string; note?: string; kind: WordKind; works: string[] }
export interface Group { title?: string; kind: WordKind; words: Word[] }
export interface Shelf { title: string; short: string; works: string[]; wall: string[]; kinds: Word[] }

/** Also the address of a word: nicholaspjm.com/#lighting-design opens on it. */
const wordId = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const ids = new Set(works.map((w) => w.id));
const list = (s: string) => s.split(" ").map((id) => {
  if (!ids.has(id)) throw new Error(`works.ts: no work called "${id}"`);
  return id;
});

export const groups: Group[] = entries.map((g) => ({ title: g.title, kind: g.kind, words: g.words.map((w) => ({ id: wordId(w.name), name: w.name, note: w.note, kind: g.kind, works: list(w.works) })) }));
export const words: Word[] = groups.flatMap((g) => g.words);
export const shelvesOf: Shelf[] = shelves.map((s) => ({ title: s.title, short: s.short, works: list(s.list), wall: list(s.wall), kinds: s.kinds.map((k) => words.find((w) => w.name === k)!) }));
export const workBySlug = (slug: string) => works.find((w) => w.slug === slug);
export const wordsOf = (id: string): Word[] => words.filter((w) => w.works.includes(id));

for (const id of ids) if (!shelvesOf.some((s) => s.works.includes(id) && s.wall.includes(id))) throw new Error(`works.ts: "${id}" is on no shelf`);
