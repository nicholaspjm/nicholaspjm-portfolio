/** YouTube's privacy-enhanced host: same player, but it sets no tracking
 *  cookies until someone actually interacts with the video. */
const YT_EMBED = "https://www.youtube-nocookie.com/embed/";

/** A full player on the privacy-enhanced host, already playing without sound. */
export function ytNoCookie(url: string) {
  const u = new URL(url.replace(/^https:\/\/(www\.)?youtube\.com\/embed\//, YT_EMBED));
  for (const k of ["autoplay", "mute", "playsinline"]) u.searchParams.set(k, "1");
  u.searchParams.set("rel", "0");
  return u.href;
}

/** Muted, autoplaying, looping, chromeless YouTube embed URL. */
export function ytEmbed(id: string, start?: number) {
  const q = new URLSearchParams({
    autoplay: "1",
    mute: "1",
    controls: "0",
    loop: "1",
    playlist: id,
    playsinline: "1",
    modestbranding: "1",
    rel: "0",
  });
  if (start) q.set("start", String(start));
  return `${YT_EMBED}${id}?${q.toString()}`;
}

/** Plays a video over the picture in `host`, filling it. The picture stays until
 *  the video is running and YouTube has put its title and buttons away.
 *  Returns what takes it away again. */
export function playYt(host: HTMLElement, id: string, start?: number) {
  const f = document.createElement("iframe"), W = host.clientWidth, H = host.clientHeight;
  let wait: ReturnType<typeof setTimeout> | undefined;
  const hear = (e: MessageEvent) => {
    if (e.source !== f.contentWindow || wait) return;
    try {
      const m = JSON.parse(e.data); if (m.info !== 1 && m.info?.playerState !== 1) return;
      // a video without sound turns its subtitles on by itself
      for (const part of ["captions", "cc"]) f.contentWindow?.postMessage(JSON.stringify({ event: "command", func: "unloadModule", args: [part] }), "*");
      wait = setTimeout(() => { f.style.opacity = "1"; }, 3300);
    } catch {}
  };
  // laid out at a size the player is made for, then brought down to this one
  const w = Math.max(W, (H * 16) / 9), k = Math.min(1, w / 640);
  f.className = "film"; f.allow = "autoplay; encrypted-media"; f.tabIndex = -1; f.setAttribute("aria-hidden", "true");
  Object.assign(f.style, { opacity: "0", width: `${w / k}px`, height: `${(w * 9) / 16 / k}px`, transform: `translate(-50%, -50%) scale(${k})` });
  f.src = `${ytEmbed(id, start)}&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
  f.onload = () => f.contentWindow?.postMessage('{"event":"listening","id":1}', "*");
  addEventListener("message", hear); host.append(f);
  return () => { clearTimeout(wait); removeEventListener("message", hear); f.remove(); };
}
