// Calls and videos that an add-on's code chose: public addresses only, with limits of their own.
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { createReadStream, statSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { test } from "node:test";
import { promisify } from "node:util";
import { createGuard } from "../src/guard.js";
import { connect, folder, pretendInternet, serve, site } from "./help.js";

const run = promisify(execFile);
const ADDON = { limit: 1000, timeout: 5000 };

async function signedIn(t, options) {
  const s = await serve(t, options);
  const cookie = await s.enter();
  const { ticket } = (await s.call("/api/state")).json;
  const page = await connect(s, { cookie, ticket });
  t.after(() => page.ws.terminate());
  return { s, cookie, ticket, ask: page.ask };
}

test("an add-on's call needs a signed-in page of this server", async (t) => {
  const { s, cookie, ticket } = await signedIn(t);
  await assert.rejects(connect(s, { cookie: "", ticket }), /401/);
  await assert.rejects(connect(s, { cookie, ticket: "wrong" }), /403/);
  await assert.rejects(connect(s, { cookie, ticket, origin: "https://evil.example" }), /403/);
  const media = { url: "http://video.example/a.mp4", addon: true };
  assert.equal((await s.call("/api/media", { method: "POST", body: media, cookie: "none=1" })).status, 401);
});

test("an add-on never reaches the home network, not even what the owner allowed", async (t) => {
  const seen = [];
  const home = await site(t, (request, response) => {
    seen.push(request.headers.host);
    response.end("secret");
  });
  const away = await site(t, (request, response) => {
    const to = new URL(request.url, "http://x").searchParams.get("to");
    response.writeHead(302, { location: to }).end();
  });
  const resolve = pretendInternet(t, { "nas.example": "127.0.0.1", "meta.example": "169.254.169.254" });
  const allow = `127.0.0.1:${home.port},nas.example:${home.port}`;
  const { s, ask } = await signedIn(t, { resolve, env: { HARBOR_ALLOW_HOSTS: allow } });

  assert.equal((await ask({ url: `http://nas.example:${home.port}/` })).text, "secret", "the app itself may");
  assert.equal(seen.length, 1);
  const inside = [`http://127.0.0.1:${home.port}/`, `http://nas.example:${home.port}/`, `http://[::1]:${home.port}/`, "http://meta.example/", `http://127.0.0.1:${s.port}/api/state`];
  for (const url of inside) {
    await assert.rejects(ask({ url, addon: ADDON }), /home network/, url);
    const jump = `http://away.example:${away.port}/?to=${encodeURIComponent(url)}`;
    await assert.rejects(ask({ url: jump, addon: ADDON }), /home network/, `a redirect to ${url}`);
    const video = await s.call("/api/media", { method: "POST", body: { url: jump, addon: true } });
    assert.equal(video.status, 502);
    assert.match(video.json.error, /home network/);
  }
  const apart = { url: `http://away.example:${away.port}/`, addon: true, audio: { url: inside[1] } };
  assert.match((await s.call("/api/media", { method: "POST", body: apart })).json.error, /home network/);
  assert.equal(seen.length, 1, "nothing reached it");
});

test("a list of video pieces can't lead an add-on's video into the home network", async (t) => {
  const seen = [];
  const home = await site(t, (request, response) => {
    seen.push(request.url);
    response.end("secret");
  });
  const resolve = pretendInternet(t, { "nas.example": "127.0.0.1" });
  const away = await site(t, (_, response) =>
    response.end(`#EXTM3U\n#EXT-X-TARGETDURATION:4\n#EXTINF:4,\nhttp://nas.example:${home.port}/1.ts\n#EXT-X-ENDLIST\n`),
  );
  const { s } = await signedIn(t, { resolve, env: { HARBOR_ALLOW_HOSTS: `nas.example:${home.port}` } });
  const { json } = await s.call("/api/media", { method: "POST", body: { url: `http://cdn.example:${away.port}/list.m3u8`, addon: true } });
  assert.equal(json.kind, "playlist");
  const list = await (await s.call(json.src, { raw: true })).text();
  const piece = list.split("\n").find((line) => line.startsWith("/media/"));
  const answer = await s.call(piece);
  assert.equal(answer.status, 502);
  assert.match(answer.json.error, /home network/);
  assert.deepEqual(seen, []);
});

test("an add-on's answer has a size and a time limit", async (t) => {
  const resolve = pretendInternet(t);
  const other = await site(t, (request, response) => {
    if (request.url === "/named") return response.end("x".repeat(1001));
    if (request.url === "/fits") return response.end("x".repeat(1000));
    if (request.url === "/slow") return;
    response.write("x".repeat(600));
    setTimeout(() => response.end("x".repeat(600)), 20);
  });
  const { ask } = await signedIn(t, { resolve });
  const at = (path) => `http://site.example:${other.port}${path}`;
  assert.equal((await ask({ url: at("/fits"), addon: ADDON })).text.length, 1000);
  await assert.rejects(ask({ url: at("/named"), addon: ADDON }), /too big/);
  await assert.rejects(ask({ url: at("/unnamed"), addon: ADDON }), /too big/);
  await assert.rejects(ask({ url: at("/slow"), addon: { limit: 10, timeout: 1 } }), /too long/);
});

test("an add-on keeps its own cookies, and they stay with the site they are for", async (t) => {
  const seen = [];
  const other = await site(t, (request, response) => {
    seen.push([request.headers.host.split(":")[0], request.url, request.headers.cookie, request.headers.authorization]);
    const headers = { "set-cookie": ["a=1; Path=/", "b=2"] };
    if (request.url === "/same") return response.writeHead(302, { ...headers, location: "/end" }).end();
    if (request.url === "/other") return response.writeHead(302, { ...headers, location: `http://two.example:${other.port}/end` }).end();
    response.writeHead(200, headers).end("ok");
  });
  const { cookie, ask } = await signedIn(t, { resolve: pretendInternet(t) });
  const headers = { Cookie: "mine=1", Authorization: "Bearer mine", "Sec-Fetch-Mode": "cors", "X-Harbor": "1" };
  const at = (path) => `http://one.example:${other.port}${path}`;

  const answer = await ask({ url: at("/end"), headers, addon: ADDON });
  assert.equal(answer.headers["set-cookie"], "a=1; Path=/\nb=2");
  await ask({ url: at("/same"), headers, addon: ADDON });
  await ask({ url: at("/other"), headers, addon: ADDON });
  const stop = await ask({ url: at("/other"), headers, redirect: "manual", addon: ADDON });
  assert.equal(stop.status, 302);
  assert.equal(stop.headers.location, `http://two.example:${other.port}/end`);
  assert.equal(stop.headers["set-cookie"], "a=1; Path=/\nb=2");
  await ask({ url: at("/end"), headers });
  assert.deepEqual(seen, [
    ["one.example", "/end", "mine=1", "Bearer mine"],
    ["one.example", "/same", "mine=1", "Bearer mine"],
    ["one.example", "/end", "mine=1", "Bearer mine"],
    ["one.example", "/other", "mine=1", "Bearer mine"],
    ["two.example", "/end", undefined, undefined],
    ["one.example", "/other", "mine=1", "Bearer mine"],
    ["one.example", "/end", undefined, "Bearer mine"],
  ]);
  const ours = cookie.split("=")[1];
  assert.ok(!JSON.stringify(seen).includes(ours), "the Harbor session went nowhere");
});

test("the advice to allow an address is not given for add-ons", () => {
  const { check } = createGuard({ allow: ["10.0.0.1"], publicOnly: true });
  assert.throws(() => check("http://10.0.0.1/"), (error) => error.code === "EBLOCKED" && !/HARBOR_ALLOW_HOSTS/.test(error.message));
});

const hasFfmpeg = await run("ffmpeg", ["-version"]).then(() => true, () => false);

test("a video whose sound is a file of its own plays as one, and each part gets its own headers", { skip: !hasFfmpeg && "ffmpeg is not here" }, async (t) => {
  const videos = await folder(t);
  const ff = (...args) => run("ffmpeg", ["-y", "-loglevel", "error", "-f", "lavfi", "-i", ...args]);
  await ff(
    "testsrc2=size=320x180:rate=24:duration=60", "-c:v", "libx264", "-preset", "veryfast", "-bf", "2", "-g", "50", "-pix_fmt", "yuv420p",
    "-movflags", "+dash+global_sidx+frag_keyframe+empty_moov+default_base_moof", join(videos, "picture.mp4"),
  );
  await ff("sine=440:duration=60", "-c:a", "libopus", join(videos, "sound.webm"));
  const seen = new Set();
  const other = await site(t, (request, response) => {
    const name = basename(new URL(request.url, "http://x").pathname);
    seen.add(`${name} ${request.headers.referer} ${request.headers.cookie}`);
    const { size } = statSync(join(videos, name));
    const [, from, to] = /bytes=(\d+)-(\d*)/.exec(request.headers.range ?? "") ?? [];
    const start = Number(from ?? 0);
    const end = to ? Math.min(Number(to), size - 1) : size - 1;
    response.writeHead(from ? 206 : 200, { "content-length": end - start + 1, "content-range": `bytes ${start}-${end}/${size}` });
    createReadStream(join(videos, name), { start, end }).on("error", () => response.destroy()).pipe(response);
  });
  const { s } = await signedIn(t, { resolve: pretendInternet(t) });
  const { json } = await s.call("/api/media", {
    method: "POST",
    body: {
      url: `http://one.example:${other.port}/picture.mp4`,
      headers: { Referer: "http://one.example/", Cookie: "p=1" },
      audio: { url: `http://two.example:${other.port}/sound.webm`, headers: { Referer: "http://two.example/", Cookie: "s=1" } },
      addon: true,
    },
  });
  assert.equal(json.kind, "hls", json.error);
  assert.equal(json.video.converted, false, "cut at the pieces the file itself lists");
  assert.equal(json.audio.length, 1);
  assert.deepEqual([...seen].sort(), ["picture.mp4 http://one.example/ p=1", "sound.webm http://two.example/ s=1"]);

  const base = json.src.replace("master.m3u8", "");
  const get = async (name) => Buffer.from(await (await s.call(base + name, { raw: true })).arrayBuffer());
  const list = (await get("v.m3u8")).toString();
  const lengths = [...list.matchAll(/#EXTINF:([\d.]+)/g)].map((m) => Number(m[1]));
  const at = async (name) => {
    const file = join(videos, `look-${name}`);
    await writeFile(file, await get(name));
    const { stdout } = await run("ffprobe", ["-v", "error", "-show_entries", "packet=pts_time", "-of", "csv=p=0", file]);
    return Math.min(...stdout.trim().split("\n").map((line) => Number(line.split(",")[0]))) - 10;
  };
  // From the start, then a jump near the end, then back.
  for (const n of [0, 1, lengths.length - 2, 2]) {
    const start = lengths.slice(0, n).reduce((a, b) => a + b, 0);
    assert.ok(Math.abs((await at(`v${n}.ts`)) - start) < 0.2, `picture ${n}`);
    assert.ok(Math.abs((await at(`a0_${n}.ts`)) - start) < 0.2, `sound ${n}`);
  }
  await s.call("/api/media/end", { method: "POST", body: { id: json.id } });
  assert.equal((await s.call(json.src)).status, 404);
});
