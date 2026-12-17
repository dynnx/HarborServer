import assert from "node:assert/strict";
import { execFile, execFileSync } from "node:child_process";
import { createReadStream, statSync } from "node:fs";
import { mkdtemp, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { after, before, test } from "node:test";
import { setTimeout as wait } from "node:timers/promises";
import { promisify } from "node:util";
import { readCues } from "../src/media.js";
import { readPiece, rewritePlaylist } from "../src/playlist.js";
import { serve, site } from "./help.js";

const run = promisify(execFile);
let ready = true;
try {
  execFileSync("ffmpeg", ["-version"], { stdio: "ignore" });
} catch {
  ready = false;
}
const needs = { skip: ready ? false : "ffmpeg is not here" };
let videos;

before(async () => {
  if (!ready) return;
  videos = await mkdtemp(join(tmpdir(), "harbor-videos-"));
  const at = (name) => join(videos, name);
  const picture = ["-f", "lavfi", "-i", "testsrc2=size=320x180:rate=24:duration=60"];
  const sound = (hz) => ["-f", "lavfi", "-i", `sine=${hz}:duration=60`];
  const ff = (...args) => run("ffmpeg", ["-y", "-loglevel", "error", ...args]);
  const h264 = ["-c:v", "libx264", "-preset", "veryfast", "-bf", "2", "-g", "50", "-pix_fmt", "yuv420p"];
  await writeFile(at("a.srt"), "1\n00:00:01,000 --> 00:00:03,000\nFirst line\n\n2\n00:00:50,000 --> 00:00:52,000\nLate <i>line</i>\n");
  await ff(...picture, ...sound(440), ...h264, "-c:a", "aac", "-movflags", "+faststart", at("plain.mp4"));
  await ff(
    ...picture, ...sound(440), ...sound(880), "-i", at("a.srt"), "-map", "0", "-map", "1", "-map", "2", "-map", "3",
    ...h264, "-c:a:0", "ac3", "-c:a:1", "dca", "-strict", "-2", "-c:s", "srt",
    "-metadata:s:a:0", "language=eng", "-metadata:s:a:1", "language=spa", "-metadata:s:s:0", "language=eng", at("film.mkv"),
  );
  await ff(...picture, ...sound(440), "-c:v", "mpeg4", "-c:a", "ac3", at("old.avi"));
});
after(() => videos && rm(videos, { recursive: true, force: true }));

/** Serves the test videos with ranges, like a debrid service behind a redirect. */
async function shelf(t, log = []) {
  return site(t, (request, response) => {
    const { pathname } = new URL(request.url, "http://x");
    log.push({ path: pathname, range: request.headers.range, agent: request.headers["user-agent"] });
    if (pathname.startsWith("/go/")) return response.writeHead(302, { location: `/${basename(pathname)}` }).end();
    const path = join(videos ?? "", basename(pathname));
    const size = statSync(path).size;
    const match = /bytes=(\d+)-(\d*)/.exec(request.headers.range ?? "");
    const start = match ? Number(match[1]) : 0;
    const end = match?.[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
    response.writeHead(match ? 206 : 200, {
      "content-length": end - start + 1,
      "content-type": "text/html",
      "set-cookie": "a=b",
      ...(match ? { "content-range": `bytes ${start}-${end}/${size}` } : {}),
    });
    createReadStream(path, { start, end }).on("error", () => response.destroy()).pipe(response);
  });
}

const open = (s, body) => s.call("/api/media", { method: "POST", body });
const look = async (bytes, what) => {
  const file = join(videos, `look-${Math.random().toString(36).slice(2)}.ts`);
  await writeFile(file, bytes);
  const { stdout } = await run("ffprobe", ["-v", "error", "-show_entries", what, "-of", "csv=p=0", file]);
  return stdout.trim().split("\n");
};

test("a plain mp4 is passed on with ranges and a safe type", needs, async (t) => {
  const log = [];
  const other = await shelf(t, log);
  const s = await serve(t, { env: { HARBOR_ALLOW_HOSTS: `127.0.0.1:${other.port}` } });
  await s.enter();
  const { json } = await open(s, { url: `${other.url}/go/plain.mp4`, headers: { "User-Agent": "Player" } });
  assert.equal(json.kind, "file");
  const part = await s.call(json.src, { raw: true, headers: { range: "bytes=100-199" } });
  assert.equal(part.status, 206);
  assert.equal(part.headers.get("content-range"), `bytes 100-199/${statSync(join(videos, "plain.mp4")).size}`);
  assert.equal(part.headers.get("content-type"), "video/mp4");
  assert.equal(part.headers.get("set-cookie"), null);
  assert.equal((await part.arrayBuffer()).byteLength, 100);
  assert.equal(log.at(-1).agent, "Player");
  assert.equal(log.at(-1).path, "/plain.mp4", "the redirect is remembered");
  // Another session can't open it, even when it knows the address.
  const cookie = (await s.call("/api/login", { method: "POST", body: { password: "a long test password" } })).set.split(";")[0];
  assert.equal((await s.call(json.src, { cookie })).status, 404);
});

test("an mkv is cut at its own keyframes, with both audio tracks, subtitles and seeking", needs, async (t) => {
  const other = await shelf(t);
  const s = await serve(t, { env: { HARBOR_ALLOW_HOSTS: `127.0.0.1:${other.port}` } });
  await s.enter();
  const { json } = await open(s, { url: `${other.url}/film.mkv` });
  assert.equal(json.kind, "hls");
  assert.equal(json.video.converted, false);
  assert.deepEqual(json.audio.map((a) => [a.lang, a.codec]), [["eng", "ac3"], ["spa", "dts"]]);
  assert.deepEqual(json.subtitles.map((x) => x.lang), ["eng"]);
  const base = json.src.replace("master.m3u8", "");
  const get = async (name) => Buffer.from(await (await s.call(base + name, { raw: true })).arrayBuffer());
  assert.match((await get("master.m3u8")).toString(), /NAME="eng".*URI="a0_.m3u8"[\s\S]*NAME="spa".*URI="a1_.m3u8"/);
  const list = (await get("v.m3u8")).toString();
  const lengths = [...list.matchAll(/#EXTINF:([\d.]+)/g)].map((m) => Number(m[1]));
  assert.ok(Math.abs(lengths.reduce((a, b) => a + b) - 60) < 0.2);

  const firstFrame = async (name) => Number((await look(await get(name), "packet=pts_time"))[0].split(",")[0]);
  const starts = lengths.map((_, i) => lengths.slice(0, i).reduce((a, b) => a + b, 0));
  // In order, then a jump near the end, then back to the start.
  for (const n of [0, 1, 2, 6, 0, 5]) {
    assert.ok(Math.abs((await firstFrame(`v${n}.ts`)) - 10 - starts[n]) < 0.01, `video piece ${n}`);
    assert.ok(Math.abs((await firstFrame(`a1_${n}.ts`)) - 10 - starts[n]) < 0.1, `audio piece ${n}`);
  }
  assert.deepEqual([...new Set(await look(await get("a0_2.ts"), "stream=codec_name"))].filter(Boolean), ["aac"]);
  assert.equal((await look(await get("v2.ts"), "stream=codec_name"))[0], "h264");

  let cues = [];
  for (let i = 0; i < 40 && cues.length < 2; i += 1) {
    cues = JSON.parse((await get("subs/0?after=0")).toString()).cues;
    await wait(100);
  }
  assert.deepEqual(cues.map((c) => [c.start, c.text]).sort((a, b) => a[0] - b[0]), [[1, "First line"], [50, "Late <i>line</i>"]]);

  for (const bad of ["v999.ts", "a9_0.ts", "../../auth.json", "..%2f..%2fauth.json", "x", "subs/9"]) assert.equal((await s.call(base + bad)).status, 404, bad);
  await s.call("/api/media/end", { method: "POST", body: { id: json.id } });
  assert.equal((await s.call(json.src)).status, 404);
  assert.deepEqual(s.app.media.stats(), { open: 0, converting: 0 });
  assert.deepEqual(await readdir(join(s.data, "tmp")), []);
});

test("old formats are converted, and the pieces line up", needs, async (t) => {
  const other = await shelf(t);
  const s = await serve(t, { env: { HARBOR_ALLOW_HOSTS: `127.0.0.1:${other.port}` } });
  await s.enter();
  const { json } = await open(s, { url: `${other.url}/old.avi` });
  assert.equal(json.video.converted, true);
  const base = json.src.replace("master.m3u8", "");
  for (const n of [0, 9, 2]) {
    const answer = await s.call(`${base}v${n}.ts`, { raw: true });
    const frames = (await look(Buffer.from(await answer.arrayBuffer()), "packet=pts_time")).map((x) => Number(x.split(",")[0]));
    assert.ok(Math.abs(Math.min(...frames) - 10 - n * 4) < 0.05, `piece ${n} starts at ${Math.min(...frames)}`);
    assert.ok(frames.length >= 94 && frames.length <= 98, `piece ${n} has ${frames.length} frames`);
  }
});

test("ffmpeg is held back while nobody asks, and stops with the server", needs, async (t) => {
  const other = await shelf(t);
  const s = await serve(t, { env: { HARBOR_ALLOW_HOSTS: `127.0.0.1:${other.port}` } });
  await s.enter();
  const { json } = await open(s, { url: `${other.url}/old.avi` });
  await s.call(json.src.replace("master.m3u8", "v0.ts"), { raw: true });
  await s.close();
  const { stdout } = await run("ps", ["-axo", "command"]).catch(() => ({ stdout: "" }));
  assert.ok(!stdout.split("\n").some((line) => line.includes("ffmpeg") && line.includes("segment_times") && line.includes("127.0.0.1")));
  assert.ok(!(await readdir(s.data)).includes("tmp"));
});

test("a file can't make ffmpeg open other addresses", needs, async (t) => {
  let touched = 0;
  const inside = await site(t, (_, response) => {
    touched += 1;
    response.end("secret");
  });
  const bad = {
    "/list.m3u8": `#EXTM3U\n#EXT-X-TARGETDURATION:5\n#EXTINF:5,\nhttp://127.0.0.1:${inside.port}/secret\n#EXT-X-ENDLIST\n`,
    "/concat.mkv": `ffconcat version 1.0\nfile 'http://127.0.0.1:${inside.port}/secret'\n`,
    "/page.mp4": "<html>hello</html>",
  };
  const other = await site(t, (request, response) => {
    const body = Buffer.from(bad[request.url] ?? "");
    const range = /bytes=(\d+)-(\d*)/.exec(request.headers.range ?? "");
    const start = Number(range?.[1] ?? 0);
    response.writeHead(range ? 206 : 200, { "content-range": `bytes ${start}-${body.length - 1}/${body.length}` }).end(body.subarray(start));
  });
  const s = await serve(t, { env: { HARBOR_ALLOW_HOSTS: `127.0.0.1:${other.port}` } });
  await s.enter();
  const list = (await open(s, { url: `${other.url}/list.m3u8` })).json;
  assert.equal(list.kind, "playlist");
  const text = await (await s.call(list.src, { raw: true })).text();
  const piece = text.split("\n").find((line) => line.startsWith("/media/"));
  assert.ok(piece, text);
  const answer = await s.call(piece);
  assert.equal(answer.status, 502);
  assert.match(answer.json.error, /home network/);
  assert.equal((await open(s, { url: `${other.url}/concat.mkv` })).status, 502);
  assert.equal((await open(s, { url: `${other.url}/page.mp4` })).status, 502);
  assert.equal((await open(s, { url: `http://127.0.0.1:${inside.port}/x` })).status, 502);
  assert.equal(touched, 0);
});

test("playlist addresses are signed", () => {
  const secret = Buffer.alloc(32, 1);
  const made = [];
  const text = rewritePlaylist('#EXTM3U\n#EXT-X-KEY:METHOD=AES-128,URI="k.bin"\n#EXTINF:4,\nseg/1.ts?x=1\n#EXT-X-MAP:URI="data:a,b"\n', "https://cdn.example/live/index.m3u8", (url) => {
    made.push(url);
    return "X";
  });
  assert.deepEqual(made, ["https://cdn.example/live/k.bin", "https://cdn.example/live/seg/1.ts?x=1"]);
  assert.equal(text, '#EXTM3U\n#EXT-X-KEY:METHOD=AES-128,URI="X"\n#EXTINF:4,\nX\n#EXT-X-MAP:URI="data:a,b"\n');
  assert.equal(readPiece(secret, "AAAAAAAAAAAAAAAAAAAAAA", Buffer.from("https://evil.example").toString("base64url")), null);
});

test("subtitles are read without the half-written end", () => {
  const cues = readCues("WEBVTT\n\n00:01.000 --> 00:02.500\nOne\nTwo\n\n01:00:00.000 --> 01:00:01.000\nHalf");
  assert.deepEqual(cues, [{ start: 1, end: 2.5, text: "One\nTwo" }]);
});
