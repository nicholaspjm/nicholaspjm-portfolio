# Visit measuring

Records how a visit goes, so the design can be judged on how people really use it. First-party, no cookies, nothing
that says who anyone is. The privacy page (`src/app/privacy/page.tsx`) describes it to visitors: change them together.

| File | |
|---|---|
| `tracker.ts` | Runs in the visitor's browser. Only listens; about 5 KB compressed. |
| `worker.ts` | Runs at `/_m/` on Cloudflare: hands out the tracker, stores batches, deletes them after 90 days. Nothing can be read back through it. |
| `schema.sql` | The one table. |
| `build.mjs` | Makes `tracker.txt` from `tracker.ts`. Runs by itself. |
| `worker.test.mjs` | `node --test measure/` |

It is separate from the site's own deploy. `measure` in `src/content/site.ts` is the switch: off, the pages carry no
script and the privacy page keeps its old wording.

## Who is never measured

Visitors in the EU, EEA or UK (or an unknown country), browsers that send Do Not Track or Global Privacy Control, bots,
and any browser where it was turned off. They get an empty file, so nothing runs at all.

To turn it off or on in a browser, open <https://nicholaspjm.com/_m/off> or <https://nicholaspjm.com/_m/on>. Apps such
as Instagram have a browser of their own, so open it there too.

## Try it here

```sh
npm run build
npx wrangler d1 execute portfolio-visits --local --config measure/wrangler.local.jsonc --file measure/schema.sql
npx wrangler dev --config measure/wrangler.local.jsonc --port 3011
```

Locally the country can be set with an `x-country` header, or `?country=DE` on `/_m/t.js`.

## Which map view works best

The map can be drawn three ways, and on a wide screen each visitor is given one of them by chance. The choice lives in
the page's memory and is never stored, so a reload draws again. Someone who picks a view keeps it, and a link with
`?look=` in it is not part of the comparison. Compare visits by the first `arm` row that says `chance`: did they go on
to open a work, did they press a name, did they change to another view. Phones have one view and are left out.

## The rows

Each is `[seconds since the visit began, code, ...]`.

| Code | Then | |
|---|---|---|
| `pv` | page, `land` or `go`, word in the address, window width | a page was opened |
| `end` | page, seconds in front, deepest scroll %, times turned back | and left |
| `see` | thing, seconds, thing, seconds… | at least half on screen; `p:0/45` is a text of 45 words |
| `hov` | thing, seconds | the mouse rested on it |
| `opn` | work, seconds | its strip was open, or on a phone it was the row being read |
| `arm` | `map`, view, `chance` or `choice` | which way of drawing the map was on, and whether they were given it or picked it |
| `hld` | word or map name, 1 by hand or 0 on arrival | held; empty when let go |
| `clk` | thing, 1 or 0 if it does nothing, x ‰, y px, `m`ouse `t`ouch `k`eyboard | pressed |
| `rag` `stk` `ctx` `pul` | thing | pressed again and again; pressed but nothing opened in 2 s; right-clicked; map dragged along |
| `cpy` | `email`, `phone`, `other` | copied; never the text |
| `scr` | y px, page height | a scroll came to rest |
| `ply` `yt` | thing | a clip or YouTube video was started |
| `ht` | width, cell, count… | where the mouse was, on a grid 50 across and 40 px down (index and map) |
| `prf` | first byte, main picture, loaded, slowest answer to a press (ms), stutters, finished | speed |
| `err` `bad` | message and place; picture | something broke |
| `hid` `vis` `kbd` `pin` `rsz` | | tab hidden, shown; Tab key used; pinch zoom; turned or resized |

Things are named from the site's own ids and addresses: `w:xx@stack` a work and where it was, `k:installations@words` a
word, `n:coachella` a map name, `row:the-xx` a name in the list beside the map, `a:/info/@head` a link, `i:2` a picture, `b:software@filter` a filter over the list of all work, `grown` the growing picture, `bench` the moving picture the tools are tried on
on the contact page, `about` the line about the artist, `a:youtube.com/watch/<id>@tutorials` a video, `bare:…` something that isn't pressable.
