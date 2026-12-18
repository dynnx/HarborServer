import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { asLines, updateStatus } from "../src/update-cli.js";
import { compareVersions, createUpdater, fetchReleases, nextVersion, pickRelease, versionOfTag } from "../src/updates.js";
import { folder, serve } from "./help.js";

const quiet = { log() {}, warn() {}, error() {} };
const TOKEN = "github_pat_secret_value_123";

const release = (tag, extra = {}) => ({ tag_name: tag, prerelease: tag.includes("-"), draft: false, body: `notes ${tag}`, html_url: `https://github.com/dynnx/HarborServer/releases/tag/${tag}`, ...extra });
const FEED = [release("v1.3.1-beta.1"), release("v1.3.0"), release("v1.3.0-beta.2"), release("v1.4.0", { draft: true }), release("nightly"), release("v2.0.0-rc.1", { prerelease: true })];

/** A pretend GitHub that remembers what it was asked. */
function github(status = 200, body = FEED) {
  const calls = [];
  const fetch = async (url, options) => {
    calls.push({ url, headers: options.headers });
    return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
  };
  return { fetch, calls };
}

test("versions sort with betas before their release", () => {
  const order = ["0.9.9", "1.3.0-beta.1", "1.3.0-beta.2", "1.3.0-beta.10", "1.3.0", "1.3.1-beta.1", "1.3.1", "1.10.0"];
  for (let i = 0; i < order.length - 1; i += 1) {
    assert.equal(compareVersions(order[i], order[i + 1]), -1, `${order[i]} < ${order[i + 1]}`);
    assert.equal(compareVersions(order[i + 1], order[i]), 1);
  }
  assert.equal(compareVersions("1.3.0", "1.3.0"), 0);
  assert.equal(compareVersions("junk", "0.0.1"), -1);
  assert.equal(versionOfTag("v1.2.3-beta.4"), "1.2.3-beta.4");
  for (const tag of ["1.2.3", "v1.2.3-rc.1", "v1.2", "nightly", "v1.2.3-beta"]) assert.equal(versionOfTag(tag), null, tag);
});

test("release versions follow the channel rules", () => {
  assert.equal(nextVersion("0.1.0", "beta"), "0.2.0-beta.1");
  assert.equal(nextVersion("0.2.0-beta.1", "beta"), "0.2.0-beta.2");
  assert.equal(nextVersion("0.2.0-beta.2", "public"), "0.2.0");
  assert.equal(nextVersion("0.2.0", "public"), "0.2.1");
  assert.throws(() => nextVersion("0.2", "beta"));
  assert.throws(() => nextVersion("0.2.0", "nightly"));
});

test("public sees only releases, beta sees the newest of both", () => {
  assert.equal(pickRelease(FEED, "public").version, "1.3.0");
  const beta = pickRelease(FEED, "beta");
  assert.equal(beta.version, "1.3.1-beta.1");
  assert.equal(beta.tag, "v1.3.1-beta.1");
  assert.equal(beta.beta, true);
  assert.equal(beta.notes, "notes v1.3.1-beta.1");
  // A public release newer than every beta wins on Beta too.
  assert.equal(pickRelease([...FEED, release("v1.4.0")], "beta").version, "1.4.0");
  // A pre-release without a beta tag is still only for Beta.
  assert.equal(pickRelease([release("v5.0.0", { prerelease: true })], "public"), null);
  assert.equal(pickRelease([], "beta"), null);
});

test("GitHub is asked the way the spec says, with the token only when there is one", async () => {
  const plain = github();
  await fetchReleases({ fetch: plain.fetch });
  assert.equal(plain.calls[0].url, "https://api.github.com/repos/dynnx/HarborServer/releases?per_page=20");
  assert.equal(plain.calls[0].headers["user-agent"], "Harbor");
  assert.equal(plain.calls[0].headers.accept, "application/vnd.github+json");
  assert.equal(plain.calls[0].headers.authorization, undefined);
  const signed = github();
  await fetchReleases({ fetch: signed.fetch, token: TOKEN });
  assert.equal(signed.calls[0].headers.authorization, `Bearer ${TOKEN}`);
});

test("without a token a private repository says why, and the token never shows", async (t) => {
  const data = await folder(t);
  const warned = [];
  const log = { ...quiet, warn: (text) => warned.push(text) };
  const hidden = await createUpdater({ data, version: "1.3.0", fetch: github(404, { message: "Not Found" }).fetch, log });
  const status = await hidden.check();
  assert.match(status.error, /private/);
  assert.match(status.error, /HARBOR_UPDATE_TOKEN/);
  assert.equal(status.tokenSet, false);
  assert.equal(status.available, false);

  for (const code of [404, 401, 403]) {
    const u = await createUpdater({ data, version: "1.3.0", token: TOKEN, fetch: github(code, {}).fetch, log });
    const s = await u.check();
    assert.equal(s.tokenSet, true);
    assert.ok(s.error);
    assert.ok(!JSON.stringify(s).includes(TOKEN));
  }
  const offline = await createUpdater({ data, version: "1.3.0", token: TOKEN, fetch: async () => { throw new Error(`failed ${TOKEN}`); }, log });
  assert.match((await offline.check()).error, /can't be reached/);
  assert.ok(warned.length > 0);
  assert.ok(warned.every((line) => !line.includes(TOKEN)));
  assert.ok(!(await readFile(join(data, "updates.json"), "utf8")).includes(TOKEN));
});

test("the channel is saved, and an install note waits for the update task", async (t) => {
  const data = await folder(t);
  let clock = 1_000;
  const gh = github();
  const u = await createUpdater({ data, version: "1.3.0-beta.2", fetch: gh.fetch, now: () => clock, log: quiet });
  let s = await u.check();
  assert.equal(s.channel, "public");
  assert.equal(s.latest.version, "1.3.0");
  assert.equal(s.available, true);
  assert.equal(s.auto, true);
  s = await u.setChannel("beta");
  assert.equal(s.latest.version, "1.3.1-beta.1");
  await assert.rejects(u.setChannel("nightly"), TypeError);
  s = await u.setAuto(false);
  assert.equal(s.willInstall, false);
  s = await u.request();
  assert.deepEqual(s.requested, { version: "1.3.1-beta.1", tag: "v1.3.1-beta.1", at: 1_000 });
  assert.equal(s.willInstall, true);

  // The script inside the container sees the same thing.
  const lines = asLines(await updateStatus({ data, current: "1.3.0-beta.2", fetch: gh.fetch }));
  assert.match(lines, /^HARBOR_INSTALL=1$/m);
  assert.match(lines, /^HARBOR_TAG=v1.3.1-beta.1$/m);
  assert.match(lines, /^HARBOR_CHANNEL=beta$/m);

  // Back on Public, the beta is no longer wanted.
  s = await u.setChannel("public");
  assert.equal(s.requested, null);

  // After the update, the new version forgets the note and keeps the channel.
  await u.setChannel("beta");
  await u.request();
  const after = await createUpdater({ data, version: "1.3.1-beta.1", fetch: gh.fetch, log: quiet });
  s = after.status();
  assert.equal(s.channel, "beta");
  assert.equal(s.requested, null);
  assert.equal(s.available, false);
  await assert.rejects(after.request(), TypeError);
});

test("checks run at start only when the last one is 6 hours old", async (t) => {
  const data = await folder(t);
  const gh = github();
  let clock = Date.now();
  const first = await createUpdater({ data, version: "1.0.0", fetch: gh.fetch, now: () => clock, log: quiet });
  await first.check();
  assert.equal(gh.calls.length, 1);
  clock += 60_000;
  const again = await createUpdater({ data, version: "1.0.0", fetch: gh.fetch, now: () => clock, log: quiet });
  again.start();
  await new Promise((r) => setTimeout(r, 50));
  again.stop();
  assert.equal(gh.calls.length, 1);
  clock += 6 * 60 * 60 * 1000;
  const late = await createUpdater({ data, version: "1.0.0", fetch: gh.fetch, now: () => clock, log: quiet });
  late.start();
  await new Promise((r) => setTimeout(r, 50));
  late.stop();
  assert.equal(gh.calls.length, 2);
});

test("the update API is behind the sign-in", async (t) => {
  const real = globalThis.fetch;
  // Far ahead of any real release: this test runs as the version in package.json.
  const gh = github(200, [release("v900.1.0-beta.1"), release("v900.0.0")]);
  globalThis.fetch = (url, options) => (String(url).startsWith("https://api.github.com/") ? gh.fetch(url, options) : real(url, options));
  t.after(() => (globalThis.fetch = real));
  const s = await serve(t);
  assert.equal((await s.call("/api/updates")).status, 401);
  await s.enter();
  let answer = await s.call("/api/updates");
  assert.equal(answer.status, 200);
  assert.equal(answer.json.channel, "public");
  assert.equal(answer.json.tokenSet, false);
  answer = await s.call("/api/updates/check", { method: "POST", body: {} });
  assert.equal(answer.json.latest.version, "900.0.0");
  answer = await s.call("/api/updates/channel", { method: "POST", body: { channel: "beta" } });
  assert.equal(answer.json.latest.version, "900.1.0-beta.1");
  assert.equal((await s.call("/api/updates/channel", { method: "POST", body: { channel: "x" } })).status, 400);
  assert.equal((await s.call("/api/updates/apply", { method: "POST", body: {} })).json.requested.version, "900.1.0-beta.1");
  assert.equal((await s.call("/api/updates/cancel", { method: "POST", body: {} })).json.requested, null);
  assert.equal((await s.call("/api/updates/nope", { method: "POST", body: {} })).status, 404);
});
