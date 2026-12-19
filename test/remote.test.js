import assert from "node:assert/strict";
import dgram from "node:dgram";
import http from "node:http";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";
import { connect, serve } from "./help.js";
import { announce, answersTo, packetOf, readQuestions, recordsFor, SERVICE } from "../src/mdns.js";
import { fromHome } from "../src/remote.js";

const PHONE = "phone-0000-0001";
const until = async (what) => {
  for (let i = 0; i < 200; i += 1) {
    const found = await what();
    if (found) return found;
    await new Promise((done) => setTimeout(done, 10));
  }
  throw new Error("It never happened.");
};

/** A call the way the iPhone makes it: no cookie and no header of a web page. */
function phone(s, path, { token, body, headers = {}, method = body === undefined ? "GET" : "POST" } = {}) {
  return new Promise((resolve, reject) => {
    const text = typeof body === "string" ? body : body && JSON.stringify(body);
    const request = http.request(
      `${s.base}/remote/v1${path}`,
      { method, headers: { ...(text === undefined ? {} : { "content-type": "application/json" }), ...(token ? { authorization: `Bearer ${token}` } : {}), ...headers } },
      (answer) => {
        const chunks = [];
        answer.on("data", (chunk) => chunks.push(chunk));
        answer.on("end", () => resolve({ status: answer.statusCode, json: JSON.parse(Buffer.concat(chunks).toString() || "null") }));
      },
    );
    request.on("error", reject);
    request.end(text);
  });
}

/** An open page with the remote on. It answers everything with its own name, unless `answer` says otherwise. */
async function page(s, name, { profile = "me", on = true, answer = () => ({ status: 200, body: { page: name } }) } = {}) {
  const cookie = await s.enter();
  const { ticket } = (await s.call("/api/state")).json;
  const { ws } = await connect(s, { cookie, ticket, page: name });
  const seen = { codes: [], requests: [], states: [] };
  const say = (message) => ws.send(JSON.stringify(message));
  ws.on("message", (data, binary) => {
    const m = binary ? {} : JSON.parse(data.toString());
    if (m.t === "remote-code") seen.codes.push(m);
    if (m.t === "remote-state") seen.states.push(m);
    if (m.t === "remote-paired") say({ t: "remote-answer", id: m.id, status: 200, body: JSON.stringify({ key: "K".repeat(88) }) });
    if (m.t !== "remote-request") return;
    seen.requests.push(m);
    const given = answer(m);
    if (given) say({ t: "remote-answer", id: m.id, status: given.status, body: JSON.stringify(given.body) });
  });
  say({ t: "remote", on, profile });
  await until(() => seen.states.length);
  return { ws, say, ...seen };
}

async function pair(s, at, { id = PHONE, key } = {}) {
  const codes = at.codes.length;
  assert.equal((await phone(s, "/pair/start", { body: { deviceId: id, deviceName: "My iPhone" } })).status, 200);
  const { code, device } = await until(() => at.codes.slice(codes).find((c) => c.code));
  assert.equal(device, "My iPhone");
  return phone(s, "/pair/finish", { body: { deviceId: id, code, ...(key ? { key } : {}) } });
}

test("a phone that is not paired gets nothing but the name", async (t) => {
  const s = await serve(t);
  const at = await page(s, "p1");
  const info = await phone(s, "/info");
  assert.equal(info.status, 200);
  assert.equal(info.json.app, "HarborTV");
  assert.equal(info.json.kind, "browser");
  assert.match(info.json.id, /^[0-9a-f]{32}$/);
  for (const [path, body] of [["/state"], ["/command", { command: "toggle" }], ["/open", {}], ["/sync", {}], ["/vault"], ["/manga/sync", {}]]) {
    const answer = await phone(s, path, { body, token: "0".repeat(64) });
    assert.equal(answer.status, 401, path);
    assert.deepEqual(answer.json, { error: "pair" });
  }
  assert.equal(at.requests.length, 0);
  assert.equal((await phone(s, "/else")).status, 404);
  assert.equal((await phone(s, "/state", { body: {} })).status, 405);
  assert.equal((await phone(s, "/command", { method: "DELETE" })).status, 405);
  // The rest of the server is as closed as before, also with a token.
  assert.equal((await s.call("/api/state", { cookie: "" })).status, 401);
});

test("pairing hands out a token of which only a hash is kept", async (t) => {
  const s = await serve(t);
  const at = await page(s, "p1");
  const paired = await pair(s, at, { key: "B".repeat(88) });
  assert.equal(paired.status, 200);
  assert.match(paired.json.token, /^[0-9a-f]{64}$/);
  assert.equal(paired.json.key, "K".repeat(88));
  const saved = await readFile(join(s.data, "remote.json"), "utf8");
  assert.ok(!saved.includes(paired.json.token));
  assert.equal(JSON.parse(saved).phones[0].key, "B".repeat(88));
  // The page is told too, so Settings there lists it.
  assert.equal(at.states.at(-1).phones[0].name, "My iPhone");

  const answer = await phone(s, "/command", { token: paired.json.token, body: { command: "toggle" } });
  assert.deepEqual(answer, { status: 200, json: { page: "p1" } });
  assert.deepEqual({ path: at.requests[0].path, body: at.requests[0].body }, { path: "/remote/v1/command", body: '{"command":"toggle"}' });

  // A restart keeps the phone and the server's own id.
  const { id } = (await phone(s, "/info")).json;
  await s.close();
  const again = await serve(t, { data: s.data });
  assert.equal((await phone(again, "/info")).json.id, id);
  const off = await phone(again, "/state", { token: paired.json.token });
  assert.equal(off.status, 503);
  assert.match(off.json.message, /^Open Pier in the browser first/);
});

test("guessing the code runs out", async (t) => {
  const s = await serve(t);
  const at = await page(s, "p1");
  const start = { body: { deviceId: PHONE, deviceName: "x" } };
  assert.equal((await phone(s, "/pair/start", start)).status, 200);
  const { code } = await until(() => at.codes.find((c) => c.code));
  const bad = code === "0000" ? "0001" : "0000";
  // Another phone can't take the code over, nor guess at it.
  assert.equal((await phone(s, "/pair/start", { body: { deviceId: "phone-0000-0002" } })).json.error, "busy");
  assert.equal((await phone(s, "/pair/finish", { body: { deviceId: "phone-0000-0002", code } })).json.error, "expired");
  for (let i = 0; i < 4; i += 1) assert.equal((await phone(s, "/pair/finish", { body: { deviceId: PHONE, code: bad } })).json.error, "wrong-code");
  assert.equal((await phone(s, "/pair/finish", { body: { deviceId: PHONE, code: bad } })).json.error, "expired");
  // Even the right one is worth nothing now.
  assert.equal((await phone(s, "/pair/finish", { body: { deviceId: PHONE, code } })).json.error, "expired");
  assert.equal(at.codes.at(-1).code, null);
  assert.equal((await phone(s, "/pair/start", start)).status, 429);
});

test("only a few codes are shown in ten minutes, and each runs out", async (t) => {
  const s = await serve(t);
  const at = await page(s, "p1");
  const real = Date.now;
  let ahead = 0;
  t.mock.method(Date, "now", () => real() + ahead);
  const start = () => phone(s, "/pair/start", { body: { deviceId: PHONE } });
  assert.equal((await start()).status, 200);
  const { code } = await until(() => at.codes.find((c) => c.code));
  ahead += 121_000;
  assert.equal((await phone(s, "/pair/finish", { body: { deviceId: PHONE, code } })).json.error, "expired");
  for (let i = 0; i < 5; i += 1) {
    ahead += 3000;
    assert.equal((await start()).status, 200);
  }
  ahead += 3000;
  assert.equal((await start()).status, 429);
  ahead += 600_000;
  assert.equal((await start()).status, 200);
});

test("a phone reaches only pages of the profile that paired it, and the one used last", async (t) => {
  const s = await serve(t);
  const kitchen = await page(s, "kitchen");
  const office = await page(s, "office");
  const mine = (await pair(s, office)).json.token;
  const ask = async () => (await phone(s, "/command", { token: mine, body: { command: "toggle" } })).json;
  assert.deepEqual(await ask(), { page: "office" });
  kitchen.say({ t: "remote-active" });
  await until(async () => (await ask()).page === "kitchen");

  const guest = await page(s, "guest", { profile: "guest" });
  assert.deepEqual(await ask(), { page: "kitchen" });
  const theirs = (await pair(s, guest, { id: "phone-0000-0002" })).json.token;
  assert.deepEqual((await phone(s, "/command", { token: theirs, body: {} })).json, { page: "guest" });
  kitchen.ws.close();
  office.say({ t: "remote", on: false, profile: "me" });
  await until(() => office.states.length > 2);
  await until(async () => /^Another profile is open/.test((await phone(s, "/command", { token: mine, body: {} })).json.message));
  assert.equal(guest.requests.length, 1);
});

test("waiting for news moves to the page used last, and ends when the phone is forgotten", async (t) => {
  const s = await serve(t);
  const one = await page(s, "one", { answer: () => null });
  const token = (await pair(s, one)).json.token;
  const news = phone(s, "/state?since=4&wait=25", { token });
  assert.equal((await until(() => one.requests[0])).query, "");
  const two = await page(s, "two", { answer: (m) => (m.query ? null : { status: 200, body: { rev: 1 } }) });
  assert.deepEqual((await news).json, { rev: 1 });
  const last = phone(s, "/state?since=1&wait=25", { token });
  assert.equal((await until(() => two.requests[1])).query, "since=1&wait=25");
  two.say({ t: "remote-forget", id: PHONE });
  two.ws.close();
  assert.equal((await last).status, 401);
  await until(async () => JSON.parse(await readFile(join(s.data, "remote.json"), "utf8")).phones.length === 0);
});

test("pairing needs an open page with the remote on", async (t) => {
  const s = await serve(t);
  await page(s, "p1", { on: false });
  const answer = await phone(s, "/pair/start", { body: { deviceId: PHONE } });
  assert.equal(answer.status, 503);
  assert.match(answer.json.message, /Use an iPhone as the remote/);
});

test("big bodies, web pages and strangers are turned away", async (t) => {
  const s = await serve(t);
  const at = await page(s, "p1");
  const token = (await pair(s, at)).json.token;
  const big = (bytes) => JSON.stringify({ x: "y".repeat(bytes) });
  assert.equal((await phone(s, "/pair/start", { body: big(5000) })).status, 413);
  assert.equal((await phone(s, "/command", { token, body: big(129 * 1024) })).status, 413);
  assert.equal((await phone(s, "/sync", { token, body: big(129 * 1024) })).status, 200);
  assert.equal((await phone(s, "/sync", { token, body: big(513 * 1024) })).status, 413);
  assert.equal((await phone(s, "/pair/start", { body: "[]" })).status, 400);
  assert.equal((await phone(s, "/command", { token, body: "{}", headers: { "content-type": "text/plain" } })).status, 415);
  assert.equal((await phone(s, "/info", { headers: { origin: s.base } })).status, 403);
  assert.equal((await phone(s, "/info", { headers: { "sec-fetch-site": "cross-site" } })).status, 403);
  assert.equal((await phone(s, "/info", { headers: { "x-forwarded-for": "93.184.216.34" } })).status, 403);
  assert.equal((await phone(s, "/info", { headers: { host: "evil.example.com" } })).status, 421);
  for (const address of ["192.168.1.4", "::ffff:10.0.0.2", "fe80::1%en0", "127.0.0.1", "172.17.0.1"]) assert.ok(fromHome(address), address);
  for (const address of ["8.8.8.8", "::ffff:8.8.8.8", "2001:4860::1", "172.32.0.1", "", undefined]) assert.ok(!fromHome(address), String(address));
});

test("a page that refuses its own phone does not unpair it", async (t) => {
  const s = await serve(t);
  const at = await page(s, "p1", { answer: () => ({ status: 401, body: { error: "pair" } }) });
  const token = (await pair(s, at)).json.token;
  assert.equal((await phone(s, "/state", { token })).status, 503);
});

test("the server says where it is on the network it is given", async (t) => {
  const question = (name, type) => {
    const head = Buffer.alloc(12);
    head.writeUInt16BE(7, 0);
    head.writeUInt16BE(1, 4);
    const labels = name.split(".").map((l) => Buffer.concat([Buffer.from([l.length]), Buffer.from(l)]));
    return Buffer.concat([head, ...labels, Buffer.from([0, 0, type, 0, 1])]);
  };
  const of = { id: "a".repeat(32), name: "Pier on den", port: 8787, address: "192.168.1.5" };
  const records = recordsFor(of);
  assert.deepEqual(readQuestions(question(SERVICE, 12)), [{ name: SERVICE, type: 12 }]);
  assert.equal(readQuestions(packetOf(records)), null);
  assert.equal(readQuestions(Buffer.from("0000000000010000000000" + "00c00c", "hex")), null);
  assert.equal(answersTo(readQuestions(question("_airplay._tcp.local", 12)), records), null);
  assert.equal(answersTo(readQuestions(question(SERVICE, 12)), records).length, 4);

  // On this computer alone, on a port of its own.
  const free = dgram.createSocket("udp4");
  await new Promise((done) => free.bind(0, done));
  const mdnsPort = free.address().port;
  free.close();
  const running = announce({ ...of, addresses: ["127.0.0.1"], mdnsPort, log: { warn() {} } });
  t.after(() => running.stop());
  assert.equal(await running.ready, true);
  const asking = dgram.createSocket("udp4");
  t.after(() => asking.close());
  const given = await new Promise((done) => {
    asking.on("message", done);
    asking.bind(0, "127.0.0.1", () => asking.send(question(SERVICE, 12), mdnsPort, "127.0.0.1"));
  });
  assert.equal(given.readUInt16BE(0), 7);
  const text = given.toString("latin1");
  for (const part of ["Harbor Pier on den", `id=${of.id}`, "api=1", "kind=browser"]) assert.ok(text.includes(part), part);
});
