import assert from "node:assert/strict";
import { execFile, execFileSync } from "node:child_process";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { promisify } from "node:util";
import WebSocket from "ws";
import { connect, folder, pretendInternet, serve, site } from "./help.js";

let ready = true;
try {
  execFileSync("ffmpeg", ["-version"], { stdio: "ignore" });
} catch {
  ready = false;
}
const needs = { skip: ready ? false : "ffmpeg is not here" };

const post = (s, path, body, more) => s.call(`/api/subling/${path}`, { method: "POST", body, ...more });
const save = (s, page, since, changes, profile = "a") => post(s, "save", { profile, page, since, changes });
const words = async (s, profile = "a") => {
  const { json } = await post(s, "load", { profile });
  return Object.assign({}, ...json.groups.map((g) => JSON.parse(g.text)));
};

test("nothing of Subling's works signed out", async (t) => {
  const s = await serve(t);
  await s.enter();
  for (const path of ["load", "save", "frame", "audio", "lines"])
    assert.equal((await post(s, path, { profile: "a", changes: [], url: "http://a.example/" }, { cookie: "" })).status, 401, path);
});

test("two tabs keep each other's words, with the time of each", async (t) => {
  const s = await serve(t);
  await s.enter();
  const first = await save(s, "p1", 0, [
    { area: "local", key: "w:fr", set: { chat: 1 }, drop: [] },
    { area: "local", key: "wt:fr", set: { chat: 10 }, drop: [] },
    { area: "local", key: "history", value: [{ id: "x" }] },
  ]);
  assert.deepEqual(first.json.groups, []);
  const second = await save(s, "p2", 0, [
    { area: "local", key: "w:fr", set: { chien: 2 }, drop: [] },
    { area: "local", key: "wt:fr", set: { chien: 20 }, drop: [] },
    { area: "local", key: "history", value: [{ id: "y" }] },
  ]);
  const got = Object.fromEntries(second.json.groups.map((g) => [g.group, JSON.parse(g.text)]));
  assert.deepEqual(got["w:fr"], { "w:fr": { chat: 1, chien: 2 }, "wt:fr": { chat: 10, chien: 20 } });
  assert.deepEqual(got.history, { history: [{ id: "y" }, { id: "x" }] });
  await save(s, "p2", second.json.rev, [{ area: "local", key: "w:fr", set: {}, drop: ["chat"] }, { area: "local", key: "history", value: null }]);
  assert.deepEqual(await words(s), { "w:fr": { chien: 2 }, "wt:fr": { chat: 10, chien: 20 } });
  assert.deepEqual(await words(s, "b"), {});
});

test("many saves at once lose nothing", async (t) => {
  const s = await serve(t);
  await s.enter();
  await Promise.all(Array.from({ length: 40 }, (_, i) => save(s, `p${i}`, 0, [{ area: "local", key: "w:de", set: { [`w${i}`]: 1 } }])));
  assert.equal(Object.keys((await words(s))["w:de"]).length, 40);
});

test("a GitHub sign-in is unreadable on the disk, not in the app's state, and still there after a restart", async (t) => {
  const data = await folder(t);
  const s = await serve(t, { data });
  const cookie = await s.enter();
  await save(s, "p1", 0, [{ area: "local", key: "syncConfig", value: { token: "made-up-token" } }]);
  assert.ok(!JSON.stringify((await s.call("/api/state")).json).includes("made-up-token"));
  await s.close();
  const files = (await readdir(data, { recursive: true, withFileTypes: true })).filter((f) => f.isFile());
  for (const f of files) assert.ok(!(await readFile(join(f.parentPath, f.name))).includes("made-up-token"), f.name);
  const again = await serve(t, { data });
  const answer = await post(again, "load", { profile: "a" }, { cookie });
  assert.equal(JSON.parse(answer.json.groups[0].text).syncConfig.token, "made-up-token");
});

test("other pages hear that there is something new, without what", async (t) => {
  const s = await serve(t);
  const cookie = await s.enter();
  const { ticket } = (await s.call("/api/state")).json;
  const { ws } = await connect(s, { cookie, ticket, page: "p2" });
  t.after(() => ws.terminate());
  const heard = new Promise((resolve) => ws.on("message", (data) => JSON.parse(data).t === "subling" && resolve(data.toString())));
  await save(s, "p1", 0, [{ area: "local", key: "w:fr", set: { secretword: 1 } }]);
  const notice = await heard;
  assert.equal(JSON.parse(notice).profile, "a");
  assert.ok(!notice.includes("secretword"));
});

test("strange names are refused", async (t) => {
  const s = await serve(t);
  await s.enter();
  for (const change of [{ area: "session", key: "a", value: 1 }, { area: "local", key: "a\nb", value: 1 }, { area: "local", key: "a" }, null])
    assert.equal((await save(s, "p", 0, [change])).status, 400);
  assert.equal((await post(s, "load", { profile: "a\nlocal" })).status, 400);
  await save(s, "p", 0, [{ area: "local", key: "w:x", set: JSON.parse('{"__proto__":1,"constructor":2}') }]);
  assert.deepEqual(Object.entries((await words(s))["w:x"]), [["__proto__", 1], ["constructor", 2]]);
});

test("Subling's calls to other sites never reach the home network", async (t) => {
  const asked = [];
  const other = await site(t, (request, response) => {
    asked.push(request.url);
    if (request.url === "/go") return response.writeHead(302, { location: `http://router.example:${other.port}/admin` }).end();
    response.end("yes");
  });
  const resolve = pretendInternet(t, { "router.example": "192.168.1.1" });
  const s = await serve(t, { resolve });
  const cookie = await s.enter();
  const { ticket } = (await s.call("/api/state")).json;
  const { ws, ask } = await connect(s, { cookie, ticket });
  t.after(() => ws.terminate());
  const addon = { limit: 1 << 20, timeout: 5000 };
  assert.equal((await ask({ url: `http://words.example:${other.port}/`, method: "GET", headers: {}, addon })).text, "yes");
  for (const url of [`http://127.0.0.1:${other.port}/a`, "http://192.168.1.1/", `http://router.example:${other.port}/b`, `http://words.example:${other.port}/go`])
    await assert.rejects(ask({ url, method: "GET", headers: {}, addon }), undefined, url);
  assert.deepEqual(asked, ["/", "/go"]);
  assert.equal(WebSocket.OPEN, ws.readyState);
});

test("a picture and a sound of the open video, for the one who opened it", needs, async (t) => {
  const dir = await folder(t);
  const file = join(dir, "film.mp4");
  await promisify(execFile)("ffmpeg", [
    "-y", "-loglevel", "error", "-f", "lavfi", "-i", "testsrc2=size=640x360:rate=24:duration=20", "-f", "lavfi", "-i", "sine=440:duration=20",
    "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-movflags", "+faststart", file,
  ]);
  const bytes = await readFile(file);
  const other = await site(t, (request, response) => {
    const [, from, to] = /bytes=(\d+)-(\d*)/.exec(request.headers.range ?? "bytes=0-") ?? [];
    const end = to ? Math.min(Number(to), bytes.length - 1) : bytes.length - 1;
    response.writeHead(206, { "content-type": "video/mp4", "content-range": `bytes ${from}-${end}/${bytes.length}`, "content-length": end - from + 1 });
    response.end(bytes.subarray(Number(from), end + 1));
  });
  const s = await serve(t, { env: { HARBOR_ALLOW_HOSTS: `127.0.0.1:${other.port}` } });
  await s.enter();
  const url = `${other.url}/film.mp4`;
  assert.equal((await post(s, "frame", { url, time: 5, maxW: 320 })).status, 404, "not open yet");
  assert.equal((await s.call("/api/media", { method: "POST", body: { url } })).status, 200);
  const picture = Buffer.from((await post(s, "frame", { url, time: 5, maxW: 320 })).json.data, "base64");
  assert.deepEqual([...picture.subarray(0, 2)], [0xff, 0xd8]);
  const sound = Buffer.from((await post(s, "audio", { url, start: 3, end: 5, track: 0 })).json.data, "base64");
  assert.equal(sound.subarray(0, 4).toString(), "OggS");
  const cookie = (await s.call("/api/login", { method: "POST", body: { password: "a long test password" } })).set.split(";")[0];
  assert.equal((await post(s, "frame", { url, time: 5, maxW: 320 }, { cookie })).status, 404);
});
