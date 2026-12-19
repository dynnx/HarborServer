// One WebSocket for each open page. It carries the app's calls to other sites, so they are not
// slowed down by the browser's limit of six connections, and news about data that changed elsewhere.
//
// Page -> server: text {t:"cancel",id} | binary [length of header][header JSON][body]
// The messages that start with "remote" are explained in remote.js.
// Server -> page: text {t:"head"|"end"|"error"|"change"|"rev"...} | binary [id][bytes]
import { WebSocketServer } from "ws";
import { cleanResponseHeaders } from "./upstream.js";

const MAX_AT_ONCE = 64;
const MAX_WAITING = 2000;
const MAX_ANSWER = 300 * 1024 * 1024;
const MAX_TIME_MS = 15 * 60_000;
// A call made for an add-on names its own limits. These are the most it can get.
const MAX_ADDON_ANSWER = 32 * 1024 * 1024;
const MAX_ADDON_TIME_MS = 120_000;

const between = (value, low, high) => (Number.isFinite(value) ? Math.min(Math.max(value, low), high) : high);

/** How one call is made. An add-on's code chose the address, so only public ones are opened for it. */
function termsOf({ addon }) {
  if (!addon) return { limit: MAX_ANSWER, time: MAX_TIME_MS, addon: false };
  return { limit: between(addon.limit, 1, MAX_ADDON_ANSWER), time: between(addon.timeout, 1000, MAX_ADDON_TIME_MS), addon: true };
}

/** `addons` is the way out for add-ons: like `upstream`, but never into the home network. */
export function createSocket({ upstream, addons, store, auth, remote }) {
  const server = new WebSocketServer({ noServer: true, maxPayload: 34 * 1024 * 1024, perMessageDeflate: false });
  const clients = new Set();

  store.events.on("change", (change) => {
    const text = JSON.stringify({ t: "change", name: change.name, rev: change.rev, value: change.value, from: change.from });
    for (const client of clients) if (client.page !== change.from) client.ws.send(text, () => {});
  });

  function connect(ws, session, page) {
    const client = { ws, session, page, alive: true };
    clients.add(client);
    const jobs = new Map();
    const queue = [];
    let active = 0;

    const say = (value) =>
      new Promise((resolve, reject) => ws.send(value, (error) => (error ? reject(error) : resolve())));

    async function run(job) {
      const { id, header, body, stop } = job;
      const terms = termsOf(header);
      let late = false;
      const timer = setTimeout(() => {
        late = true;
        stop.abort();
      }, terms.time);
      const tooBig = () => Object.assign(new Error("The answer is too big."), { code: "ETOOBIG" });
      let answer;
      try {
        answer = await (terms.addon ? addons : upstream).open(String(header.url), {
          method: header.method,
          headers: header.headers,
          redirect: header.redirect,
          given: terms.addon,
          body,
          signal: stop.signal,
        });
        const headers = cleanResponseHeaders(answer.headers);
        if (terms.addon) {
          if (header.method !== "HEAD" && Number(answer.headers["content-length"] ?? 0) > terms.limit) throw tooBig();
          // The add-on keeps its own cookies. The browser never sees them as cookies.
          if (answer.headers["set-cookie"]) headers["set-cookie"] = answer.headers["set-cookie"].join("\n");
        }
        await say(JSON.stringify({ t: "head", id, status: answer.status, headers, url: answer.url }));
        let size = 0;
        const tag = Buffer.alloc(4);
        tag.writeUInt32BE(id);
        if (header.method !== "HEAD") {
          for await (const chunk of answer.stream) {
            size += chunk.length;
            if (size > terms.limit) throw tooBig();
            // Waiting here is what slows the other site down when the browser is slow.
            await say(Buffer.concat([tag, chunk]));
          }
        }
        await say(JSON.stringify({ t: "end", id }));
      } catch (error) {
        if (!stop.signal.aborted || ws.readyState === ws.OPEN) {
          const message = late
            ? "The site took too long to answer."
            : ["EBLOCKED", "ETOOBIG"].includes(error.code)
              ? error.message
              : "The site could not be reached.";
          ws.send(JSON.stringify({ t: "error", id, message, blocked: error.code === "EBLOCKED" }), () => {});
        }
      } finally {
        clearTimeout(timer);
        answer?.close();
        jobs.delete(id);
      }
    }

    const next = () => {
      while (active < MAX_AT_ONCE && queue.length) {
        const job = queue.shift();
        if (job.stop.signal.aborted) continue;
        active += 1;
        run(job).finally(() => {
          active -= 1;
          next();
        });
      }
    };

    ws.on("message", (data, binary) => {
      try {
        if (!binary) {
          const message = JSON.parse(data.toString("utf8"));
          if (message.t === "cancel") jobs.get(message.id)?.stop.abort();
          else if (typeof message.t === "string" && message.t.startsWith("remote")) remote.hear(client, message);
          return;
        }
        const length = data.readUInt32BE(0);
        const header = JSON.parse(data.subarray(4, 4 + length).toString("utf8"));
        const { id } = header;
        if (!Number.isInteger(id) || id < 0 || id > 0xffffffff || jobs.has(id) || queue.length >= MAX_WAITING) return ws.close(1008);
        const job = { id, header, body: data.subarray(4 + length), stop: new AbortController() };
        jobs.set(id, job);
        queue.push(job);
        next();
      } catch {
        ws.close(1008);
      }
    });
    ws.on("pong", () => (client.alive = true));
    ws.on("error", () => {});
    ws.on("close", () => {
      clients.delete(client);
      remote.leave(client);
      for (const job of jobs.values()) job.stop.abort();
      queue.length = 0;
    });
    ws.send(JSON.stringify({ t: "hello", rev: store.rev }));
  }

  const heart = setInterval(() => {
    for (const client of clients) {
      if (!client.alive || !auth.alive(client.session)) client.ws.terminate();
      client.alive = false;
      client.ws.ping(() => {});
    }
  }, 30_000);
  heart.unref();

  return {
    upgrade(request, socket, head, session, page) {
      server.handleUpgrade(request, socket, head, (ws) => connect(ws, session, page));
    },
    /** A short notice to every open page except the one that caused it. */
    tell(notice, page) {
      const text = JSON.stringify(notice);
      for (const client of clients) if (client.page !== page) client.ws.send(text, () => {});
    },
    /** Closes the pages of one session, or of all. */
    drop(session) {
      for (const client of clients) if (!session || client.session === session) client.ws.close(4401);
    },
    stop() {
      clearInterval(heart);
      for (const client of clients) client.ws.terminate();
      server.close();
    },
  };
}
