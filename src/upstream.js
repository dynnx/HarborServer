// Every request the server makes to the outside goes through here, so the address rules hold for
// the first address, for every redirect, and for the socket that is really opened.
import http from "node:http";
import https from "node:https";
import zlib from "node:zlib";
import { pipeline } from "node:stream";

const MAX_REDIRECTS = 8;
const HEADERS_TIMEOUT_MS = 30_000;
const IDLE_TIMEOUT_MS = 60_000;

// Never passed on: they belong to one connection, to the person's browser, or to this server.
const DROP_REQUEST =
  /^(host|connection|keep-alive|proxy-.*|te|trailer|transfer-encoding|upgrade|expect|content-length|accept-encoding|cookie2?|x-harbor.*|x-forwarded-.*|forwarded|via|sec-.*)$/i;
const DROP_RESPONSE =
  /^(connection|keep-alive|proxy-.*|te|trailer|transfer-encoding|upgrade|set-cookie2?|content-encoding|content-length|strict-transport-security|alt-svc|clear-site-data)$/i;

const NAME = /^[!#$%&'*+.^_`|~0-9a-z-]+$/i;

/** Allowed when the headers were written for this call and did not come from the person's browser. */
const GIVEN_REQUEST = /^(cookie|sec-(?!websocket).*)$/i;

const SIGN_IN = /^(authorization|x-api-key|cookie)$/i;
/** The headers without the sign-in, for an address on another site than the one it was given for. */
export const withoutSignIn = (headers) => Object.fromEntries(Object.entries(headers).filter(([name]) => !SIGN_IN.test(name)));
export const onlySignIn = (headers) => Object.fromEntries(Object.entries(headers).filter(([name]) => SIGN_IN.test(name)));

/** `given`: an add-on or a stream named these headers for one address, so its own cookies stay. */
export function cleanRequestHeaders(headers, given = false) {
  const out = {};
  for (const [name, value] of Object.entries(headers ?? {})) {
    if (!NAME.test(name) || (DROP_REQUEST.test(name) && !(given && GIVEN_REQUEST.test(name)))) continue;
    const text = String(value);
    if (/[\r\n\0]/.test(text)) continue;
    // Node refuses characters outside latin1.
    out[name.toLowerCase()] = /^[\t\x20-\x7e\x80-\xff]*$/.test(text) ? text : encodeURI(text);
  }
  return out;
}

export function cleanResponseHeaders(headers) {
  const out = {};
  for (const [name, value] of Object.entries(headers)) {
    if (value === undefined || DROP_RESPONSE.test(name)) continue;
    out[name] = Array.isArray(value) ? value.join(", ") : value;
  }
  return out;
}

function unpacked(response) {
  const coding = String(response.headers["content-encoding"] ?? "").trim().toLowerCase();
  const flush = { flush: zlib.constants.Z_SYNC_FLUSH, finishFlush: zlib.constants.Z_SYNC_FLUSH };
  const unpack =
    coding === "gzip" || coding === "x-gzip"
      ? zlib.createGunzip(flush)
      : coding === "deflate"
        ? zlib.createInflate(flush)
        : coding === "br"
          ? zlib.createBrotliDecompress()
          : null;
  if (!unpack) return response;
  pipeline(response, unpack, () => {});
  return unpack;
}

export function createUpstream(guard) {
  const agents = {
    "http:": new http.Agent({ keepAlive: true, maxSockets: 64, timeout: 30_000 }),
    "https:": new https.Agent({ keepAlive: true, maxSockets: 64, timeout: 30_000 }),
  };

  function once(url, { method, headers, body, signal }) {
    return new Promise((resolve, reject) => {
      const lib = url.protocol === "https:" ? https : http;
      const port = url.port || (url.protocol === "https:" ? 443 : 80);
      const request = lib.request(url, {
        method,
        headers,
        signal,
        agent: agents[url.protocol],
        lookup: guard.lookupFor(port),
        auth: url.username
          ? `${decodeURIComponent(url.username)}:${decodeURIComponent(url.password)}`
          : undefined,
      });
      const timer = setTimeout(
        () => request.destroy(Object.assign(new Error("The site took too long to answer."), { code: "ETIMEDOUT" })),
        HEADERS_TIMEOUT_MS,
      );
      request.on("error", (error) => {
        clearTimeout(timer);
        reject(error);
      });
      request.on("response", (response) => {
        clearTimeout(timer);
        resolve(response);
      });
      if (body?.length) request.end(body);
      else request.end();
    });
  }

  /**
   * redirect: "follow", "manual" (hand the 3xx back) or "error".
   * given: the headers were written for this address, cookies included. A redirect to another site drops them.
   * raw: leave the bytes as they come (media). idle: 0 turns the stalled-body limit off.
   */
  async function open(address, options = {}) {
    const { redirect = "follow", raw = false, signal, idle = IDLE_TIMEOUT_MS } = options;
    let method = String(options.method ?? "GET").toUpperCase();
    if (!/^(GET|HEAD|POST|PUT|PATCH|DELETE|OPTIONS|PROPFIND)$/.test(method))
      throw new Error("That kind of request is not supported.");
    let body = options.body;
    let url = guard.check(address);
    let headers = cleanRequestHeaders(options.headers, options.given === true);
    headers["accept-encoding"] = raw ? "identity" : "gzip, deflate, br";
    if (!headers.accept) headers.accept = "*/*";
    // A page can't name its browser here, and some sites (GitHub's API) refuse a call without a name.
    if (!headers["user-agent"]) headers["user-agent"] = "Harbor";

    for (let hop = 0; ; hop += 1) {
      if (body?.length) headers["content-length"] = String(body.length);
      else if (method === "POST" || method === "PUT") headers["content-length"] = "0";
      const response = await once(url, { method, headers, body, signal });
      const location = response.headers.location;
      if (![301, 302, 303, 307, 308].includes(response.statusCode) || !location || redirect === "manual") {
        if (idle) {
          response.setTimeout(idle, () => response.destroy(new Error("The site stopped sending.")));
        }
        response.on("error", () => {});
        const stream = raw || method === "HEAD" ? response : unpacked(response);
        stream.on("error", () => {});
        return {
          status: response.statusCode,
          headers: response.headers,
          url: url.href,
          stream,
          /** Stops the transfer at once. */
          close: () => response.destroy(),
        };
      }
      response.resume();
      if (redirect === "error") throw new Error("The site sent us somewhere else.");
      if (hop >= MAX_REDIRECTS) throw new Error("The site kept sending us somewhere else.");
      const next = guard.check(new URL(location, url).href);
      if (next.origin !== url.origin) headers = withoutSignIn(headers);
      if (
        response.statusCode === 303 ||
        ((response.statusCode === 301 || response.statusCode === 302) && method === "POST")
      ) {
        if (method !== "HEAD") method = "GET";
        body = undefined;
        delete headers["content-type"];
        delete headers["content-length"];
      }
      url = next;
    }
  }

  /** The whole answer in memory, at most `limit` bytes. */
  async function read(address, options = {}, limit = 5 * 1024 * 1024) {
    const answer = await open(address, options);
    return { ...answer, body: await drain(answer, limit) };
  }

  return { open, read, close: () => Object.values(agents).forEach((a) => a.destroy()) };
}

/** Reads a stream to the end, or fails once it is over `limit` bytes. */
export async function drain(answer, limit) {
  const chunks = [];
  let size = 0;
  try {
    for await (const chunk of answer.stream) {
      size += chunk.length;
      if (size > limit) throw new Error("The answer is too big.");
      chunks.push(chunk);
    }
  } finally {
    answer.close?.();
  }
  return Buffer.concat(chunks);
}
