import assert from "node:assert/strict";
import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { openAuth } from "../src/auth.js";
import { hostAllowed } from "../src/http.js";
import { folder, PASSWORD, serve } from "./help.js";

/** A request with headers that fetch does not let us choose. */
const plain = (port, path, headers = {}, method = "GET") =>
  new Promise((resolve, reject) => {
    const request = http.request({ host: "127.0.0.1", port, path, method, headers }, (response) => {
      let text = "";
      response.on("data", (chunk) => (text += chunk));
      response.on("end", () => resolve({ status: response.statusCode, headers: response.headers, text }));
    });
    request.on("error", reject);
    request.end();
  });

test("a fresh server can only be claimed with the code from its log", async (t) => {
  const s = await serve(t);
  assert.equal((await s.call("/api/session")).json.state, "setup");
  assert.equal((await s.call("/api/setup", { method: "POST", body: { code: "AAAA-AAAA", password: PASSWORD } })).status, 403);
  assert.equal((await s.call("/api/setup", { method: "POST", body: { code: s.app.auth.setupCode, password: "short" } })).status, 400);
  const code = s.app.auth.setupCode;
  const ok = await s.call("/api/setup", { method: "POST", body: { code: code.toLowerCase(), password: PASSWORD } });
  assert.equal(ok.status, 200);
  assert.match(ok.set, /HttpOnly/);
  assert.match(ok.set, /SameSite=Strict/);
  assert.equal((await s.call("/api/setup", { method: "POST", body: { code, password: PASSWORD } })).status, 409);
});

test("nothing but the sign-in page opens without a session", async (t) => {
  const s = await serve(t);
  await s.enter();
  const out = { cookie: "harbor_session=wrong" };
  assert.equal((await s.call("/", { ...out, raw: true })).headers.get("location"), "/login");
  assert.equal((await s.call("/login", { ...out, raw: true })).status, 200);
  for (const [path, method] of [["/api/state", "GET"], ["/api/status", "GET"], ["/api/store", "POST"], ["/api/media", "POST"], ["/assets/main-abcdefgh.js", "GET"], [`/media/${"a".repeat(32)}/file`, "GET"]])
    assert.equal((await s.call(path, { ...out, method, body: method === "POST" ? {} : undefined })).status, 401, path);
  assert.equal((await s.call("/api/state")).status, 200);
});

test("the password is kept as a hash and the files are private", async (t) => {
  const s = await serve(t);
  const cookie = await s.enter();
  const text = await readFile(join(s.data, "auth.json"), "utf8");
  assert.match(text, /scrypt\$/);
  assert.ok(!text.includes(PASSWORD));
  assert.ok(!text.includes(cookie.split("=")[1]), "session tokens are only kept as a hash");
  if (process.platform !== "win32")
    for (const file of ["auth.json", "secret.key"]) assert.equal((await stat(join(s.data, file))).mode & 0o777, 0o600);
});

test("sessions survive a restart, and end with sign out and a new password", async (t) => {
  const data = await folder(t);
  const first = await serve(t, { data });
  const cookie = await first.enter();
  await first.close();
  const s = await serve(t, { data });
  assert.equal((await s.call("/api/state", { cookie })).status, 200);
  const other = (await s.call("/api/login", { method: "POST", body: { password: PASSWORD } })).set.split(";")[0];
  const changed = await s.call("/api/password", { method: "POST", cookie, body: { old: PASSWORD, password: "another password" } });
  assert.equal(changed.status, 200);
  assert.equal((await s.call("/api/state", { cookie: other })).status, 401);
  const now = changed.set.split(";")[0];
  assert.equal((await s.call("/api/logout", { method: "POST", cookie: now, body: {} })).status, 200);
  assert.equal((await s.call("/api/state", { cookie: now })).status, 401);
});

test("guessing is slowed down", async (t) => {
  const data = await folder(t);
  let clock = 1_000_000;
  const auth = await openAuth(data, { password: PASSWORD, now: () => clock });
  for (let i = 0; i < 5; i += 1) await assert.rejects(auth.login("1.1.1.1", "nope nope"), { status: 403 });
  await assert.rejects(auth.login("1.1.1.1", PASSWORD), { status: 429 });
  await auth.login("2.2.2.2", PASSWORD);
  clock += 6_000;
  await auth.login("1.1.1.1", PASSWORD);
  // Many addresses together are slowed down too.
  for (let i = 0; i < 60; i += 1) await auth.login(`3.3.3.${i}`, "nope nope").catch(() => {});
  await assert.rejects(auth.login("4.4.4.4", PASSWORD), { status: 429 });
  await auth.settle();
});

test("HARBOR_PASSWORD sets the password, and a new one ends old sessions", async (t) => {
  const data = await folder(t);
  const first = await serve(t, { data, env: { HARBOR_PASSWORD: PASSWORD } });
  const cookie = await first.enter();
  await first.close();
  const second = await serve(t, { data, env: { HARBOR_PASSWORD: PASSWORD } });
  assert.equal((await second.call("/api/state", { cookie })).status, 200);
  await second.close();
  const third = await serve(t, { data, env: { HARBOR_PASSWORD: "a new password" } });
  assert.equal((await third.call("/api/state", { cookie })).status, 401);
  assert.equal((await third.call("/api/login", { method: "POST", body: { password: PASSWORD } })).status, 403);
});

test("other sites can't use the session", async (t) => {
  const s = await serve(t);
  const cookie = await s.enter();
  const host = `127.0.0.1:${s.port}`;
  const ask = (headers, method = "GET", path = "/api/state") => plain(s.port, path, { host, cookie, ...headers }, method);
  assert.equal((await ask({ "x-harbor": "1" })).status, 200);
  assert.equal((await ask({})).status, 403, "the header is needed");
  assert.equal((await ask({ "x-harbor": "1", origin: "https://evil.example" })).status, 403);
  assert.equal((await ask({ "x-harbor": "1", "sec-fetch-site": "cross-site" })).status, 403);
  assert.equal((await ask({ "x-harbor": "1", host: "evil.example" })).status, 421, "a rebound name is refused");
  assert.equal((await ask({ origin: `http://${host}` }, "POST", "/api/logout")).status, 403);
  assert.equal((await ask({}, "OPTIONS")).headers["access-control-allow-origin"], undefined);
});

test("names this server answers to", () => {
  for (const good of ["192.168.1.5:8787", "localhost:8787", "[::1]:8787", "server:8787", "nas.local", "pc.tail1234.ts.net", "harbor.example.com"])
    assert.ok(hostAllowed(good, ["harbor.example.com"]), good);
  for (const bad of ["evil.example", "", undefined, "a b", "harbor.example.com.evil.example", "192.168.1.5.nip.io"])
    assert.ok(!hostAllowed(bad, ["harbor.example.com"]), String(bad));
});
