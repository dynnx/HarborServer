// A small web server on this computer only. ffmpeg reads videos from here, and the relay reads them
// from the real address with the server's own address rules. Holding the relay back also holds
// ffmpeg back, so it never runs far ahead of the person watching.
import { randomBytes } from "node:crypto";
import http from "node:http";
import { once } from "node:events";
import { setTimeout as wait } from "node:timers/promises";
import { onlySignIn, withoutSignIn } from "./upstream.js";

/** Opens a source again and again, and remembers where a redirect ended up. */
export function createSource(upstream, url, headers) {
  let landed = null;
  const first = new URL(url).origin;
  let current = headers;

  /** The sign-in belongs to the site it was given for and goes nowhere else. */
  const headersFor = (address) => ({ ...(new URL(address).origin === first ? current : withoutSignIn(current)) });
  /** A sign-in can end while a long file plays. Only the sign-in is replaced, never the address. */
  const renew = (next) => (current = { ...withoutSignIn(current), ...onlySignIn(next) });

  async function open(range, signal, method = "GET") {
    const ask = (address) => {
      const send = headersFor(address);
      if (range) send.range = range;
      return upstream.open(address, { method, headers: send, given: true, raw: true, signal });
    };
    if (landed) {
      const answer = await ask(landed).catch((error) => {
        if (signal?.aborted) throw error;
        return null;
      });
      if (answer && (answer.status < 400 || answer.status === 416)) return answer;
      answer?.close();
      landed = null;
    }
    const answer = await ask(url);
    if (answer.status < 400 && answer.url !== url) landed = answer.url;
    return answer;
  }

  /** Exactly the bytes asked for, or fewer at the end of the file. */
  async function read(start, length) {
    const answer = await open(`bytes=${start}-${start + length - 1}`);
    try {
      if (answer.status !== 206 && !(answer.status === 200 && start === 0)) throw new Error("no ranges");
      const chunks = [];
      let size = 0;
      for await (const chunk of answer.stream) {
        chunks.push(chunk);
        size += chunk.length;
        if (size >= length) break;
      }
      return Buffer.concat(chunks).subarray(0, length);
    } finally {
      answer.close();
    }
  }

  return { url, headersFor, renew, open, read };
}

/** A tap that can be closed. */
export function createGate() {
  let opened = Promise.resolve();
  let release = null;
  return {
    get closed() {
      return release !== null;
    },
    hold() {
      if (!release) opened = new Promise((resolve) => (release = resolve));
    },
    go() {
      release?.();
      release = null;
    },
    wait: () => opened,
  };
}

export async function createRelay() {
  const routes = new Map();

  async function serve(request, response) {
    const entry = routes.get(request.url?.slice(1) ?? "");
    if (!entry || (request.method !== "GET" && request.method !== "HEAD")) return response.writeHead(404).end();
    const { source, size, gate } = entry;
    const asked = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range ?? "");
    let at = asked ? Number(asked[1]) : 0;
    const last = asked?.[2] ? Math.min(Number(asked[2]), size - 1) : size - 1;
    if (at > last) return response.writeHead(416, { "content-range": `bytes */${size}` }).end();
    response.writeHead(asked ? 206 : 200, {
      "accept-ranges": "bytes",
      "content-type": "application/octet-stream",
      "content-length": last - at + 1,
      ...(asked ? { "content-range": `bytes ${at}-${last}/${size}` } : {}),
    });
    if (request.method === "HEAD") return response.end();

    const stop = new AbortController();
    const aborted = once(stop.signal, "abort");
    response.once("close", () => stop.abort());
    response.on("error", () => {});
    let failures = 0;
    while (at <= last && !stop.signal.aborted) {
      await Promise.race([gate.wait(), aborted]);
      if (stop.signal.aborted) return;
      let answer;
      try {
        answer = await source.open(`bytes=${at}-${last}`, stop.signal);
        if (answer.status !== 206 && !(answer.status === 200 && at === 0)) throw new Error(`answer ${answer.status}`);
        for await (const chunk of answer.stream) {
          if (stop.signal.aborted) return;
          const part = chunk.subarray(0, last - at + 1);
          at += part.length;
          failures = 0;
          if (!response.write(part)) await once(response, "drain", { signal: stop.signal });
          if (at > last) break;
          if (gate.closed) {
            // A short pause keeps the connection. After that it is closed and opened again later.
            await Promise.race([gate.wait(), wait(15_000, null, { signal: stop.signal })]).catch(() => {});
            if (gate.closed) break;
          }
        }
      } catch {
        if (stop.signal.aborted) return;
        failures += 1;
        if (failures > 6) return response.destroy();
        await wait(300 * 2 ** failures, null, { signal: stop.signal }).catch(() => {});
      } finally {
        answer?.close();
      }
    }
    if (!stop.signal.aborted) response.end();
  }

  const server = http.createServer((request, response) => {
    serve(request, response).catch(() => response.destroy());
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = server.address();

  return {
    /** Gives ffmpeg an address for this source that nobody can guess. */
    add(source, size, gate) {
      const name = randomBytes(24).toString("hex");
      routes.set(name, { source, size, gate });
      return { address: `http://127.0.0.1:${port}/${name}`, remove: () => routes.delete(name) };
    },
    close() {
      server.close();
      server.closeAllConnections();
    },
  };
}
