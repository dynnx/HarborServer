// Pretend televisions on this computer. They really fetch what they are told to play, the way the
// real ones do, so a test can see whether a link works without a password.
import { execFileSync } from "node:child_process";
import http from "node:http";
import { once } from "node:events";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import tls from "node:tls";
import { packMessage, readMessage } from "../src/cast/chromecast.js";

/** Fetches a video like a receiver: a file with ranges, or a playlist with its first pieces. */
export async function watch(url, pieces = 2) {
  const seen = { url, parts: [], bytes: 0 };
  const get = async (address, headers = {}) => {
    const answer = await fetch(address, { headers });
    const body = Buffer.from(await answer.arrayBuffer());
    seen.parts.push({ path: new URL(address).pathname.split("/").slice(3).join("/"), status: answer.status, type: answer.headers.get("content-type"), open: answer.headers.get("access-control-allow-origin"), size: body.length });
    seen.bytes += body.length;
    return body.toString("utf8", 0, 200_000);
  };
  const follow = async (address) => {
    const text = await get(address);
    if (!text.startsWith("#EXTM3U")) return;
    seen.lists = [...(seen.lists ?? []), text];
    const names = text.split("\n").filter((line) => line && !line.startsWith("#"));
    for (const name of [...text.matchAll(/URI="([^"]+)"/g)].map((m) => m[1]).concat(names.slice(0, pieces))) await follow(new URL(name, address).href);
  };
  if (/\.m3u8/.test(url)) await follow(url);
  else await get(url, /\/file$/.test(url) ? { range: "bytes=0-" } : {});
  return seen;
}

/** A clock that runs while "playing". */
function player() {
  let [state, at, since] = ["IDLE", 0, 0];
  const now = () => at + (state === "PLAYING" ? (Date.now() - since) / 1000 : 0);
  return {
    get state() {
      return state;
    },
    now,
    set(next, place = now()) {
      [at, state, since] = [place, next, Date.now()];
    },
  };
}

const stopper = (server) => () => {
  server.close();
  server.closeAllConnections?.();
};

export async function fakeChromecast({ refuse = () => false } = {}) {
  const folder = mkdtempSync(join(tmpdir(), "harbor-cert-"));
  const [key, cert] = [join(folder, "key.pem"), join(folder, "cert.pem")];
  execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "2", "-subj", "/CN=receiver", "-keyout", key, "-out", cert], { stdio: "ignore" });
  const clock = player();
  const tv = { log: [], loads: [], watched: [], clock, volume: { level: 0.5, muted: false }, app: null, tracks: [], sockets: new Set() };
  const server = tls.createServer({ key: readFileSync(key), cert: readFileSync(cert) }, (socket) => {
    let rest = Buffer.alloc(0);
    tv.sockets.add(socket);
    socket.on("error", () => {});
    socket.on("close", () => tv.sockets.delete(socket));
    const reply = (namespace, source, payload) => socket.write(packMessage({ source, destination: "sender-0", namespace: `urn:x-cast:com.google.cast.${namespace}`, payload }));
    const status = (requestId) =>
      reply("receiver", "receiver-0", { type: "RECEIVER_STATUS", requestId, status: { volume: tv.volume, applications: tv.app ? [{ appId: "CC1AD845", sessionId: tv.app, transportId: "web-1" }] : [] } });
    const media = (requestId) =>
      reply("media", "web-1", {
        type: "MEDIA_STATUS",
        requestId,
        status: tv.loads.length ? [{ mediaSessionId: tv.loads.length, playerState: clock.state, currentTime: clock.now(), media: { tracks: tv.tracks } }] : [],
      });
    const hear = ({ destination, namespace, payload }) => {
      const { type, requestId } = payload;
      tv.log.push(type);
      if (type === "PING") return reply("tp.heartbeat", "receiver-0", { type: "PONG" });
      if (destination === "receiver-0") {
        if (type === "LAUNCH") tv.app = "session-1";
        if (type === "STOP") {
          tv.app = null;
          clock.set("IDLE", 0);
        }
        if (type === "SET_VOLUME") Object.assign(tv.volume, payload.volume);
        if (requestId) status(requestId);
        return;
      }
      if (!namespace.endsWith(".media")) return;
      if (type === "LOAD") {
        tv.loads.push(payload);
        if (refuse(payload)) return reply("media", "web-1", { type: "LOAD_FAILED", requestId });
        return void watch(payload.media.contentId).then(async (seen) => {
          tv.watched.push(seen);
          for (const track of payload.media.tracks ?? []) tv.watched.push(await watch(track.trackContentId));
          if (seen.lists?.[0].includes("TYPE=SUBTITLES")) tv.tracks = [{ trackId: 1, type: "VIDEO" }, { trackId: 7, type: "TEXT" }];
          clock.set("PLAYING", payload.currentTime ?? 0);
          media(requestId);
        }, () => reply("media", "web-1", { type: "LOAD_FAILED", requestId }));
      }
      if (type === "PAUSE") clock.set("PAUSED");
      if (type === "PLAY") clock.set("PLAYING");
      if (type === "SEEK") clock.set(clock.state, payload.currentTime);
      if (type === "EDIT_TRACKS_INFO") tv.active = payload.activeTrackIds;
      media(requestId);
    };
    socket.on("data", (chunk) => {
      rest = Buffer.concat([rest, chunk]);
      while (rest.length >= 4 && rest.length >= 4 + rest.readUInt32BE(0)) {
        const size = 4 + rest.readUInt32BE(0);
        hear(readMessage(rest.subarray(4, size)));
        rest = rest.subarray(size);
      }
    });
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  return Object.assign(tv, {
    port: server.address().port,
    cut: () => tv.sockets.forEach((socket) => socket.destroy()),
    close() {
      tv.cut();
      server.close();
      rmSync(folder, { recursive: true, force: true });
    },
  });
}

export async function fakeRoku({ channel = true } = {}) {
  const clock = player();
  const tv = { log: [], launches: [], watched: [], clock };
  const server = http.createServer((request, response) => {
    const url = new URL(request.url, "http://roku");
    tv.log.push(`${request.method} ${url.pathname}`);
    const xml = (text, code = 200) => response.writeHead(code, { "content-type": "text/xml" }).end(text);
    if (url.pathname === "/query/device-info")
      return xml("<device-info><serial-number>X1</serial-number><model-name>Roku Express</model-name><friendly-device-name>Bedroom &amp; Roku</friendly-device-name></device-info>");
    if (url.pathname === "/query/apps") return xml(`<apps><app id="12">Other</app>${channel ? '<app id="782875" version="1">Media Assistant</app>' : ""}</apps>`);
    if (url.pathname === "/query/media-player") {
      const state = { PLAYING: "play", PAUSED: "pause", IDLE: "close" }[clock.state];
      return xml(`<player error="false" state="${state}"><position>${Math.round(clock.now() * 1000)} ms</position></player>`);
    }
    if (request.method === "POST" && url.pathname === "/launch/782875") {
      const ask = Object.fromEntries(url.searchParams);
      tv.launches.push(ask);
      watch(ask.u).then((seen) => {
        tv.watched.push(seen);
        clock.set("PLAYING", Number(ask.startMS ?? 0) / 1000);
      });
      return xml("");
    }
    if (url.pathname === "/keypress/Play") clock.set(clock.state === "PAUSED" ? "PLAYING" : "PAUSED");
    else if (url.pathname === "/keypress/Home") clock.set("IDLE", 0);
    else return xml("", 404);
    xml("");
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  return Object.assign(tv, { port: server.address().port, close: stopper(server) });
}

export async function fakeDlna({ control = "/control" } = {}) {
  const clock = player();
  const tv = { log: [], uris: [], watched: [], clock, volume: 20, muted: false };
  const server = http.createServer(async (request, response) => {
    const xml = (text, code = 200) => response.writeHead(code, { "content-type": "text/xml" }).end(text);
    if (request.url === "/dmr")
      return xml(
        "<root><device><friendlyName>Living Room TV</friendlyName><manufacturer>Test</manufacturer><modelName>T1</modelName><UDN>uuid:abc-1</UDN><serviceList>" +
          `<service><serviceType>urn:schemas-upnp-org:service:AVTransport:1</serviceType><controlURL>${control}</controlURL></service>` +
          "<service><serviceType>urn:schemas-upnp-org:service:RenderingControl:1</serviceType><controlURL>/sound</controlURL></service></serviceList></device></root>",
      );
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    const body = Buffer.concat(chunks).toString();
    const action = /#(\w+)"/.exec(request.headers.soapaction ?? "")?.[1];
    if (!action) return xml("", 404);
    if (!/^Get/.test(action)) tv.log.push(action);
    const ok = (inside = "") => xml(`<s:Envelope><s:Body><u:${action}Response>${inside}</u:${action}Response></s:Body></s:Envelope>`);
    const value = (name) => new RegExp(`<${name}>([^<]*)<`).exec(body)?.[1];
    if (action === "SetAVTransportURI") tv.uris.push({ uri: value("CurrentURI"), about: value("CurrentURIMetaData") });
    if (action === "Play") {
      if (clock.state === "IDLE") watch(tv.uris.at(-1).uri).then((seen) => tv.watched.push(seen), () => {});
      clock.set("PLAYING");
    }
    if (action === "Pause") clock.set("PAUSED");
    if (action === "Stop") clock.set("IDLE", 0);
    if (action === "Seek") clock.set(clock.state, value("Target").split(":").reduce((sum, n) => sum * 60 + Number(n), 0));
    if (action === "SetVolume") tv.volume = Number(value("DesiredVolume"));
    if (action === "SetMute") tv.muted = value("DesiredMute") === "1";
    if (action === "GetVolume") return ok(`<CurrentVolume>${tv.volume}</CurrentVolume>`);
    if (action === "GetMute") return ok(`<CurrentMute>${tv.muted ? 1 : 0}</CurrentMute>`);
    if (action === "GetPositionInfo") return ok(`<RelTime>${new Date(Math.floor(clock.now()) * 1000).toISOString().slice(11, 19)}</RelTime>`);
    if (action === "GetTransportInfo") return ok(`<CurrentTransportState>${{ PLAYING: "PLAYING", PAUSED: "PAUSED_PLAYBACK", IDLE: "STOPPED" }[clock.state]}</CurrentTransportState>`);
    ok();
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  return Object.assign(tv, { port: server.address().port, close: stopper(server) });
}
