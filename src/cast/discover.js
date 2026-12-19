// Looks for receivers and other Pier apps at home: SSDP for Roku and DLNA, mDNS for Google Cast and
// Pier. The address of a device is always the one its answer came from.
import dgram from "node:dgram";
import { setTimeout as wait } from "node:timers/promises";
import { homeAddress, ownAddresses } from "./home.js";

const SSDP_GROUP = "239.255.255.250";
const MDNS_GROUP = "224.0.0.251";
const TARGETS = [
  "urn:schemas-upnp-org:device:MediaRenderer:1",
  "urn:schemas-upnp-org:device:MediaRenderer:2",
  "urn:schemas-upnp-org:device:MediaRenderer:3",
  "urn:schemas-upnp-org:service:AVTransport:1",
  "urn:dial-multiscreen-org:service:dial:1",
  "roku:ecp",
];
export const CAST_SERVICE = "_googlecast._tcp.local";
export const PIER_SERVICE = "_harbor-link._tcp.local";
const [PTR, TXT, SRV] = [12, 16, 33];

const search = (target) =>
  Buffer.from(`M-SEARCH * HTTP/1.1\r\nHOST: ${SSDP_GROUP}:1900\r\nMAN: "ssdp:discover"\r\nMX: 1\r\nST: ${target}\r\nUSER-AGENT: Pier/1.0 UPnP/1.0\r\n\r\n`);

/** One answer to a search. A location that points at another device is not followed. */
export function readSsdp(text, sender) {
  const headers = new Map();
  for (const line of text.split(/\r?\n/).slice(1)) {
    const at = line.indexOf(":");
    const name = line.slice(0, at).trim().toLowerCase();
    if (at > 0 && !headers.has(name)) headers.set(name, line.slice(at + 1).trim());
  }
  const target = (headers.get("st") ?? headers.get("nt") ?? "").toLowerCase();
  let location;
  try {
    location = new URL(headers.get("location") ?? "");
  } catch {
    return null;
  }
  if (!target || location.protocol !== "http:" || location.hostname !== sender || location.username) return null;
  const usn = headers.get("usn") ?? "";
  return { target, location, id: /uuid:([^:\s]+)/i.exec(usn)?.[1] ?? location.host };
}

export function mdnsQuestion(questions) {
  const head = Buffer.alloc(12);
  head.writeUInt16BE(questions.length, 4);
  const parts = questions.flatMap(([name, type]) => {
    const labels = (Array.isArray(name) ? name : name.split(".")).map((label) => {
      const bytes = Buffer.from(label);
      return Buffer.concat([Buffer.from([bytes.length]), bytes]);
    });
    // The top bit asks for the answer to come straight back.
    return [...labels, Buffer.from([0, type >> 8, type & 255, 0x80, 1])];
  });
  return Buffer.concat([head, ...parts]);
}

/** The records of an mDNS packet that matter here. Throws on anything odd. */
export function readMdns(bytes) {
  let at = 12;
  const readName = (from) => {
    const labels = [];
    let end = 0;
    let place = from;
    for (let hops = 0; hops < 64; hops += 1) {
      const length = bytes.readUInt8(place);
      if (length === 0) return { labels, end: end || place + 1 };
      if (length >= 0xc0) {
        end ||= place + 2;
        place = ((length & 0x3f) << 8) | bytes.readUInt8(place + 1);
        continue;
      }
      if (length > 63 || place + 1 + length > bytes.length) break;
      labels.push(bytes.toString("utf8", place + 1, place + 1 + length));
      place += 1 + length;
    }
    throw new Error("Not a name.");
  };
  const asked = bytes.readUInt16BE(4);
  const given = bytes.readUInt16BE(6) + bytes.readUInt16BE(8) + bytes.readUInt16BE(10);
  for (let n = 0; n < asked; n += 1) at = readName(at).end + 4;
  const records = [];
  for (let n = 0; n < Math.min(given, 200); n += 1) {
    const { labels, end } = readName(at);
    const type = bytes.readUInt16BE(end);
    const length = bytes.readUInt16BE(end + 8);
    const start = end + 10;
    at = start + length;
    if (at > bytes.length) throw new Error("Cut off.");
    const name = labels.join(".");
    if (type === PTR) records.push({ type, name, labels: readName(start).labels });
    if (type === SRV) records.push({ type, name, port: bytes.readUInt16BE(start + 4) });
    if (type === TXT) {
      const fields = {};
      for (let i = start; i < at; i += 1 + bytes[i]) {
        const text = bytes.toString("utf8", i + 1, Math.min(at, i + 1 + bytes[i]));
        const eq = text.indexOf("=");
        if (eq > 0) fields[text.slice(0, eq).toLowerCase()] ??= text.slice(eq + 1);
      }
      records.push({ type, name, fields });
    }
  }
  return records;
}

async function openSocket(address, onMessage) {
  const socket = dgram.createSocket("udp4");
  socket.on("error", () => {});
  socket.on("message", onMessage);
  try {
    await new Promise((resolve, reject) => {
      socket.once("error", reject);
      socket.bind(0, address, resolve);
    });
    if (address) {
      socket.setMulticastInterface(address);
      socket.setMulticastTTL(4);
    }
    return socket;
  } catch {
    socket.close();
    return null;
  }
}

/**
 * Searches once. `addresses` are asked directly, which also works where a search of the whole
 * network does not (Docker). `everyone` is the search of the whole network.
 */
export async function discover({ everyone = true, addresses = [], loopback = false, ms = 2600 } = {}) {
  const ssdp = new Map();
  const services = new Map();
  const heard = (bytes, { address: sender }) => {
    if (!homeAddress(sender, loopback)) return;
    if (bytes.toString("latin1", 0, 5) === "HTTP/" || bytes.toString("latin1", 0, 6) === "NOTIFY") {
      const answer = readSsdp(bytes.toString("utf8"), sender);
      if (answer && ssdp.size < 400) ssdp.set(`${sender} ${answer.target} ${answer.location.href}`, { ...answer, host: sender });
      return;
    }
    let records;
    try {
      records = readMdns(bytes);
    } catch {
      return;
    }
    const of = (name) => {
      const key = `${sender} ${name.toLowerCase()}`;
      if (!services.has(key) && services.size < 400) services.set(key, { host: sender });
      return services.get(key) ?? {};
    };
    for (const record of records) {
      if (record.type === PTR && [CAST_SERVICE, PIER_SERVICE].includes(record.name.toLowerCase()))
        Object.assign(of(record.labels.join(".")), { service: record.name.toLowerCase(), labels: record.labels });
      if (record.type === SRV) of(record.name).port = record.port;
      if (record.type === TXT) of(record.name).fields = record.fields;
    }
  };

  const sockets = [];
  const direct = addresses.length ? await openSocket(undefined, heard) : null;
  if (direct) sockets.push({ socket: direct, to: addresses });
  if (everyone)
    for (const { address } of ownAddresses()) {
      const socket = await openSocket(address, heard);
      if (socket) sockets.push({ socket, to: null });
    }
  const say = (bytes, group, port) => {
    for (const { socket, to } of sockets) for (const host of to ?? [group]) socket.send(bytes, port, host, () => {});
  };
  const ends = Date.now() + ms;
  for (let turn = 0; turn < 3 && sockets.length; turn += 1) {
    for (const target of TARGETS) say(search(target), SSDP_GROUP, 1900);
    say(mdnsQuestion([[CAST_SERVICE, PTR], [PIER_SERVICE, PTR]]), MDNS_GROUP, 5353);
    // Some devices give only their name at first.
    for (const found of services.values())
      if (found.labels && !(found.port && found.fields)) say(mdnsQuestion([[found.labels, SRV], [found.labels, TXT]]), MDNS_GROUP, 5353);
    await wait(500);
  }
  if (sockets.length) await wait(Math.max(0, ends - Date.now()));
  for (const { socket } of sockets) socket.close();
  return { ssdp: [...ssdp.values()], services: [...services.values()].filter((s) => s.service && s.port) };
}
