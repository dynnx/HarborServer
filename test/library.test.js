// A person's own library server (Audiobookshelf, Komga and others) asks for a sign-in. It is handed
// over once by the signed-in page, kept in memory, and only ever sent to the site it was given for.
import assert from "node:assert/strict";
import { test } from "node:test";
import { serve, site } from "./help.js";

const TOKEN = "the-real-sign-in-of-a-person";
const FRESH = "the-sign-in-that-came-after-it";
const book = Buffer.concat([Buffer.from("ID3"), Buffer.alloc(200_000, "x")]);

/** Plays the part of Audiobookshelf. `state.good` is the sign-in that works right now. */
async function shelf(t, pages = {}) {
  const state = { good: TOKEN, seen: [] };
  const server = await site(t, (request, response) => {
    const path = request.url.split("?")[0];
    state.seen.push({ path, signIn: request.headers.authorization, key: request.headers["x-api-key"] });
    if (pages[path]) return pages[path](request, response);
    if (request.headers.authorization !== `Bearer ${state.good}`) return response.writeHead(401).end("Unauthorized");
    const match = /bytes=(\d+)-(\d*)/.exec(request.headers.range ?? "");
    const start = match ? Number(match[1]) : 0;
    const end = match?.[2] ? Math.min(Number(match[2]), book.length - 1) : book.length - 1;
    response.writeHead(match ? 206 : 200, {
      "content-type": "audio/mpeg",
      "content-length": end - start + 1,
      ...(match ? { "content-range": `bytes ${start}-${end}/${book.length}` } : {}),
    });
    response.end(book.subarray(start, end + 1));
  });
  return { ...server, state };
}

/** Runs the server without ffmpeg, so a file of sound is passed on as it is. */
async function start(t, allow, log) {
  const lines = [];
  const keep = (...parts) => lines.push(parts.map(String).join(" "));
  const s = await serve(t, {
    env: { HARBOR_ALLOW_HOSTS: allow, HARBOR_FFMPEG: "/not/here", HARBOR_FFPROBE: "/not/here" },
    log: log ?? { log: keep, warn: keep, error: keep },
  });
  await s.enter();
  return { ...s, lines };
}

const listen = (s, url, headers = { Authorization: `Bearer ${TOKEN}` }) =>
  s.call("/api/media", { method: "POST", body: { url, headers } });
const host = (other) => `127.0.0.1:${other.port}`;

test("a book behind a sign-in plays in parts, from an address that says nothing about it", async (t) => {
  const abs = await shelf(t);
  const s = await start(t, host(abs));
  const { status, json } = await listen(s, `${abs.url}/api/items/b1/file/1`);
  assert.equal(status, 200);
  assert.match(json.src, /^\/media\/[0-9a-f]{32}\/file$/);
  const part = await s.call(json.src, { raw: true, headers: { range: "bytes=1000-1999" } });
  assert.equal(part.status, 206);
  assert.equal(part.headers.get("content-type"), "audio/mpeg");
  assert.equal(part.headers.get("content-range"), `bytes 1000-1999/${book.length}`);
  assert.equal((await part.arrayBuffer()).byteLength, 1000);
});

test("the address works for nobody else, and for no other place on that server", async (t) => {
  const abs = await shelf(t);
  const s = await start(t, host(abs));
  const { src, id } = (await listen(s, `${abs.url}/api/items/b1/file/1`)).json;
  assert.equal((await s.call(src, { cookie: "" })).status, 401);
  const mine = await s.call(src, { raw: true });
  assert.equal(mine.status, 200);
  await mine.arrayBuffer();
  // Another browser of the same owner has its own session.
  await s.enter();
  assert.equal((await s.call(src)).status, 404);
  assert.equal((await s.call("/api/media/headers", { method: "POST", body: { id, headers: {} } })).status, 404);
  for (const rest of ["u/api/users", "file/api/users", `u/${"a".repeat(43)}/${Buffer.from(`${abs.url}/api/users`).toString("base64url")}`])
    assert.equal((await s.call(`/media/${id}/${rest}`)).status, 404, rest);
  assert.ok(abs.state.seen.every((call) => call.path === "/api/items/b1/file/1"));
});

test("an address ends with the book, and with signing out", async (t) => {
  const abs = await shelf(t);
  const s = await start(t, host(abs));
  const one = (await listen(s, `${abs.url}/a.mp3`)).json;
  await s.call("/api/media/end", { method: "POST", body: { id: one.id } });
  assert.equal((await s.call(one.src)).status, 404);
  const two = (await listen(s, `${abs.url}/a.mp3`)).json;
  await s.call("/api/logout", { method: "POST", body: {} });
  await s.enter();
  assert.equal((await s.call(two.src)).status, 404);
});

test("a sign-in that ran out is replaced while the book stays open", async (t) => {
  const abs = await shelf(t);
  const s = await start(t, host(abs));
  const { src, id } = (await listen(s, `${abs.url}/a.mp3`)).json;
  abs.state.good = FRESH;
  assert.equal((await s.call(src, { raw: true })).status, 401);
  const renewed = await s.call("/api/media/headers", {
    method: "POST",
    body: { id, headers: { Authorization: `Bearer ${FRESH}`, Host: "evil.example", "X-Other": "1" } },
  });
  assert.equal(renewed.status, 200);
  const again = await s.call(src, { raw: true });
  assert.equal(again.status, 200);
  assert.equal((await again.arrayBuffer()).byteLength, book.length);
  assert.equal((await s.call("/api/media/headers", { method: "POST", cookie: "", body: { id, headers: {} } })).status, 401);
});

test("the sign-in stays with its own server, over redirects and in playlists", async (t) => {
  const elsewhere = await shelf(t, {
    "/book.mp3": (_, response) => response.writeHead(200, { "content-type": "audio/mpeg" }).end(book),
    "/part1.ts": (_, response) => response.writeHead(200, { "content-type": "video/mp2t" }).end("x".repeat(500)),
  });
  const list = (_, response) =>
    response.writeHead(200, { "content-type": "application/vnd.apple.mpegurl" }).end(`#EXTM3U\n#EXT-X-TARGETDURATION:6\n#EXTINF:6,\n${elsewhere.url}/part1.ts\n#EXTINF:6,\npart2.ts\n#EXT-X-ENDLIST\n`);
  const abs = await shelf(t, {
    "/moved.mp3": (_, response) => response.writeHead(302, { location: `${elsewhere.url}/book.mp3` }).end(),
    "/list.m3u8": list,
  });
  const s = await start(t, `${host(abs)}, ${host(elsewhere)}`);
  const headers = { Authorization: `Bearer ${TOKEN}`, "X-API-Key": TOKEN };

  const moved = (await listen(s, `${abs.url}/moved.mp3`, headers)).json;
  for (let i = 0; i < 2; i += 1) await (await s.call(moved.src, { raw: true })).arrayBuffer();
  const playlist = (await listen(s, `${abs.url}/list.m3u8`, headers)).json;
  const pieces = (await (await s.call(playlist.src, { raw: true })).text()).split("\n").filter((line) => line.startsWith("/media/"));
  assert.equal(pieces.length, 2);
  for (const piece of pieces) await (await s.call(piece, { raw: true })).arrayBuffer();

  assert.deepEqual([...new Set(elsewhere.state.seen.map((call) => call.path))], ["/book.mp3", "/part1.ts"]);
  for (const call of elsewhere.state.seen) assert.deepEqual([call.signIn, call.key], [undefined, undefined], call.path);
  const second = abs.state.seen.find((call) => call.path === "/part2.ts");
  assert.deepEqual([second.signIn, second.key], [`Bearer ${TOKEN}`, TOKEN]);
});

test("a server at home is only opened when it is listed, also behind a redirect", async (t) => {
  const hidden = await shelf(t);
  const abs = await shelf(t, {
    "/to-the-router": (_, response) => response.writeHead(302, { location: `${hidden.url}/admin` }).end(),
  });
  const s = await start(t, host(abs));
  for (const address of [`${hidden.url}/a.mp3`, `${abs.url}/to-the-router`]) {
    const refused = await listen(s, address);
    assert.equal(refused.status, 502);
    assert.equal(refused.json.error, "127.0.0.1 is inside the home network. Add it to HARBOR_ALLOW_HOSTS to allow it.");
  }
  assert.equal(hidden.state.seen.length, 0);
});

test("the sign-in is in no answer, no address and no log", async (t) => {
  const abs = await shelf(t, { "/breaks": (request) => request.socket.destroy() });
  const s = await start(t, host(abs));
  const said = [];
  const { json } = await listen(s, `${abs.url}/a.mp3`);
  said.push(JSON.stringify(json));
  abs.state.good = FRESH;
  for (const path of ["/a.mp3", "/breaks"]) said.push(JSON.stringify((await listen(s, abs.url + path)).json));
  const late = await s.call(json.src, { raw: true });
  said.push(JSON.stringify([...late.headers]), await late.text());
  said.push(JSON.stringify((await listen(s, "not an address")).json), JSON.stringify((await s.call("/api/status")).json));
  assert.equal(said.filter((text) => text.includes("error")).length >= 3, true);
  for (const text of [...said, ...s.lines]) assert.ok(!text.includes(TOKEN), text);
});
