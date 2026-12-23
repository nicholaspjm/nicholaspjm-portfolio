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
  /** Name, then what it was. Keep to about 36 characters. */
  name: string;
  role: string;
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
  /** Clip under public/videos/projects, and the second it is best from.
   *  Clips that are close to black are left out on purpose. */
  clip?: string;
  start?: number;
}

export const works: Work[] = [
  { id: "a7x", slug: "avenged-sevenfold-world-tour", name: "Avenged Sevenfold, world tour", role: "Tour visuals", text: "Visuals for “See You Later”, shown on the band's 2026 world tour and at Rock in Rio.", still: "thumbs/avenged-sevenfold-world-tour/01.jpg", wide: "projects/avenged-sevenfold-world-tour/01.jpg", clip: "avenged-sevenfold-world-tour/on-stage.mp4" },
  { id: "nabii", slug: "nabii-asia-tour", name: "Nabii, Asia tour visuals", role: "Tour visual design", text: "A timecoded, 14-song show that opened in Naarm / Melbourne and travelled through Asia.", still: "posters/nabii-asia-tour/naarm-show.jpg", clip: "nabii-asia-tour/naarm-show.mp4" },
  { id: "threadtour", slug: "thread-asia-tour", name: "Thread, Asia tour visuals", role: "Tour visual design", text: "Visuals for Thread's 2026 dates in Asia, including Chengdu.", still: "posters/thread-asia-tour/club.jpg", clip: "thread-asia-tour/club.mp4" },
  { id: "xx", slug: "the-xx-festival-tour", name: "The xx, Coachella and festival tour", role: "Tour visual design", text: "Visuals that react to the music, for the 2026 festival tour and the Coachella main stage.", still: "thumbs/the-xx-festival-tour/IMG_0307.JPG", wide: "projects/the-xx-festival-tour/IMG_0307.JPG" },
  { id: "murph", slug: "its-murph-weightless-tour", name: "Its Murph, Weightless Tour visuals", role: "Tour visual design", text: "Visuals for the 2026 Weightless Tour across North America.", still: "thumbs/its-murph-weightless-tour/IMG_0334.JPEG", clip: "its-murph-weightless-tour/murphv2.mp4", start: 11.5 },
  { id: "ravyn", slug: "ravyn-lenae-sips-and-sounds", name: "Ravyn Lenae, Sips & Sounds Festival", role: "Stage visual design", text: "Stage visuals for a set at Sips & Sounds Music Festival in Austin, Texas." },
  { id: "nu", slug: "nu-saul-williams", name: "Nū, opening for Saul Williams", role: "Live concert visuals", text: "Live visuals for Nū's opening set at “Saul Williams meets Carlos Niño & Friends”, Melbourne Recital Centre, RISING 2026.", still: "thumbs/nu-saul-williams/01.jpg" },
  { id: "meredith", slug: "nu-meredith", name: "Nū, Meredith Music Festival", role: "Live concert visuals", text: "Live visuals in full daylight, for Nū's Sunday morning set at Meredith 2026.", still: "thumbs/nu-meredith/01.jpg", clip: "nu-meredith/stage-1.mp4" },
  { id: "a3", slug: "a3-festival", name: "A3 Festival 2025, main stage", role: "Visual design, live performance", text: "Main-stage visuals for A3 Festival 2025, designed in advance and performed live.", still: "posters/a3-festival/img-5439.jpg", wide: "posters/a3-festival/img-5261.jpg", clip: "a3-festival/img-5261.mp4", start: 5.5 },
  { id: "a326", slug: "a3-festival-2026", name: "A3 Festival 2026, LED wall and towers", role: "Visual design, live performance", text: "One picture across an LED wall and six towers, played live. With Joli Boardman and Studio John Fish.", still: "thumbs/a3-festival-2026/01.jpg", wide: "projects/a3-festival-2026/01.jpg" },
  { id: "topia", slug: "topia-festival", name: "TOPIA Festival, main stage visuals", role: "Visual design, live performance", text: "Visuals projected onto fabric around the main stage, at Abbotsford Convent in Naarm / Melbourne.", still: "posters/topia-festival/fabric-2.jpg", clip: "topia-festival/fabric-2.mp4" },
  { id: "ryozenji", slug: "ryozenji-temple", name: "Ryozenji Temple, Japan, live visuals", role: "Live visual performance", text: "Projected onto screens hung inside the hall of a temple in Shizuoka, Japan.", still: "thumbs/ryozenji-temple/01.jpg", clip: "ryozenji-temple/during-the-set.mp4" },
  { id: "syserror", slug: "system-error", name: "SYS_ERROR, club night visuals", role: "Live visuals", text: "Visuals for Platform Presents' night at The Industrique, Naarm / Melbourne.", still: "thumbs/system-error/02.jpg", clip: "system-error/stage.mp4" },
  { id: "pitch26", slug: "pitch-2026", name: "Pitch Music & Arts 2026, live visuals", role: "Visual design, live performance", text: "Solo visual design and live performance at the 2026 festival, on the Grampian Plains in Victoria.", still: "posters/pitch-2026/installation.jpg", clip: "pitch-2026/installation.mp4" },
  { id: "ftc26", slug: "for-the-cause-2026", name: "For The Cause 2026, stage lighting", role: "Lighting design, main-stage visuals", text: "The full lighting design and main-stage visuals for an intimate festival on Boonwurrung Country.", still: "thumbs/for-the-cause-2026/IMG_1492.JPEG", clip: "for-the-cause-2026/ftc-30.mp4", start: 1.5 },
  { id: "ftc25", slug: "for-the-cause-25", name: "For The Cause 2025, stage visuals", role: "Visual and lighting design", text: "Main-stage visuals built around an endlessly evolving fractal, for a festival on Boonwurrung Country.", still: "posters/for-the-cause-25/01.jpg", clip: "for-the-cause-25/01.mp4", start: 1.5 },
  { id: "thread", slug: "thread-congee-club", name: "Thread & Congee Club, live visuals", role: "Live visual design", text: "Real-time visuals that move with the sound, for the club night's first birthday in Naarm / Melbourne.", still: "posters/thread-congee-club/tdmovieout-82-1.jpg", clip: "thread-congee-club/tdmovieout-82-1.mp4" },
  { id: "handclap", slug: "handclap-album-launch", name: "Hand Clap, album launch visuals", role: "Live concert visuals", text: "Live visuals for the album launch in Naarm / Melbourne.", still: "thumbs/handclap-album-launch/01.jpg", clip: "handclap-album-launch/render-1.mp4" },
  { id: "live", slug: "live-coding", name: "Live audiovisual performances", role: "Audiovisual performance", text: "A series across 2024 and 2025, with sound and visuals built from nothing in front of the audience.", still: "thumbs/live-coding/02.jpg", wide: "projects/live-coding/02.jpg", clip: "live-coding/img-2225-2.mp4" },
  { id: "cat", slug: "cat-among-animals", name: "Cat Among Animals, live coding", role: "Live coding, visual performance", text: "A collaborative audiovisual performance in a gallery, written in code as it happens.", still: "thumbs/cat-among-animals/01.jpg", clip: "cat-among-animals/visual1-render-1-1.mp4" },
  { id: "pitchffg", slug: "pitch-far-from-god", name: "Pitch Music & Arts, three-hour set", role: "Visual design, live performance", text: "“Far from God, Close to Heaven”: an improvised audiovisual set on the Grampian Plains in Victoria.", still: "thumbs/pitch-far-from-god/01.jpg", clip: "pitch-far-from-god/trimmed-stars-2.mp4" },
  { id: "nin", slug: "nin-as-alive-as-you-need-me-to-be", name: "Nine Inch Nails, music video", role: "Music video visual design", text: "Visuals for the official “As Alive As You Need Me To Be” video. The song won Best Rock Song at the 68th Grammy Awards.", still: "thumbs/nin-as-alive-as-you-need-me-to-be/01.jpg", wide: "projects/nin-as-alive-as-you-need-me-to-be/01.jpg", clip: "nin-as-alive-as-you-need-me-to-be/new-clip.mp4", start: 11 },
  { id: "odetari", slug: "odetari-dont-die", name: "Odetari ft. SOYEON, music video", role: "Visual effects", text: "Visual effects for the official “DON'T DIE” video, featuring SOYEON of (G)I-DLE.", still: "covers/odetari-dont-die.jpg" },
  { id: "smoke", slug: "smokedope2016-2016lyfe", name: "smokedope2016, “2016LYFE” video", role: "Music video visual design", text: "Whole scenes rebuilt from 3D scans for the official music video, premiered by Lyrical Lemonade.", still: "posters/smokedope2016-2016lyfe/04.jpg", clip: "smokedope2016-2016lyfe/04.mp4" },
  { id: "nike", slug: "nike-air-liquid-max", name: "Nike Air Liquid Max, commercial", role: "Visual effects, visual design", text: "A Gaussian-splat commercial for the launch of Nike's Air Liquid Max.", still: "thumbs/nike-air-liquid-max/IMG_0125.JPEG", clip: "nike-air-liquid-max/appear-8-mov.mp4" },
  { id: "cheahdx", slug: "cheahdx-purespace", name: "cheahdx / Purespace, album artwork", role: "Album artwork, visual identity", text: "Album artwork and visual identity for a run of electronic music releases.", still: "thumbs/cheahdx-purespace/IMG_0010.JPEG", clip: "cheahdx-purespace/tdmovieout-92.mp4" },
  { id: "chadstone", slug: "through-the-looking-glass-chadstone", name: "Through the Looking Glass, Chadstone", role: "Concept, visual design", text: "A large-scale reactive light environment for Chadstone shopping centre in Naarm / Melbourne.", still: "thumbs/through-the-looking-glass-chadstone/01.jpg", clip: "through-the-looking-glass-chadstone/chadstone-light.mp4", start: 4.5 },
  { id: "hybrid", slug: "hybrid-1-0", name: "Hybrid 1.0, LED installation", role: "Concept, visual design", text: "640 LEDs behind frosted acrylic, responding to sound. Shown in a group exhibition in Naarm / Melbourne.", still: "thumbs/hybrid-1-0/DSC_8857.jpeg", wide: "projects/hybrid-1-0/DSC_8857.jpeg", clip: "hybrid-1-0/c8200.mp4", start: 11.5 },
  { id: "mach1", slug: "mach1-festival", name: "Mach1 Festival, tent installation", role: "Installation and visual design", text: "A festival tent installation driven by a simulated mycelium system.", still: "thumbs/mach1-festival/01.jpg", clip: "mach1-festival/tdmovieout-25.mp4" },
  { id: "forgotten", slug: "forgotten-once-remembered", name: "Forgotten, Once Remembered, dance", role: "Concept, interactive systems", text: "An interactive audiovisual piece for a solo dancer, shown at Pitch Music & Arts.", still: "thumbs/forgotten-once-remembered/01.jpg", clip: "forgotten-once-remembered/blue-ice.mp4" },
  { id: "atmos", slug: "atmos-norla-dome", name: "Atmos, Norla Dome projection", role: "Projection mapping, live performance", text: "Visuals mapped onto the curved surface of a dome in Naarm / Melbourne and performed live.", still: "posters/atmos-norla-dome/03.jpg", clip: "atmos-norla-dome/03.mp4", start: 0.5 },
  { id: "organica", slug: "abstracted-organica", name: "Abstracted Organica, generative art", role: "Generative series", text: "Australian landscapes grown by real-time biological simulation. Featured by It's Nice That.", still: "thumbs/abstracted-organica/TDMovieOut.6.jpeg", wide: "projects/abstracted-organica/TDMovieOut.6.jpeg" },
  { id: "autumn", slug: "autumn-contemplations", name: "Autumn Contemplations, studies", role: "Generative series", text: "A personal series of real-time studies: slow, organic systems in an autumn palette.", still: "thumbs/autumn-contemplations/TREEPIC.15.jpg", clip: "autumn-contemplations/autumn-contemplations.mp4" },
  { id: "cuecue", name: "CueCue, DJ library app", role: "Application design and development", text: "An iPhone and Android app that plays and organises the music on DJ USB drives.", href: "https://cuecuedj.app", year: "2026", still: "dev/cuecue/edit-01-playlist-dark.jpg", whole: true },
  { id: "dream", name: "Dream Deposit, interactive archive", role: "Web development, projection", text: "Visitors type in a dream, and it joins the others in a projected jar.", href: "https://nicholaspjm.github.io/dream-deposit-live/", year: "2026", still: "dev/dream-deposit/01.jpg" },
  { id: "patchplot", name: "patchplot, lighting plan software", role: "Software design and development", text: "A lighting plot planner for clubs and small venues, used in the browser.", href: "https://nicholaspjm.github.io/patchplot/", year: "2026", still: "dev/patchplot/01.jpg" },
  { id: "gobo", name: "gobo, live coding for stage lights", role: "Software design and development", text: "A browser tool for live-coding DMX stage lighting.", href: "https://gobolive.cc/", year: "2026", still: "dev/gobo/01.jpg" },
  { id: "woven", slug: "woven-touch", name: "Woven Touch, interactive type tool", role: "Real-time instrument, released tool", text: "An open TouchDesigner tool that weaves text, images and 3D shapes into thread you can pull.", still: "posters/woven-touch/thread-19.jpg", clip: "woven-touch/thread-19.mp4" },
  { id: "gum", slug: "crafting-new-worlds-with-biomimicry", name: "Biomimicry in TouchDesigner, talk", role: "Talk, real-time simulations", text: "“Crafting New Worlds with Biomimicry”, given at the THE3.EDU meetup in Foshan, China, with every simulation running live.", still: "posters/crafting-new-worlds-with-biomimicry/02-reaction-diffusion.jpg", clip: "crafting-new-worlds-with-biomimicry/02-reaction-diffusion.mp4" },
  { id: "touchco", name: "Touch Collective, workshops", role: "Co-founder, education", text: "TouchDesigner workshops, artist talks and live visual events, in Naarm / Melbourne and online.", href: "/cv/", year: "2026" },
];

export type WordKind = "kind" | "technique" | "place";
/** A word and the works filed under it. `works` is a space-separated id list. */
interface Entry { name: string; works: string; note?: string }
/** A group without a title carries on from the one above, after a gap. */
interface EntryGroup { title?: string; kind: WordKind; words: Entry[] }

const entries: EntryGroup[] = [
  { title: "Practice", kind: "kind", words: [
    { name: "Tour visuals", works: "a7x xx murph nabii threadtour" },
    { name: "Festival stage visuals", works: "a3 ravyn ftc26 ftc25 xx a326 topia meredith pitch26" },
    { name: "Concert and club visuals", works: "nu thread handclap meredith syserror" },
    { name: "Lighting design", works: "ftc26 ftc25 patchplot gobo" },
  ] },
  { kind: "kind", words: [
    { name: "Music video visuals", works: "nin odetari smoke" },
    { name: "Visual effects (VFX)", works: "nike odetari smoke" },
    { name: "Album artwork", works: "cheahdx" },
  ] },
  { kind: "kind", words: [
    { name: "Installation design", works: "chadstone hybrid mach1" },
    { name: "Interactive art", works: "forgotten chadstone dream woven" },
    { name: "Audiovisual performance", works: "live cat pitchffg forgotten atmos a3 a326 ryozenji topia pitch26" },
    { name: "Projection mapping", works: "atmos dream ryozenji topia" },
    { name: "Generative art", works: "organica autumn mach1" },
  ] },
  { kind: "kind", words: [
    { name: "App development", works: "cuecue" },
    { name: "Web development", works: "dream patchplot gobo" },
    { name: "Teaching and talks", works: "touchco gum" },
    { name: "TouchDesigner", works: "xx murph a3 ravyn ftc26 ftc25 nu handclap thread nin odetari smoke nike chadstone hybrid mach1 forgotten live cat pitchffg atmos autumn woven touchco a7x nabii threadtour meredith a326 topia ryozenji syserror pitch26 gum" },
  ] },
  // Grey, so it needs no heading: what the work above is made with.
  { kind: "technique", words: [
    { name: "GLSL shaders", works: "nin ftc25 ftc26 live thread autumn woven gum" },
    { name: "Gaussian splatting", works: "nike smoke" },
    { name: "3D scanning", works: "nike smoke nin" },
    { name: "Audio-reactive visuals", works: "xx thread hybrid" },
    { name: "Live coding", works: "live cat pitchffg gobo" },
    { name: "DMX lighting control", works: "ftc26 patchplot gobo" },
    { name: "Biological simulation", works: "organica mach1 gum" },
  ] },
  // Each says what it was for, so none of them reads as a bigger claim than it is.
  { title: "Awards & press", kind: "place", words: [
    { name: "Grammy Award, Best Rock Song", note: "for the song in the Nine Inch Nails video, 2026", works: "nin" },
    { name: "Rolling Stone Australia", note: "on the Nine Inch Nails video, 2025", works: "nin" },
    { name: "It's Nice That", note: "on Abstracted Organica, 2026", works: "organica" },
    { name: "Lyrical Lemonade", note: "premiered the smokedope2016 video, 2025", works: "smoke" },
  ] },
  { title: "Selected stages", kind: "place", words: [
    { name: "Coachella, main stage", note: "The xx, 2026", works: "xx" },
    { name: "Rock in Rio", note: "Avenged Sevenfold, 2026", works: "a7x" },
    { name: "RISING, Melbourne Recital Centre", note: "Nū, 2026", works: "nu" },
    { name: "Meredith Music Festival", note: "Nū, 2026", works: "meredith" },
    { name: "Pitch Music & Arts", note: "live visuals, 2025 and 2026", works: "pitchffg forgotten pitch26" },
  ] },
];

/** The works in the sections the site has always used. `list` is the order on
 *  the front page, `wall` the order of the pictures underneath, where the first
 *  of each group is the large one, and `kinds` are the words beside them. */
const shelves = [
  { title: "Visual", short: "Visual", list: "a7x xx nabii murph threadtour ravyn nin odetari smoke nike ftc25 cheahdx", wall: "xx nin a7x murph nike smoke odetari nabii ftc25 cheahdx threadtour ravyn", kinds: ["Tour visuals", "Festival stage visuals", "Music video visuals", "Visual effects (VFX)", "Album artwork"] },
  { title: "Installation & performance", short: "Installation", list: "chadstone mach1 forgotten organica atmos ryozenji a326 a3 topia ftc26 pitch26 pitchffg meredith nu syserror thread handclap live cat", wall: "a326 chadstone organica ryozenji pitchffg topia mach1 meredith ftc26 live forgotten syserror cat a3 atmos nu pitch26 thread handclap", kinds: ["Installation design", "Interactive art", "Audiovisual performance", "Projection mapping", "Lighting design", "Concert and club visuals"] },
  { title: "Personal explorations", short: "Personal", list: "hybrid autumn woven", wall: "hybrid autumn woven", kinds: ["Generative art", "Interactive art"] },
  { title: "Developer", short: "Developer", list: "cuecue dream patchplot gobo", wall: "cuecue dream patchplot gobo", kinds: ["App development", "Web development"] },
  { title: "Teaching and talks", short: "Teaching", list: "touchco gum", wall: "gum touchco", kinds: ["Teaching and talks"] },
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
