// Google Cast (CASTV2): small JSON messages in a small protobuf, over TLS with the certificate the
// device made itself. Only the built-in media player of the device is ever started.
import tls from "node:tls";
import { setTimeout as wait } from "node:timers/promises";
import { CastError, homeAddress } from "./home.js";

const PLAYER = "CC1AD845";
const DEVICE = "receiver-0";
const ME = "sender-0";
const NS = Object.fromEntries(
  Object.entries({ connection: "tp.connection", heartbeat: "tp.heartbeat", receiver: "receiver", media: "media" }).map(([k, v]) => [k, `urn:x-cast:com.google.cast.${v}`]),
);
const MAX_FRAME = 1024 * 1024;

const varint = (n) => {
  const out = [];
  for (; n > 127; n = Math.floor(n / 128)) out.push((n % 128) | 128);
  return Buffer.from([...out, n]);
};

export function packMessage({ source = ME, destination, namespace, payload }) {
  const text = (field, value) => {
    const bytes = Buffer.from(value);
    return [Buffer.from([(field << 3) | 2]), varint(bytes.length), bytes];
  };
  const body = Buffer.concat([
    Buffer.from([8, 0]),
    ...text(2, source),
    ...text(3, destination),
    ...text(4, namespace),
    Buffer.from([40, 0]),
    ...text(6, JSON.stringify(payload)),
  ]);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(body.length);
  return Buffer.concat([length, body]);
}

/** The inside of one frame. Throws when it is not one. */
export function readMessage(bytes) {
  let at = 0;
  const number = () => {
    let value = 0;
    for (let shift = 0; shift < 63; shift += 7) {
      const byte = bytes.readUInt8(at);
      at += 1;
      value += (byte & 127) * 2 ** shift;
      if (byte < 128) return value;
    }
    throw new Error("Not a number.");
  };
  const found = {};
  while (at < bytes.length) {
    const key = number();
    if ((key & 7) === 0) number();
    else if ((key & 7) === 2) {
      const length = number();
      if (at + length > bytes.length) throw new Error("Cut off.");
      found[key >> 3] = bytes.subarray(at, at + length);
      at += length;
    } else throw new Error("Unknown field.");
  }
  const text = (field) => found[field]?.toString("utf8") ?? "";
  return { source: text(2), destination: text(3), namespace: text(4), payload: JSON.parse(text(6) || "{}") };
}

/** One connection. It ends by itself when the device has been silent for 20 seconds. */
class Line {
  constructor(socket) {
    this.socket = socket;
    this.waiting = new Map();
    this.last = 0;
    this.heard = Date.now();
    this.closed = false;
    this.apps = [];
    this.volume = null;
    this.rest = Buffer.alloc(0);
    socket.on("data", (chunk) => this.#data(chunk));
    socket.on("error", () => this.close());
    socket.on("close", () => this.close());
    this.beat = setInterval(() => {
      if (Date.now() - this.heard > 20_000) this.close();
      else this.say(NS.heartbeat, DEVICE, { type: "PING" });
    }, 5000);
    this.beat.unref();
    this.say(NS.connection, DEVICE, { type: "CONNECT", origin: {} });
  }

  #data(chunk) {
    this.heard = Date.now();
    this.rest = Buffer.concat([this.rest, chunk]);
    while (this.rest.length >= 4) {
      const length = this.rest.readUInt32BE(0);
      if (length > MAX_FRAME) return this.close();
      if (this.rest.length < 4 + length) return;
      const frame = this.rest.subarray(4, 4 + length);
      this.rest = this.rest.subarray(4 + length);
      try {
        this.#message(readMessage(frame));
      } catch {
        // Something this server does not need to understand.
      }
    }
  }

  #message({ source, namespace, payload }) {
    if (payload?.type === "PING") return this.say(NS.heartbeat, source || DEVICE, { type: "PONG" });
    if (payload?.type === "RECEIVER_STATUS") {
      this.apps = Array.isArray(payload.status?.applications) ? payload.status.applications : [];
      this.volume = payload.status?.volume ?? this.volume;
    }
    if (payload?.type === "CLOSE" && namespace === NS.connection && source === DEVICE) return this.close();
    this.waiting.get(payload?.requestId)?.(payload);
  }

  say(namespace, destination, payload) {
    if (!this.closed) this.socket.write(packMessage({ destination, namespace, payload }));
  }

  ask(namespace, destination, payload, timeout = 8000) {
    if (this.closed) return Promise.reject(new CastError("The Chromecast stopped answering.", 504));
    this.last += 1;
    const requestId = this.last;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => settle(reject, new CastError("The Chromecast did not answer.", 504)), timeout);
      const settle = (how, value) => {
        clearTimeout(timer);
        this.waiting.delete(requestId);
        how(value);
      };
      this.waiting.set(requestId, (answer) => (answer ? settle(resolve, answer) : settle(reject, new CastError("The Chromecast stopped answering.", 504))));
      this.say(namespace, destination, { ...payload, requestId });
    });
  }

  close() {
    if (this.closed) return;
    this.closed = true;
    clearInterval(this.beat);
    this.socket.destroy();
    for (const done of [...this.waiting.values()]) done(null);
  }
}

export function openLine({ host, port = 8009, loopback = false, timeout = 5000 }) {
  if (!homeAddress(host, loopback)) return Promise.reject(new CastError("That is not an address in your home.", 400));
  return new Promise((resolve, reject) => {
    const socket = tls.connect({ host, port, rejectUnauthorized: false, checkServerIdentity: () => undefined });
    const fail = () => {
      clearTimeout(timer);
      socket.destroy();
      reject(new CastError("The Chromecast did not answer. Make sure it is on and on the same Wi-Fi.", 504));
    };
    const timer = setTimeout(fail, timeout);
    socket.once("error", fail);
    socket.once("secureConnect", () => {
      clearTimeout(timer);
      socket.off("error", fail);
      socket.setNoDelay(true);
      resolve(new Line(socket));
    });
  });
}

/** True when something that talks like a Chromecast is there. */
export async function isChromecast(where) {
  const line = await openLine({ ...where, timeout: 2500 }).catch(() => null);
  if (!line) return false;
  const answer = await line.ask(NS.receiver, DEVICE, { type: "GET_STATUS" }, 2500).catch(() => null);
  line.close();
  return answer?.type === "RECEIVER_STATUS";
}

const STATES = { PLAYING: "PLAYING", PAUSED: "PAUSED", BUFFERING: "BUFFERING", LOADING: "BUFFERING", IDLE: "IDLE" };

export function createChromecast(device, { loopback = false } = {}) {
  const where = { host: device.host, port: device.port, loopback };
  let line = null;
  let app = null;
  let media = null;
  let retry = 0;

  const join = (found) => {
    app = { id: found.transportId, session: found.sessionId };
    line.say(NS.connection, app.id, { type: "CONNECT", origin: {} });
  };
  const mine = (found) => found?.appId === PLAYER && found.transportId && found.sessionId;

  async function start() {
    if (!line || line.closed) line = await openLine(where);
    const answer = await line.ask(NS.receiver, DEVICE, { type: "LAUNCH", appId: PLAYER }, 20_000);
    if (answer.type !== "RECEIVER_STATUS") throw new CastError("The Chromecast could not start its player. It may be busy, or only play sound.");
    for (const ends = Date.now() + 15_000; ; await wait(300)) {
      const found = line.apps.find(mine);
      if (found) return join(found);
      if (Date.now() > ends) throw new CastError("The Chromecast did not start its player.");
      await line.ask(NS.receiver, DEVICE, { type: "GET_STATUS" }, 3000).catch(() => {});
    }
  }

  /** Finds the player again after the connection was lost, without touching what plays. */
  async function again() {
    if (Date.now() < retry) throw new CastError("The Chromecast stopped answering.", 504);
    retry = Date.now() + 4000;
    line = await openLine({ ...where, timeout: 2500 });
    await line.ask(NS.receiver, DEVICE, { type: "GET_STATUS" }, 3000);
    const found = line.apps.find((one) => mine(one) && one.sessionId === app.session);
    if (!found) {
      media = null;
      return;
    }
    join(found);
  }

  async function ask(type, extra = {}, timeout) {
    if (!app) throw new CastError("Nothing is playing on the Chromecast.", 409);
    if (line.closed) await again();
    if (media === null) throw new CastError("Nothing is playing on the Chromecast.", 409);
    const answer = await line.ask(NS.media, app.id, { type, mediaSessionId: media, ...extra }, timeout);
    if (/^INVALID/.test(answer.type)) throw new CastError("The Chromecast refused that.");
    return answer;
  }

  return {
    async load({ url, type, title, poster, at, live, subtitles, inside }) {
      await start();
      const tracks = subtitles && [
        { trackId: 1, type: "TEXT", subtype: "SUBTITLES", trackContentId: subtitles.url, trackContentType: "text/vtt", name: subtitles.label || "Subtitles", language: subtitles.lang || "en" },
      ];
      const hls = /mpegurl/i.test(type);
      const answer = await line.ask(
        NS.media,
        app.id,
        {
          type: "LOAD",
          sessionId: app.session,
          autoplay: true,
          ...(at > 0.5 && !live ? { currentTime: at } : {}),
          ...(tracks ? { activeTrackIds: [1] } : {}),
          media: {
            contentId: url,
            contentType: type,
            streamType: live ? "LIVE" : "BUFFERED",
            ...(hls ? { hlsSegmentFormat: "ts", hlsVideoSegmentFormat: "mpeg2_ts" } : {}),
            ...(tracks ? { tracks } : {}),
            metadata: { metadataType: 1, title, ...(poster ? { images: [{ url: poster }] } : {}) },
          },
        },
        60_000,
      );
      if (answer.type !== "MEDIA_STATUS")
        throw new CastError(answer.type === "LOAD_CANCELLED" ? "The Chromecast stopped loading this video." : "The Chromecast could not play this video. Try another source.");
      media = answer.status?.[0]?.mediaSessionId ?? null;
      if (inside) await this.showInside(answer.status?.[0]);
    },
    /** Turns on the subtitles that are part of the stream. The device numbers them itself. */
    async showInside(status) {
      for (let tries = 0; tries < 10; tries += 1) {
        const text = status?.media?.tracks?.find((track) => track.type === "TEXT");
        if (text) return void (await ask("EDIT_TRACKS_INFO", { activeTrackIds: [text.trackId] }).catch(() => {}));
        await wait(500);
        status = (await ask("GET_STATUS").catch(() => null))?.status?.[0] ?? status;
      }
    },
    play: () => ask("PLAY"),
    pause: () => ask("PAUSE"),
    seek: (at) => ask("SEEK", { currentTime: at }),
    async status() {
      if (line?.closed) await again();
      if (media === null) return { state: "IDLE", position: 0 };
      const { status } = await ask("GET_STATUS", {}, 3000);
      const now = status?.[0];
      if (!now) return { state: "IDLE", position: 0 };
      return { state: STATES[now.playerState] ?? "IDLE", position: Number(now.currentTime) || 0 };
    },
    async volume(level, muted) {
      if (line?.closed) await again();
      const change = (volume) => line.ask(NS.receiver, DEVICE, { type: "SET_VOLUME", volume });
      if (level != null) await change({ level: level / 100 });
      if (muted != null) await change({ muted });
      if (level == null && muted == null) await line.ask(NS.receiver, DEVICE, { type: "GET_STATUS" }, 3000);
      return { supported: line.volume?.controlType !== "fixed", level: Math.round((line.volume?.level ?? 0) * 100), muted: line.volume?.muted === true };
    },
    async stop() {
      if (app && line?.closed) await again().catch(() => {});
      if (app && !line.closed) await line.ask(NS.receiver, DEVICE, { type: "STOP", sessionId: app.session }, 4000).catch(() => {});
      app = null;
      media = null;
      line?.close();
    },
    /** Lets go of the connection and leaves the screen alone. */
    release: () => line?.close(),
  };
}
