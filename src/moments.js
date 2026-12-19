// One picture, a short piece of sound or the next lines of a video that is open, for a Subling
// card. The page names the video by its address, but only a video it has already opened counts:
// this never opens an address by itself.
import { grab } from "./ffmpeg.js";
import { createGate } from "./relay.js";

const MAX_AT_ONCE = 4;
const SPACE = 8 * 1024 * 1024;

const number = (value, low, high) => {
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(Math.max(n, low), high) : low;
};

/** `fail` makes the error a page is shown. `find(url, owner)` gives the open video, or nothing. */
export function createMoments({ ffmpeg, relay, find, cuesOf, fail }) {
  let busy = 0;

  async function run(source, size, args, time) {
    if (!ffmpeg) throw fail("This needs ffmpeg, and it isn't installed on the server.", 501);
    if (!size) throw fail("This video can't be read at one moment.", 409);
    if (busy >= MAX_AT_ONCE) throw fail("The server is busy.", 503);
    busy += 1;
    const route = relay.add(source, size, createGate());
    try {
      return await grab(ffmpeg, route.address, args, { time, space: SPACE });
    } finally {
      route.remove();
      busy -= 1;
    }
  }

  const open = (url, owner) => {
    const session = find(String(url), owner);
    if (!session) throw fail("This video is no longer open.", 404);
    return session;
  };

  return {
    async frame({ url, time, maxW }, owner) {
      const { source, size } = open(url, owner);
      const width = Math.round(number(maxW, 160, 1920));
      const bytes = await run(source, size, {
        before: ["-ss", number(time, 0, 1e6).toFixed(3)],
        after: ["-frames:v", "1", "-an", "-sn", "-vf", `scale='min(${width},iw)':-2`, "-q:v", "3", "-f", "image2", "-c:v", "mjpeg"],
      }, 25_000);
      if (bytes.length < 500) throw fail("No picture at that moment.", 404);
      return { data: bytes.toString("base64") };
    },
    async audio({ url, start, end, track }, owner) {
      const session = open(url, owner);
      const { source, size } = session.sound ?? session;
      const from = number(start, 0, 1e6);
      const bytes = await run(source, size, {
        before: ["-ss", from.toFixed(3)],
        after: [
          "-map", `0:a:${Math.round(number(track, 0, 64))}?`, "-t", number(Number(end) - from, 0.3, 60).toFixed(3),
          "-vn", "-sn", "-ac", "2", "-ar", "48000", "-c:a", "libopus", "-b:a", "64k", "-f", "ogg",
        ],
      }, 40_000);
      if (bytes.length < 1000) throw fail("No sound at that moment.", 404);
      return { data: bytes.toString("base64") };
    },
    /** What is known of a subtitle inside the file: the part that was made into pieces so far. */
    async lines({ url, track, from, length }, owner) {
      const cues = await cuesOf(open(url, owner), Math.round(number(track, 0, 1000)));
      const start = number(from, 0, 1e6);
      const end = start + number(length, 1, 3600);
      return { lines: cues.filter((cue) => cue.end >= start && cue.start <= end).sort((a, b) => a.start - b.start) };
    },
  };
}
