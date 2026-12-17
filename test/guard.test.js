import assert from "node:assert/strict";
import { test } from "node:test";
import { addressKind, createGuard } from "../src/guard.js";
import { createUpstream } from "../src/upstream.js";
import { site } from "./help.js";

/** A name server for tests: the answers in order, the last one again and again. */
function names(table) {
  const asked = {};
  const resolve = (host, options, done) => {
    const list = table[host];
    if (!list) return done(Object.assign(new Error("not found"), { code: "ENOTFOUND" }));
    const n = (asked[host] = (asked[host] ?? -1) + 1);
    const answer = [list[Math.min(n, list.length - 1)]].flat();
    done(null, answer.map((address) => ({ address, family: address.includes(":") ? 6 : 4 })));
  };
  return { resolve, asked };
}

test("which addresses are on the public internet", () => {
  for (const ip of ["1.1.1.1", "8.8.8.8", "172.32.0.1", "100.128.0.1", "2606:4700:4700::1111", "::ffff:8.8.8.8"])
    assert.equal(addressKind(ip), "public", ip);
  for (const ip of [
    "127.0.0.1", "127.9.9.9", "0.0.0.0", "10.1.2.3", "172.16.0.1", "172.31.255.255", "192.168.1.1", "100.64.0.1", "224.0.0.1", "255.255.255.255",
    "::1", "::", "fd12::1", "ff02::1", "::ffff:127.0.0.1", "::ffff:c0a8:0101", "::127.0.0.1", "64:ff9b::7f00:1", "64:ff9b:1::1", "2002:7f00:1::", "2001:0:1::1",
  ])
    assert.equal(addressKind(ip), "local", ip);
  for (const ip of ["169.254.169.254", "fe80::1", "fe80::1%en0", "::ffff:169.254.169.254", "fd00:ec2::254", "not an address"])
    assert.equal(addressKind(ip), "never", ip);
});

test("addresses written in odd ways are refused", () => {
  const { check } = createGuard();
  for (const url of [
    "http://127.0.0.1/", "http://2130706433/", "http://0x7f.1/", "http://0177.0.0.1/", "http://127.1/", "http://[::1]/", "http://[::ffff:127.0.0.1]/",
    "http://192.168.1.1:8080/", "http://169.254.169.254/latest/meta-data/", "file:///etc/passwd", "ftp://example.com/", "gopher://example.com/", "nonsense",
  ])
    assert.throws(() => check(url), { code: "EBLOCKED" }, url);
  assert.equal(check("https://example.com/a").hostname, "example.com");
});

test("a name that points home is refused, also when only one of its addresses is checked first", async (t) => {
  const home = await site(t, (_, response) => response.end("secret"));
  const { resolve, asked } = names({
    "home.example": ["127.0.0.1"],
    // Rebinding: a good address first, a home address the next time.
    "rebind.example": [["93.184.216.34"], ["127.0.0.1"]],
    "mixed.example": [["127.0.0.1", "10.0.0.1"]],
  });
  const up = createUpstream(createGuard({ resolve }));
  t.after(up.close);
  await assert.rejects(up.open(`http://home.example:${home.port}/`), { code: "EBLOCKED" });
  await assert.rejects(up.open(`http://mixed.example:${home.port}/`), { code: "EBLOCKED" });
  // The address that was checked is the one that is used: there is no second question to answer differently.
  await up.open(`http://rebind.example:${home.port}/`, { signal: AbortSignal.timeout(300) }).then(
    () => assert.fail("should not reach the home server"),
    () => {},
  );
  assert.equal(asked["rebind.example"], 0, "asked once for one connection");
  await assert.rejects(up.open(`http://rebind.example:${home.port}/`), { code: "EBLOCKED" });
});

test("redirects are checked again, and keys don't follow to another site", async (t) => {
  const seen = [];
  const home = await site(t, (request, response) => {
    seen.push([request.headers.host, request.url, request.headers.authorization, request.method]);
    if (request.url === "/to-home") return response.writeHead(302, { location: "http://127.0.0.1:1/" }).end();
    if (request.url === "/to-meta") return response.writeHead(307, { location: "http://169.254.169.254/latest" }).end();
    if (request.url === "/to-name") return response.writeHead(301, { location: `http://hidden.example:${home.port}/` }).end();
    if (request.url === "/to-file") return response.writeHead(302, { location: "file:///etc/passwd" }).end();
    if (request.url === "/to-other") return response.writeHead(302, { location: `http://other.example:${home.port}/end` }).end();
    if (request.url === "/loop") return response.writeHead(302, { location: "/loop" }).end();
    response.end("end");
  });
  const { resolve } = names({ "good.example": ["127.0.0.1"], "other.example": ["127.0.0.1"], "hidden.example": ["127.0.0.1"] });
  // good and other stand in for public sites here.
  const up = createUpstream(createGuard({ resolve, allow: [`good.example:${home.port}`, `other.example:${home.port}`] }));
  t.after(up.close);
  const base = `http://good.example:${home.port}`;
  for (const path of ["/to-home", "/to-meta", "/to-name", "/to-file"]) await assert.rejects(up.open(base + path), { code: "EBLOCKED" }, path);
  await assert.rejects(up.open(`${base}/loop`), /somewhere else/);
  seen.length = 0;
  const answer = await up.read(`${base}/to-other`, { method: "POST", body: Buffer.from("x"), headers: { Authorization: "Bearer fake" } });
  assert.equal(answer.body.toString(), "end");
  assert.deepEqual(seen.map((s) => [s[2], s[3]]), [["Bearer fake", "POST"], [undefined, "GET"]]);
  assert.equal((await up.open(`${base}/to-home`, { redirect: "manual" })).status, 302);
});

test("the owner's list opens one home address, not the whole network", async (t) => {
  const home = await site(t, (_, response) => response.end("add-on"));
  const { resolve } = names({ "nas.local": ["192.168.1.9"], "bad.local": ["169.254.169.254"] });
  const guard = createGuard({ resolve, allow: [`127.0.0.1:${home.port}`, "bad.local"] });
  const up = createUpstream(guard);
  t.after(up.close);
  assert.equal((await up.read(`http://127.0.0.1:${home.port}/`)).body.toString(), "add-on");
  assert.throws(() => guard.check(`http://127.0.0.1:${home.port + 1}/`), { code: "EBLOCKED" });
  await assert.rejects(up.open("http://nas.local/"), { code: "EBLOCKED" });
  await assert.rejects(up.open("http://bad.local/"), { code: "EBLOCKED" }, "metadata stays closed even when listed");
});
