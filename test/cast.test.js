import assert from "node:assert/strict";
import { execFile, execFileSync } from "node:child_process";
import { createReadStream, statSync } from "node:fs";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import http from "node:http";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { after, before, test } from "node:test";
import { setTimeout as wait } from "node:timers/promises";
import { promisify } from "node:util";
import { packMessage, readMessage } from "../src/cast/chromecast.js";
import { CAST_SERVICE, mdnsQuestion, readMdns, readSsdp } from "../src/cast/discover.js";
import { describeDlna } from "../src/cast/dlna.js";
import { addressFacing, callHome, homeAddress } from "../src/cast/home.js";
import { srt } from "../src/cast/index.js";
import { serve, site } from "./help.js";
import { fakeChromecast, fakeDlna, fakeRoku } from "./receivers.js";

const run = promisify(execFile);
const have = (command, ...args) => {
  try {
    execFileSync(command, args, { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
};
const needs = { skip: have("ffmpeg", "-version") && have("openssl", "version") ? false : "ffmpeg or openssl is not here" };
let videos;

before(async () => {
  if (needs.skip) return;
  videos = await mkdtemp(join(tmpdir(), "harbor-cast-"));
  const at = (name) => join(videos, name);
  const ff = (...args) => run("ffmpeg", ["-y", "-loglevel", "error", "-f", "lavfi", "-i", "testsrc2=size=320x180:rate=24:duration=40", ...args]);
  const sound = (hz) => ["-f", "lavfi", "-i", `sine=${hz}:duration=40`];
  const h264 = ["-c:v", "libx264", "-preset", "veryfast", "-g", "48", "-pix_fmt", "yuv420p"];
  await writeFile(at("a.srt"), "1\n00:00:01,000 --> 00:00:03,000\nFirst line\n\n2\n00:00:30,000 --> 00:00:32,000\nLate line\n");
  await ff(...sound(440), ...h264, "-c:a", "aac", "-movflags", "+faststart", at("plain.mp4"));
  await ff(
    ...sound(440), ...sound(880), "-i", at("a.srt"), "-map", "0", "-map", "1", "-map", "2", "-map", "3",
    ...h264, "-c:a", "ac3", "-c:s", "srt", at("film.mkv"),
  );
});
after(() => videos && rm(videos, { recursive: true, force: true }));

/** A signed-in server with one pretend television in its list. */
async function ready(t, tv, env = {}) {
  t.after(() => tv.close());
  const shelf = await site(t, (request, response) => {
    const path = join(videos, basename(new URL(request.url, "http://x").pathname));
    const { size } = statSync(path);
    const range = /bytes=(\d+)-(\d*)/.exec(request.headers.range ?? "");
    const start = range ? Number(range[1]) : 0;
    const end = range?.[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    response.writeHead(range ? 206 : 200, { "content-length": end - start + 1, "accept-ranges": "bytes", ...(range ? { "content-range": `bytes ${start}-${end}/${size}` } : {}) });
    createReadStream(path, { start, end }).on("error", () => response.destroy()).pipe(response);
  });
  const s = await serve(t, { env: { HARBOR_ALLOW_HOSTS: `127.0.0.1:${shelf.port}`, HARBOR_TEST_CAST_LOOPBACK: "1", HARBOR_CAST_DISCOVERY: "0", ...env } });
  await s.enter();
  const ask = async (name, body) => {
    const { status, json } = await s.call(`/api/cast/${name}`, body === undefined ? {} : { method: "POST", body });
    return { status, ...json };
  };
  const added = await ask("add", { address: `127.0.0.1:${tv.port}` });
  assert.equal(added.status, 200, added.error);
  const device = added.devices[0];
  return { s, ask, device, load: (name, more = {}) => ask("load", { device: device.id, url: `${shelf.url}/${name}`, title: "Film", ...more }) };
}

const near = (a, b, by = 1.5) => assert.ok(Math.abs(a - b) <= by, `${a} is not near ${b}`);
async function until(what, ms = 10_000) {
  for (const ends = Date.now() + ms; Date.now() < ends; await wait(50)) if (await what()) return;
  assert.fail("It did not happen in time.");
}

test("only home addresses can be a screen", async () => {
  for (const ip of ["192.168.1.4", "10.0.0.9", "172.31.0.1"]) assert.ok(homeAddress(ip));
  for (const ip of ["127.0.0.1", "8.8.8.8", "169.254.169.254", "172.32.0.1", "100.64.0.1", "0.0.0.0", "::1", "tv.local", "192.168.1", ""]) assert.ok(!homeAddress(ip), ip);
  await assert.rejects(callHome({ host: "127.0.0.1", port: 80, path: "/" }), /not an address in your home/);
  assert.equal(addressFacing("10.1.2.3", [{ address: "192.168.1.2", netmask: "255.255.255.0" }, { address: "10.1.0.9", netmask: "255.255.0.0" }]), "10.1.0.9");
});

test("messages to a Chromecast survive the trip", () => {
  const message = { source: "sender-0", destination: "receiver-0", namespace: "urn:x", payload: { type: "LOAD", title: "é".repeat(200) } };
  const bytes = packMessage(message);
  assert.equal(bytes.readUInt32BE(0), bytes.length - 4);
  assert.deepEqual(readMessage(bytes.subarray(4)), message);
  assert.throws(() => readMessage(bytes.subarray(4, 40)));
});

test("answers from the network are only believed about their sender", () => {
  const answer = (location) => `HTTP/1.1 200 OK\r\nST: urn:schemas-upnp-org:device:MediaRenderer:1\r\nLOCATION: ${location}\r\nUSN: uuid:a-1::x\r\n\r\n`;
  assert.equal(readSsdp(answer("http://192.168.1.9:80/d.xml"), "192.168.1.9").id, "a-1");
  assert.equal(readSsdp(answer("http://192.168.1.1/d.xml"), "192.168.1.9"), null);
  assert.equal(readSsdp(answer("https://192.168.1.9/d.xml"), "192.168.1.9"), null);
  assert.equal(readSsdp("nonsense", "192.168.1.9"), null);

  const name = (text) => Buffer.concat([...text.split(".").map((l) => Buffer.from([l.length, ...Buffer.from(l)])), Buffer.from([0])]);
  const record = (owner, type, data) => {
    const head = Buffer.alloc(10);
    head.writeUInt16BE(type, 0);
    head.writeUInt16BE(1, 2);
    head.writeUInt16BE(data.length, 8);
    return Buffer.concat([name(owner), head, data]);
  };
  const head = Buffer.alloc(12);
  head.writeUInt16BE(3, 6);
  const service = `tv.${CAST_SERVICE}`;
  const packet = Buffer.concat([
    head,
    // The name of the instance ends in a pointer to the name at the start, as real answers do.
    record(CAST_SERVICE, 12, Buffer.from([2, 116, 118, 0xc0, 12])),
    record(service, 33, Buffer.concat([Buffer.from([0, 0, 0, 0, 0x1f, 0x49]), name("x.local")])),
    record(service, 16, Buffer.from("\u0005fn=TV\u0004ca=5")),
  ]);
  const [ptr, srv, txt] = readMdns(packet);
  assert.equal(ptr.labels.join("."), service);
  assert.equal(srv.port, 8009);
  assert.deepEqual(txt.fields, { fn: "TV", ca: "5" });
  assert.throws(() => readMdns(packet.subarray(0, packet.length - 3)));
  const loop = Buffer.concat([head.fill(0, 6).fill(1, 5, 6), Buffer.from([0xc0, 12, 0, 12, 0, 1])]);
  assert.throws(() => readMdns(loop));
  assert.equal(mdnsQuestion([[CAST_SERVICE, 12]]).readUInt16BE(4), 1);
});

test("subtitles for a TV start where its stream starts", () => {
  const cues = [{ start: 1, end: 3, text: "a" }, { start: 30, end: 32.5, text: "b\nc" }];
  assert.equal(srt(cues, 20), "1\r\n00:00:10,000 --> 00:00:12,500\r\nb\r\nc\r\n");
});

test("a TV that points its controls at another device is left out", needs, async (t) => {
  const tv = await fakeDlna({ control: "http://192.168.1.1/admin" });
  t.after(() => tv.close());
  assert.equal(await describeDlna({ host: "127.0.0.1", locations: [[tv.port, "/dmr"]], loopback: true, guess: false }), null);
});

test("adding a screen: signed in, at home, and remembered", needs, async (t) => {
  const roku = await fakeRoku();
  const { s, ask, device } = await ready(t, roku);
  assert.equal(device.name, "Bedroom & Roku");
  assert.equal((await s.call("/api/cast/devices", { cookie: "" })).status, 401);
  assert.equal((await s.call("/api/cast/devices", { headers: { "x-harbor": "0" } })).status, 403);
  for (const address of ["8.8.8.8", "169.254.169.254", "router.local", "192.168.1.1/admin", "::1"]) assert.equal((await ask("add", { address })).status, 400, address);
  assert.equal((await ask("add", { address: "127.0.0.1:9" })).status, 404);
  const list = await ask("devices");
  assert.deepEqual(list.devices.map((d) => [d.kind, d.added]), [["roku", true]]);
  assert.equal(list.searched, false);
  assert.match(await readFile(join(s.data, "cast-devices.json"), "utf8"), /Bedroom/);
  await ask("remove", { id: device.id });
  assert.deepEqual((await ask("devices")).devices, []);
  assert.equal((await ask("load", { device: "http://192.168.1.1/", url: "http://x/" })).status, 404);
  assert.equal((await ask("harbors/ask", { host: "127.0.0.1", port: roku.port, method: "POST", path: "/remote/v1/open" })).status, 404);
});

test("without the test switch nothing on this computer can be added", async (t) => {
  const s = await serve(t, { env: { HARBOR_CAST_DISCOVERY: "0" } });
  await s.enter();
  const { status } = await s.call("/api/cast/add", { method: "POST", body: { address: "127.0.0.1" } });
  assert.equal(status, 400);
});

test("Chromecast: the file itself, pause, jump, volume, a lost connection, stop", needs, async (t) => {
  const tv = await fakeChromecast();
  const { s, ask, load } = await ready(t, tv);
  const cues = [{ start: 1, end: 2, text: "Hello" }];
  const loaded = await load("plain.mp4", { at: 12, cues });
  assert.equal(loaded.status, 200, loaded.error);
  assert.equal(loaded.stream, "direct");
  const { media, currentTime, activeTrackIds } = tv.loads[0];
  assert.equal(currentTime, 12);
  assert.equal(media.contentType, "video/mp4");
  assert.deepEqual(activeTrackIds, [1]);
  assert.match(media.contentId, /^http:\/\/127\.0\.0\.1:\d+\/cast\/[\w-]{43}\/file$/);
  assert.equal(tv.watched[0].bytes, statSync(join(videos, "plain.mp4")).size);
  assert.deepEqual([tv.watched[0].parts[0].status, tv.watched[0].parts[0].open], [206, "*"]);
  assert.equal(tv.watched[1].parts[0].type, "text/vtt; charset=utf-8");

  let { status } = await ask("status");
  assert.equal(status.player_state, "PLAYING");
  near(status.position_sec, 12);
  await ask("pause", {});
  await ask("seek", { at: 30 });
  ({ status } = await ask("status"));
  assert.equal(status.player_state, "PAUSED");
  near(status.position_sec, 30);
  assert.deepEqual(await ask("volume", { level: 80 }), { status: 200, supported: true, level: 80, muted: false });
  tv.cut();
  await until(() => tv.sockets.size === 0);
  await wait(100);
  ({ status } = await ask("status"));
  assert.equal(status.player_state, "PAUSED");

  // The link is for this one video, and only while the cast lives.
  const link = media.contentId;
  const code = async (url, options) => (await fetch(url, options)).status;
  const base = link.slice(0, -"file".length);
  assert.equal(await code(link, { method: "HEAD" }), 200);
  const other = base.replace(/\/([\w-])([\w-]{42})\/$/, (_, a, rest) => `/${a === "A" ? "B" : "A"}${rest}/`);
  assert.equal(await code(`${other}file`), 404);
  assert.equal(await code(link, { method: "POST" }), 405);
  for (const path of ["master.m3u8", "v0.ts", "from0.ts", "u/a/b", "..%2f..%2fapi/state", "%2e%2e/%2e%2e/api/state", "../../index.html", "file/../../x", "subs.srt/..", "", "cast-devices.json"]) {
    const answer = await fetch(base + path, { redirect: "manual" });
    assert.ok([401, 403, 404, 302].includes(answer.status), `${path}: ${answer.status}`);
  }
  assert.equal(await code(link, { headers: { host: "evil.example" } }), 200, "fetch does not send another host");
  const named = await new Promise((resolve) => http.get(link, { headers: { host: "evil.example" } }, (answer) => resolve(answer.statusCode)));
  assert.equal(named, 421);
  const opened = await s.call("/api/media", { method: "POST", body: { url: "http://127.0.0.1:1/" } });
  assert.equal(opened.status, 502);

  await ask("stop", {});
  assert.equal(tv.app, null);
  assert.equal(await code(link), 404);
  assert.equal((await ask("status")).status, null);
});

test("links of two casts don't open each other's video, and signing out ends them", needs, async (t) => {
  const tv = await fakeChromecast();
  const { s, load } = await ready(t, tv);
  await load("plain.mp4");
  const first = tv.loads[0].media.contentId;
  await load("film.mkv");
  const second = tv.loads[1].media.contentId;
  assert.match(second, /master\.m3u8$/);
  assert.equal((await fetch(first)).status, 404, "the link before this one is dead");
  assert.equal((await fetch(second.replace("master.m3u8", "file"))).status, 404);
  assert.equal((await fetch(second)).status, 200);
  const now = Date.now;
  const later = t.mock.method(Date, "now", () => now() + 13 * 3_600_000);
  assert.equal((await fetch(second)).status, 404, "a link ends by itself");
  later.mock.restore();
  assert.equal((await fetch(second)).status, 200);
  await s.call("/api/logout", { method: "POST", body: {} });
  assert.equal((await fetch(second)).status, 404);
  assert.equal(tv.app, null);
});

test("Chromecast: a film it can't read comes as one stream with the chosen sound and subtitles", needs, async (t) => {
  const tv = await fakeChromecast();
  const { load } = await ready(t, tv);
  const loaded = await load("film.mkv", { audioTrack: 1, subtitleTrack: 0 });
  assert.equal(loaded.status, 200, loaded.error);
  const [{ lists, parts }] = tv.watched;
  assert.match(lists[0], /TYPE=SUBTITLES/);
  assert.doesNotMatch(lists[0], /TYPE=AUDIO/);
  assert.ok(parts.every((part) => part.status === 200 && part.open === "*"), JSON.stringify(parts));
  assert.deepEqual(tv.active, [7]);
  const base = tv.loads[0].media.contentId.replace("master.m3u8", "");
  const words = await (await fetch(`${base}s0.vtt`)).text();
  assert.match(words, /X-TIMESTAMP-MAP=MPEGTS:900000,LOCAL:00:00:00.000/);
  assert.match(words, /00:00:01.000 --> 00:00:03.000\nFirst line/);
  const bytes = Buffer.from(await (await fetch(`${base}v1.ts`)).arrayBuffer());
  const piece = join(videos, "piece.ts");
  await writeFile(piece, bytes);
  const { stdout } = await run("ffprobe", ["-v", "error", "-show_entries", "stream=codec_name,channels", "-of", "csv=p=0", piece]);
  assert.match(stdout, /h264/);
  assert.match(stdout, /aac,2/);
});

test("a receiver that refuses the file gets it converted", needs, async (t) => {
  const tv = await fakeChromecast({ refuse: ({ media }) => media.contentId.endsWith("/file") });
  const { load } = await ready(t, tv);
  const loaded = await load("plain.mp4");
  assert.equal(loaded.status, 200, loaded.error);
  assert.deepEqual(tv.loads.map((one) => one.media.contentId.split("/").at(-1)), ["file", "master.m3u8"]);
  const never = await fakeChromecast({ refuse: () => true });
  const again = await ready(t, never);
  const answer = await again.load("plain.mp4");
  assert.equal(answer.status, 502);
  assert.match(answer.error, /could not play this video/);
  assert.equal((await fetch(never.loads[1].media.contentId)).status, 404);
});

test("Roku: plays, pauses, jumps and shows subtitles inside the stream", needs, async (t) => {
  const tv = await fakeRoku();
  const { ask, load } = await ready(t, tv);
  const loaded = await load("plain.mp4", { at: 5, cues: [{ start: 5, end: 7, text: "Hi" }] });
  assert.equal(loaded.status, 200, loaded.error);
  await until(() => tv.watched.length);
  assert.equal(tv.launches[0].videoFormat, "hls");
  assert.equal(tv.launches[0].startMS, "5000");
  assert.match(tv.watched[0].lists[0], /TYPE=SUBTITLES/);
  await ask("pause", {});
  assert.equal(tv.clock.state, "PAUSED");
  await ask("pause", {});
  assert.equal(tv.clock.state, "PAUSED");
  await ask("play", {});
  assert.equal(tv.clock.state, "PLAYING");
  await ask("seek", { at: 20 });
  await until(() => tv.watched.length === 2);
  near((await ask("status")).status.position_sec, 20);
  await ask("stop", {});
  assert.equal(tv.log.at(-1), "POST /keypress/Home");

  const bare = await ready(t, await fakeRoku({ channel: false }));
  const answer = await bare.load("plain.mp4");
  assert.equal(answer.error, "ROKU_MEDIA_ASSISTANT_MISSING");
});

test("DLNA: one long stream that starts again somewhere else for a jump", needs, async (t) => {
  const tv = await fakeDlna();
  const { ask, load } = await ready(t, tv);
  const loaded = await load("film.mkv", { at: 21, cues: [{ start: 30, end: 32, text: "Late" }] });
  assert.equal(loaded.status, 200, loaded.error);
  await until(() => tv.watched.length);
  const [{ parts }] = tv.watched;
  assert.equal(parts[0].type, "video/mpeg");
  assert.ok(parts[0].size > 100_000);
  assert.match(tv.uris[0].uri, /from\d+\.ts$/);
  assert.match(tv.uris[0].about, /video\/mpeg:DLNA.ORG_OP=00/);
  near((await ask("status")).status.position_sec, 20, 3);
  const words = await (await fetch(tv.uris[0].uri.replace(/from\d+\.ts$/, "subs.srt"))).text();
  assert.match(words, /00:00:(09|1\d),\d{3} --> /);
  await ask("pause", {});
  assert.equal((await ask("status")).status.player_state, "PAUSED");
  await ask("seek", { at: 2 });
  assert.match(tv.uris[1].uri, /from0\.ts$/);
  near((await ask("status")).status.position_sec, 1, 2);
  assert.equal((await ask("volume", { level: 35, muted: true })).level, 35);
  assert.equal(tv.muted, true);
  await ask("stop", {});
  assert.equal(tv.log.at(-1), "Stop");
});

test("DLNA: a plain file is handed on as it is and can be moved", needs, async (t) => {
  const tv = await fakeDlna();
  const { ask, load } = await ready(t, tv);
  assert.equal((await load("plain.mp4", { at: 10 })).status, 200);
  assert.match(tv.uris[0].uri, /\/file$/);
  near((await ask("status")).status.position_sec, 10, 2);
  await ask("seek", { at: 25 });
  near((await ask("status")).status.position_sec, 25, 2);
  assert.equal(tv.uris.length, 1);
});
