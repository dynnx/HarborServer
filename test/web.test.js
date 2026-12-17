import assert from "node:assert/strict";
import net from "node:net";
import { rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { serve } from "./help.js";

/** Sends the address exactly as written. */
const raw = (port, path, cookie) =>
  new Promise((resolve, reject) => {
    const socket = net.connect(port, "127.0.0.1", () =>
      socket.write(`GET ${path} HTTP/1.1\r\nHost: localhost\r\nCookie: ${cookie}\r\nConnection: close\r\n\r\n`),
    );
    let text = "";
    socket.on("data", (c) => (text += c));
    socket.on("end", () => resolve({ status: Number(text.split(" ")[1]), text }));
    socket.on("error", reject);
  });

test("only files of the web app can be read", async (t) => {
  const s = await serve(t);
  const cookie = await s.enter();
  const outside = join(s.web, "..", "outside.txt");
  await writeFile(outside, "outside");
  t.after(() => rm(outside, { force: true }));
  await writeFile(join(s.web, "app.js.map"), "{}");
  for (const path of [
    "/../outside.txt", "/..%2foutside.txt", "/%2e%2e/outside.txt", "/assets/../../outside.txt", "/..%5coutside.txt", "/assets/%2e%2e%2f%2e%2e%2foutside.txt",
    "//etc/passwd", "/etc/passwd.txt", "/auth.json", "/secret.key", "/%00.txt", "/app.js.map", "/package.json", "/src/app.js",
  ]) {
    const answer = await raw(s.port, path, cookie);
    assert.ok(!answer.text.includes("outside") || answer.text.includes("the app"), path);
    assert.ok([302, 400, 401, 404].includes(answer.status) || answer.text.includes("the app"), `${path} ${answer.status}`);
    assert.ok(!/scrypt|root:|"dependencies"/.test(answer.text), path);
  }
  assert.equal((await raw(s.port, "/%", cookie)).status, 400);
});

test("pages have a strict policy, and files can be sent in parts", async (t) => {
  const s = await serve(t);
  await s.enter();
  const page = await s.call("/", { raw: true });
  const policy = page.headers.get("content-security-policy");
  assert.match(policy, /script-src 'self' 'wasm-unsafe-eval' https:\/\/www\.youtube\.com 'sha256-/);
  assert.ok(!/'unsafe-eval'/.test(policy));
  assert.match(policy, /frame-ancestors 'none'/);
  assert.equal(page.headers.get("referrer-policy"), "no-referrer");
  assert.match(await (await s.call("/movie/tt1", { raw: true })).text(), /the app/);

  const file = "/assets/main-abcdefgh.js";
  const part = await s.call(file, { raw: true, headers: { range: "bytes=0-10", "accept-encoding": "identity" } });
  assert.equal(part.status, 206);
  assert.equal(await part.text(), 'console.log');
  const whole = await s.call(file, { raw: true });
  assert.equal(whole.headers.get("content-encoding"), "gzip");
  assert.match(whole.headers.get("cache-control"), /immutable/);
  const again = await s.call(file, { raw: true, headers: { "if-none-match": whole.headers.get("etag") } });
  assert.equal(again.status, 304);
});
