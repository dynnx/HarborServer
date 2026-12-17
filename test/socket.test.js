import assert from "node:assert/strict";
import { test } from "node:test";
import { gzipSync } from "node:zlib";
import WebSocket from "ws";
import { serve, site } from "./help.js";

async function connect(s, { cookie, ticket, origin = s.base, page = "p1" } = {}) {
  const ws = new WebSocket(`${s.base.replace("http", "ws")}/api/socket?page=${page}`, ["harbor", ticket], { headers: { cookie, origin } });
  const waiting = new Map();
  const changes = [];
  ws.on("message", (data, binary) => {
    if (binary) return waiting.get(data.readUInt32BE(0))?.chunks.push(data.subarray(4));
    const m = JSON.parse(data.toString());
    if (m.t === "change") changes.push(m);
    const job = waiting.get(m.id);
    if (m.t === "head") Object.assign(job, m);
    if (m.t === "end") job.resolve({ ...job, text: Buffer.concat(job.chunks).toString() });
    if (m.t === "error") job.reject(new Error(m.message));
  });
  await new Promise((resolve, reject) => {
    ws.once("open", resolve);
    ws.once("error", reject);
  });
  let id = 0;
  const ask = (header, body = "") =>
    new Promise((resolve, reject) => {
      id += 1;
      waiting.set(id, { chunks: [], resolve, reject });
      const head = Buffer.from(JSON.stringify({ id, ...header }));
      const length = Buffer.alloc(4);
      length.writeUInt32BE(head.length);
      ws.send(Buffer.concat([length, head, Buffer.from(body)]));
    });
  return { ws, ask, changes };
}

test("calls to other sites go through for a signed-in page only", async (t) => {
  const seen = [];
  const other = await site(t, (request, response) => {
    let body = "";
    request.on("data", (c) => (body += c));
    request.on("end", () => {
      seen.push({ headers: request.headers, method: request.method, body });
      response.writeHead(201, { "content-encoding": "gzip", "set-cookie": "track=1", "x-kind": "test", "content-type": "application/json" });
      response.end(gzipSync('{"hello":"world"}'));
    });
  });
  const s = await serve(t, { env: { HARBOR_ALLOW_HOSTS: `127.0.0.1:${other.port}` } });
  const cookie = await s.enter();
  const { ticket } = (await s.call("/api/state")).json;

  await assert.rejects(connect(s, { cookie: "", ticket }), /401/);
  await assert.rejects(connect(s, { cookie, ticket: "wrong" }), /403/);
  await assert.rejects(connect(s, { cookie, ticket, origin: "https://evil.example" }), /403/);

  const { ws, ask } = await connect(s, { cookie, ticket });
  t.after(() => ws.terminate());
  const answer = await ask(
    { url: `${other.url}/x`, method: "POST", headers: { Cookie: "harbor_session=leak", "X-Harbor": "1", "Sec-Fetch-Site": "none", Authorization: "Bearer fake", "User-Agent": "Test", Referer: "https://a.example/" } },
    "the body",
  );
  assert.equal(answer.status, 201);
  assert.equal(answer.text, '{"hello":"world"}');
  assert.equal(answer.headers["x-kind"], "test");
  assert.equal(answer.headers["set-cookie"], undefined);
  assert.equal(answer.headers["content-encoding"], undefined);
  const { headers, method, body } = seen[0];
  assert.deepEqual([method, body, headers.authorization, headers["user-agent"], headers.referer], ["POST", "the body", "Bearer fake", "Test", "https://a.example/"]);
  for (const name of ["cookie", "x-harbor", "sec-fetch-site"]) assert.equal(headers[name], undefined, name);

  await assert.rejects(ask({ url: `http://127.0.0.1:${s.port}/api/state` }), /home network/);
  await assert.rejects(ask({ url: "file:///etc/passwd" }), /Only http/);
});

test("a change in one browser is told to the others, and sign out closes the socket", async (t) => {
  const s = await serve(t);
  const cookie = await s.enter();
  const { ticket } = (await s.call("/api/state")).json;
  const one = await connect(s, { cookie, ticket, page: "one" });
  const two = await connect(s, { cookie, ticket, page: "two" });
  const closed = Promise.all([one, two].map(({ ws }) => new Promise((resolve) => ws.once("close", resolve))));
  await s.call("/api/store", { method: "POST", body: { from: "one", writes: [{ name: "k", value: "v", base: 0 }] } });
  await new Promise((resolve) => setTimeout(resolve, 50));
  assert.equal(one.changes.length, 0);
  assert.deepEqual([two.changes[0].name, two.changes[0].value], ["k", "v"]);
  await s.call("/api/logout", { method: "POST", body: {} });
  assert.deepEqual(await closed, [4401, 4401]);
});
