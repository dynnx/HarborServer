import http from "node:http";
import { once } from "node:events";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createApp } from "../src/app.js";
import { readConfig } from "../src/config.js";

export const PASSWORD = "a long test password";
const quiet = { log() {}, warn() {}, error() {} };

export async function folder(t) {
  const path = await mkdtemp(join(tmpdir(), "harbor-test-"));
  t.after(() => rm(path, { recursive: true, force: true }));
  return path;
}

/** A small web server that plays the part of another site. */
export async function site(t, handler) {
  const server = http.createServer(handler);
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => {
    server.close();
    server.closeAllConnections();
  });
  const { port } = server.address();
  return { port, url: `http://127.0.0.1:${port}`, server };
}

export async function serve(t, { env = {}, data, resolve, log = quiet } = {}) {
  const home = data ?? (await folder(t));
  const web = join(home, "..", `${home.split(/[\\/]/).at(-1)}-web`);
  await mkdir(join(web, "assets"), { recursive: true });
  await writeFile(join(web, "index.html"), "<!doctype html><script>var a = 1;</script><p>the app</p>");
  await writeFile(join(web, "assets", "main-abcdefgh.js"), `console.log("${"x".repeat(2000)}")`);
  t.after(() => rm(web, { recursive: true, force: true }));
  const config = readConfig({ PATH: process.env.PATH, HARBOR_DATA: home, HARBOR_WEB: web, HARBOR_HOST: "127.0.0.1", HARBOR_PORT: "0", ...env });
  const app = await createApp(config, { log, resolve });
  const port = await app.listen();
  let closed = false;
  const close = async () => {
    if (!closed) await app.close();
    closed = true;
  };
  t.after(close);
  const base = `http://127.0.0.1:${port}`;
  const jar = { cookie: "" };

  async function call(path, { method = "GET", body, headers = {}, cookie = jar.cookie, raw = false } = {}) {
    const answer = await fetch(base + path, {
      method,
      redirect: "manual",
      headers: {
        "x-harbor": "1",
        ...(body === undefined ? {} : { "content-type": "application/json" }),
        ...(cookie ? { cookie } : {}),
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const set = answer.headers.get("set-cookie");
    if (raw) return answer;
    return { status: answer.status, headers: answer.headers, set, json: await answer.json().catch(() => null) };
  }

  return {
    app,
    base,
    port,
    data: home,
    web,
    call,
    close,
    async enter() {
      const answer = app.auth.needsSetup
        ? await call("/api/setup", { method: "POST", body: { code: app.auth.setupCode, password: PASSWORD } })
        : await call("/api/login", { method: "POST", body: { password: PASSWORD } });
      jar.cookie = answer.set.split(";")[0];
      return jar.cookie;
    },
  };
}
