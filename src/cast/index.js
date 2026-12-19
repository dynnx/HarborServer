// "Play on another screen" for the browser version: the server finds the receivers, tells them what
// to play and hands them the video. A browser only ever names a receiver by the id this file gave
// it, and a receiver only ever gets a link to the one video it was asked to play.
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { isIPv4 } from "node:net";
import { join } from "node:path";
import { readIfThere, writeSafe } from "../files.js";
import { isSecure } from "../http.js";
import { MediaError, writeCues } from "../media.js";
import { createChromecast, isChromecast } from "./chromecast.js";
import { CAST_SERVICE, discover, PIER_SERVICE } from "./discover.js";
import { createDlna, describeDlna } from "./dlna.js";
import { addressFacing, callHome, CastError, cleanName, homeAddress } from "./home.js";
import { createRoku, describeRoku } from "./roku.js";

const LINK_AGE_MS = 12 * 3_600_000;
const LINK_IDLE_MS = 30 * 60_000;
const ENDED_MS = 60_000;
const MAX_TYPED = 20;
const MAX_CUES = 20_000;
const PIER_PATHS = new Set(["/remote/v1/pair/start", "/remote/v1/pair/finish", "/remote/v1/open"]);
const PLAYERS = { chromecast: createChromecast, roku: createRoku, dlna: createDlna };
const HLS = "application/x-mpegURL";

const digest = (text) => createHash("sha256").update(text).digest();
const idOf = (...parts) => digest(parts.join("\n")).toString("hex").slice(0, 20);

/** What a receiver plays without conversion. Anything not known for certain counts as no. */
function capsOf({ kind, model }) {
  const big = kind === "dlna" || /ultra|4k|streamer|shield|bravia/i.test(model ?? "");
  const file = { h26410: false, hevc: big, hevc10: big };
  return { file, pieces: kind === "dlna" ? file : {}, webm: kind === "chromecast", height: big ? 2160 : 1080 };
}

function readCueList(list) {
  if (!Array.isArray(list)) return null;
  return list.slice(0, MAX_CUES).flatMap((cue) => {
    const [start, end, text] = [Number(cue?.start), Number(cue?.end), String(cue?.text ?? "").slice(0, 2000).trim()];
    return text && start >= 0 && end > start && end < 360_000 ? [{ start, end, text }] : [];
  });
}

/** SubRip, which is what televisions read. `from` is where in the film the stream begins. */
export const srt = (cues, from = 0) =>
  cues
    .filter((cue) => cue.end > from)
    .map((cue, n) => {
      const time = (t) => new Date(Math.round(Math.max(0, t - from) * 1000)).toISOString().slice(11, 23).replace(".", ",");
      return `${n + 1}\r\n${time(cue.start)} --> ${time(cue.end)}\r\n${cue.text.replace(/\n+/g, "\r\n")}\r\n`;
    })
    .join("\r\n");

const ordinal = (n) => (Number.isInteger(n) && n >= 0 && n < 100 ? n : null);

export async function createCast({ config, media, log = console, inContainer = false }) {
  const loopback = config.castLoopback === true;
  const path = join(config.data, "cast-devices.json");
  /** Every receiver that answered or was typed, by id. */
  const devices = new Map();
  const piers = new Map();
  /** One cast for each signed-in browser. */
  const casts = new Map();
  let typed = [];
  let searching = null;
  let searched = 0;

  try {
    const kept = JSON.parse((await readIfThere(path))?.toString("utf8") ?? "[]");
    typed = kept.filter((one) => homeAddress(one?.host, loopback) && Array.isArray(one.devices)).slice(0, MAX_TYPED);
  } catch {
    log.warn("The list of screens could not be read. Add them again.");
  }

  // --- finding receivers ---

  const remember = (device) => {
    const id = idOf(device.kind, device.host, device.uuid || device.serial || device.port);
    const full = { ...device, id };
    devices.set(id, full);
    return full;
  };
  for (const one of typed) for (const device of one.devices) if (PLAYERS[device?.kind] && device.host === one.host) remember(device);

  async function describeChromecast(host, port) {
    if (!(await isChromecast({ host, port, loopback }))) return null;
    const about = loopback ? null : await callHome({ host, port: 8008, path: "/setup/eureka_info?options=detail", timeout: 2500 }).catch(() => null);
    let info = {};
    try {
      info = JSON.parse(about?.body ?? "{}");
    } catch {
      // Newer devices keep this to themselves.
    }
    return { kind: "chromecast", host, port, name: cleanName(info.name, "Chromecast"), model: cleanName(info.detail?.model_name ?? info.model_name) || null };
  }

  /** Everything a typed address turns out to be. `port` is only for the tests. */
  async function probe(host, port) {
    const found = port ? [[port, "/dmr"]] : [];
    if (!port) {
      const { ssdp } = await discover({ everyone: false, addresses: [host], ms: 1600 });
      for (const { location } of ssdp) found.push([Number(location.port || 80), location.pathname + location.search]);
    }
    const all = await Promise.all([
      describeChromecast(host, port ?? 8009),
      describeRoku({ host, port: port ?? 8060, loopback }),
      describeDlna({ host, locations: found, loopback, guess: !port }),
    ]);
    return all.filter(Boolean);
  }

  async function search() {
    const { ssdp, services } = await discover({ everyone: config.castDiscovery && !loopback, loopback }).catch((error) => {
      log.warn(`Looking for screens failed: ${error.code ?? error.name}`);
      return { ssdp: [], services: [] };
    });
    const found = [];
    piers.clear();
    for (const { service, host, port, fields = {}, labels } of services) {
      if (service === PIER_SERVICE && fields.id)
        piers.set(`${host}:${port}`, { id: cleanName(fields.id), name: cleanName(fields.name, "Pier"), kind: cleanName(fields.kind), host, port });
      // Bit 0 of "ca" says that it has a picture.
      if (service === CAST_SERVICE && port === 8009 && !(fields.ca && !(Number(fields.ca) & 1)))
        found.push({ kind: "chromecast", host, port, name: cleanName(fields.fn || labels?.[0], "Chromecast"), model: cleanName(fields.md) || null, uuid: cleanName(fields.id) });
    }
    const places = new Map();
    const rokus = new Set();
    for (const { host, target, location } of ssdp) {
      if (target === "roku:ecp" && location.port === "8060") rokus.add(host);
      else if (/mediarenderer|avtransport/.test(target)) places.set(location.href, [host, [Number(location.port || 80), location.pathname + location.search]]);
    }
    const asked = await Promise.all([
      ...[...rokus].map((host) => describeRoku({ host })),
      ...[...places.values()].slice(0, 60).map(([host, place]) => describeDlna({ host, locations: [place], guess: false })),
    ]);
    const seen = new Map();
    for (const device of [...found, ...asked.filter(Boolean)]) {
      const full = remember(device);
      seen.set(full.id, full);
    }
    searched = Date.now();
    return [...seen.values()];
  }
  const look = () => (searching ??= search().finally(() => (searching = null)));

  const shown = (device, added = false) => ({
    id: device.id,
    name: device.name,
    host: device.host,
    port: device.port,
    model: device.model,
    kind: device.kind,
    control_url: null,
    audio_only: false,
    added,
  });

  async function list() {
    const found = await look();
    const have = new Set(found.map((d) => `${d.kind} ${d.host}`));
    const own = typed.flatMap((one) => one.devices.filter((d) => !have.has(`${d.kind} ${d.host}`)).map(remember));
    const mine = new Set(typed.map((one) => one.host));
    return {
      devices: [...found.map((d) => shown(d, mine.has(d.host))), ...own.map((d) => shown(d, true))].sort((a, b) => a.name.localeCompare(b.name)),
      searched: config.castDiscovery,
      container: inContainer,
    };
  }

  const save = () => writeSafe(path, JSON.stringify(typed));

  async function add(text) {
    const match = /^(\d{1,3}(?:\.\d{1,3}){3})(?::(\d{1,5}))?$/.exec(String(text ?? "").trim());
    if (!match || !isIPv4(match[1])) throw new CastError("Type the address as four numbers, like 192.168.1.30.", 400);
    const [, host] = match;
    if (!homeAddress(host, loopback)) throw new CastError("That is not an address in your home. They start with 192.168, 10 or 172.16 to 172.31.", 400);
    const found = await probe(host, loopback && match[2] ? Number(match[2]) : undefined);
    if (!found.length) throw new CastError("No Chromecast, Roku or DLNA TV answered there. Make sure it is on, and check the address in its network settings.", 404);
    const keyOf = (one) => `${one.host} ${loopback ? one.devices[0].port : ""}`;
    const entry = { host, devices: found };
    typed = [...typed.filter((one) => keyOf(one) !== keyOf(entry)), entry].slice(-MAX_TYPED);
    await save();
    return { devices: found.map((device) => shown(remember(device), true)) };
  }

  async function forget(id) {
    const device = devices.get(String(id));
    typed = typed
      .map((one) => ({ ...one, devices: one.devices.filter((d) => !(device && d.host === device.host && d.port === device.port && d.kind === device.kind)) }))
      .filter((one) => one.devices.length);
    await save();
    return { ok: true };
  }

  // --- links for the television ---

  function link(cast, turn) {
    const token = randomBytes(32).toString("base64url");
    return { base: `/cast/${token}/`, digest: digest(token), owner: `cast ${randomBytes(16).toString("hex")}`, turn, media: null, cues: null, from: 0, born: Date.now(), used: Date.now() };
  }

  async function drop(one) {
    if (!one || one.dead) return;
    one.dead = true;
    if (one.media) await media.end(one.media, one.owner);
  }

  /** The address the television has to use. The browser's own address works, unless it is "this computer". */
  function origin(request, device) {
    const secure = isSecure(request, config.trustProxy);
    const { host } = request.headers;
    const name = host.replace(/:\d+$/, "").toLowerCase();
    const here = /^(localhost|.*\.localhost|127\..*|\[::1\])$/.test(name);
    if (homeAddress(name) || (here && loopback)) return `${secure ? "https" : "http"}://${host}`;
    const onlyHere = /^(127\.|::1$|localhost$)/.test(config.host);
    const own = !inContainer && !secure && !onlyHere && addressFacing(device.host);
    if (own) return `http://${own}:${request.socket.localPort}`;
    if (here)
      throw new CastError("The TV can't open this page's address. Open Pier with your server's home address, like http://192.168.1.20:8787, and cast from there.", 409);
    return `${secure ? "https" : "http"}://${host}`;
  }

  /** Answers a television that came with one of these links. */
  async function serve(request, response, rest, query) {
    const [, token, name] = /^([\w-]{43})\/(.+)$/.exec(rest) ?? [];
    const offered = digest(token ?? "");
    let found = null;
    for (const cast of casts.values())
      for (const one of cast.links) if (timingSafeEqual(one.digest, offered)) found = one;
    if (!found || found.dead || Date.now() - found.born > LINK_AGE_MS) throw new MediaError("This link has ended.", 404);
    found.used = Date.now();
    // Receivers ask from a page of their own, so they need to be told that this is fine.
    response.setHeader("access-control-allow-origin", "*");
    response.setHeader("cross-origin-resource-policy", "cross-origin");
    if (request.method === "OPTIONS") {
      response.writeHead(204, { "access-control-allow-methods": "GET, HEAD", "access-control-allow-headers": "range, content-type, accept-encoding", "access-control-max-age": "600" });
      return response.end();
    }
    if (request.method !== "GET" && request.method !== "HEAD") throw new MediaError("Not allowed.", 405);
    response.setHeader("access-control-expose-headers", "content-length, content-range, accept-ranges");
    if (name === "subs.vtt" || name === "subs.srt") {
      if (!found.cues) throw new MediaError("Not found.", 404);
      const body = name === "subs.vtt" ? writeCues(found.cues) : srt(found.cues, found.from);
      response.writeHead(200, { "content-type": name === "subs.vtt" ? "text/vtt; charset=utf-8" : "text/srt; charset=utf-8", "content-length": Buffer.byteLength(body), "cache-control": "no-store" });
      return response.end(request.method === "HEAD" ? undefined : body);
    }
    if (request.headers["getcontentfeatures.dlna.org"] || request.headers["transfermode.dlna.org"]) {
      response.setHeader("transferMode.dlna.org", "Streaming");
      response.setHeader("contentFeatures.dlna.org", `DLNA.ORG_OP=${name === "file" ? "01" : "00"};DLNA.ORG_CI=0;DLNA.ORG_FLAGS=01700000000000000000000000000000`);
    }
    if (!found.media) throw new MediaError("Not found.", 404);
    return media.handle(request, response, found.media, name, query, found.owner, found.base);
  }

  // --- one cast ---

  const castOf = (owner) => {
    const cast = casts.get(owner);
    if (!cast) throw new CastError("Nothing is being cast.", 409);
    return cast;
  };

  async function end(cast, tell = true) {
    if (cast.ended) return;
    cast.ended = true;
    if (casts.get(cast.owner) === cast) casts.delete(cast.owner);
    if (tell) await cast.player.stop().catch(() => {});
    cast.player.release();
    await Promise.all(cast.links.map(drop));
  }

  /** Opens the video once for this receiver and works out what to hand to it. */
  async function prepare(cast, body, turn, force) {
    const { device } = cast;
    const caps = capsOf(device);
    const cues = readCueList(body.cues);
    const one = link(cast, turn);
    one.cues = cues?.length ? cues : null;
    cast.links.push(one);
    const opened = await media.open(
      { url: body.url, headers: body.headers, addon: body.addon, audio: body.audio, live: body.live, ...(force ? { force: "convert" } : {}) },
      one.owner,
      {
        ...caps,
        audio: ordinal(body.audioTrack),
        sub: one.cues ? null : ordinal(body.subtitleTrack),
        // A Roku only shows subtitles that are part of the stream.
        cues: device.kind === "roku" ? one.cues : null,
      },
    );
    one.media = opened.id;
    const name = opened.src.slice(`/media/${opened.id}/`.length);
    const ready = { one, name, live: body.live === true, inside: false, start: 0, seekable: true, converted: opened.kind === "hls", pieces: false };
    if (opened.kind === "file") return { ...ready, type: media.typeOf(opened.id) };
    if (opened.kind === "playlist") return { ...ready, type: HLS };
    if (opened.kind === "ts") {
      if (device.kind !== "dlna") throw new CastError("This live channel comes in a form that only DLNA TVs can show. Try another source.", 422);
      return { ...ready, type: "video/mp2t", live: true, seekable: false };
    }
    if (device.kind === "dlna") return { ...ready, type: "video/mp2t", seekable: false, pieces: true };
    return { ...ready, type: HLS, inside: opened.subtitles.length > 0 };
  }

  async function start(cast, ready, at) {
    const { one } = ready;
    if (ready.pieces) {
      const { n, start: from } = media.pieceAt(one.media, at);
      ready = { ...ready, name: `from${n}.ts`, start: from };
    }
    one.from = ready.start;
    cast.now = ready;
    cast.position = at;
    const base = `${cast.origin}${one.base}`;
    await cast.player.load({
      url: base + ready.name,
      type: ready.type,
      title: cast.title,
      poster: cast.poster,
      at: ready.pieces ? 0 : at,
      live: ready.live,
      seekable: ready.seekable,
      inside: ready.inside,
      subtitles: one.cues && cast.device.kind === "chromecast" ? { url: `${base}subs.vtt`, label: cast.subtitle } : null,
      captions: one.cues && cast.device.kind === "dlna" ? `${base}subs.srt` : null,
    });
  }

  async function load(request, body, owner) {
    const device = devices.get(String(body.device));
    if (!device) throw new CastError("That screen is no longer in the list. Search again.", 404);
    const from = origin(request, device);
    let cast = casts.get(owner);
    if (cast && cast.device.id !== device.id) {
      await end(cast);
      cast = null;
    }
    // Two browsers can't show two films on one television.
    for (const other of [...casts.values()]) if (other !== cast && other.device.id === device.id) await end(other, false);
    if (!cast) {
      cast = { owner, device, player: PLAYERS[device.kind](device, { loopback }), links: [], turn: 0 };
      casts.set(owner, cast);
    }
    const turn = (cast.turn += 1);
    const stale = () => cast.ended || cast.turn !== turn;
    const poster = /^https?:\/\//.test(body.poster ?? "") && body.poster.length < 2000 ? body.poster : "";
    const at = Math.max(0, Math.min(Number(body.at) || 0, 360_000));
    Object.assign(cast, { origin: from, title: cleanName(body.title, "Pier"), poster, subtitle: cleanName(body.subtitleName), playedOnce: false, idle: 0 });
    try {
      const ready = await prepare(cast, body, turn, false);
      if (stale()) throw new CastError("This cast was stopped.", 409);
      try {
        await start(cast, ready, at);
      } catch (error) {
        // The receiver said no to the file as it is. Converted it usually works.
        if (stale() || ready.live || !media.hasFfmpeg || /^ROKU_|did not answer|stopped answering/.test(error.message)) throw error;
        const again = await prepare(cast, body, turn, true);
        if (again.name.startsWith("u/")) throw error;
        await drop(ready.one);
        await start(cast, again, at);
      }
      if (stale()) throw new CastError("This cast was stopped.", 409);
    } catch (error) {
      if (!stale()) await end(cast, !error.message.startsWith("ROKU_"));
      throw error;
    } finally {
      await Promise.all(cast.links.filter((one) => one.turn !== cast.turn || cast.ended).map(drop));
      cast.links = cast.links.filter((one) => !one.dead);
    }
    return { stream: "direct", summary: null, subtitles: device.kind === "dlna" && body.subtitleTrack != null && !body.cues ? "missing" : "ok" };
  }

  async function seek(cast, at) {
    at = Math.max(0, Number(at) || 0);
    cast.playedOnce = false;
    if (cast.now.live) throw new CastError("A live channel can't be moved.", 409);
    if (cast.now.pieces) await start(cast, cast.now, at);
    else await cast.player.seek(at);
    cast.position = at;
  }

  async function status(owner) {
    const cast = casts.get(owner);
    if (!cast) return null;
    let now;
    try {
      now = await cast.player.status();
    } catch {
      return { position_sec: cast.position ?? 0, player_state: "UNREACHABLE", connected: false };
    }
    for (const one of cast.links) {
      one.used = Date.now();
      if (one.media) media.touch(one.media);
    }
    if (now.state !== "IDLE" && now.position > 0) cast.position = (cast.now?.start ?? 0) + now.position;
    if (now.state === "PLAYING") cast.playedOnce = true;
    cast.idle = now.state === "IDLE" && cast.playedOnce ? cast.idle || Date.now() : 0;
    // The film is over, so its link is too.
    if (cast.idle && Date.now() - cast.idle > ENDED_MS) await end(cast, false);
    return { position_sec: cast.position ?? 0, player_state: now.state, connected: true };
  }

  // --- other Pier apps ---

  async function askPier({ host, port, method, path: to, token, body }) {
    const where = `${host}:${port}`;
    if (!piers.has(where) && Date.now() - searched > 5000) await look();
    if (!piers.has(where)) throw new CastError("That Pier app isn't answering. Check that it is open.", 404);
    if (method !== "POST" || !PIER_PATHS.has(to)) throw new CastError("Only another Pier at home can be asked.", 400);
    const words = String(body ?? "");
    if (words.length > 16_384 || !/^[\w.~+/=-]{0,512}$/.test(token ?? "")) throw new CastError("That is too long.", 400);
    const pier = piers.get(where);
    const answer = await callHome({
      host: pier.host,
      port: pier.port,
      path: to,
      method,
      timeout: 12_000,
      limit: 256 * 1024,
      loopback,
      headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) },
      body: words,
    });
    return { status: answer.status, body: answer.body };
  }

  // --- what the browser asks ---

  async function route(request, method, to, body, owner) {
    switch (`${method} ${to}`) {
      case "GET /api/cast/devices":
        return list();
      case "POST /api/cast/add":
        return add(body.address);
      case "POST /api/cast/remove":
        return forget(body.id);
      case "POST /api/cast/load":
        return load(request, body, owner);
      case "POST /api/cast/play":
        await castOf(owner).player.play();
        return { ok: true };
      case "POST /api/cast/pause":
        await castOf(owner).player.pause();
        return { ok: true };
      case "POST /api/cast/seek":
        await seek(castOf(owner), body.at);
        return { ok: true };
      case "POST /api/cast/volume": {
        const level = Number.isFinite(body.level) ? Math.max(0, Math.min(100, body.level)) : null;
        return castOf(owner).player.volume(level, typeof body.muted === "boolean" ? body.muted : null);
      }
      case "POST /api/cast/stop":
        if (casts.has(owner)) await end(casts.get(owner));
        return { ok: true };
      case "GET /api/cast/status":
        return { status: await status(owner) };
      case "GET /api/cast/harbors":
        await look();
        return { name: "Pier Server", harbors: [...piers.values()] };
      case "POST /api/cast/harbors/ask":
        return askPier(body);
      default:
        return null;
    }
  }

  const sweeper = setInterval(() => {
    for (const cast of [...casts.values()])
      if (cast.links.every((one) => Date.now() - one.used > LINK_IDLE_MS || Date.now() - one.born > LINK_AGE_MS)) end(cast, false).catch(() => {});
  }, 60_000);
  sweeper.unref();

  return {
    route,
    serve,
    /** Signed out: the links end, so the television stops as well. */
    async endAll(owner) {
      await Promise.all([...casts.values()].filter((cast) => !owner || cast.owner === owner).map((cast) => end(cast)));
    },
    async stop() {
      clearInterval(sweeper);
      await Promise.all([...casts.values()].map((cast) => end(cast, false)));
    },
  };
}
