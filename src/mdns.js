// Says on the home network that this server is here, the way Pier on a Mac does it, so an iPhone
// lists it by itself. Only the small part of mDNS (RFC 6762) that needs: one service, IPv4.
import dgram from "node:dgram";
import { networkInterfaces } from "node:os";

const GROUP = "224.0.0.251";
const PORT = 5353;
export const SERVICE = "_harbor-link._tcp.local";
const ALL_SERVICES = "_services._dns-sd._udp.local";
const TTL = 120;
const A = 1;
const PTR = 12;
const TXT = 16;
const SRV = 33;
const ANY = 255;

/** `labels` is a list, because a service's own name may have dots in it. */
function nameBytes(labels) {
  return Buffer.concat([...labels.map((label) => {
    const text = Buffer.from(label).subarray(0, 63);
    return Buffer.concat([Buffer.from([text.length]), text]);
  }), Buffer.from([0])]);
}

/** The questions in a packet, as {name, type}, or null when it is no question. */
export function readQuestions(packet) {
  if (packet.length < 12 || packet.readUInt16BE(2) & 0x8000) return null;
  const count = Math.min(packet.readUInt16BE(4), 32);
  const questions = [];
  let at = 12;
  for (let n = 0; n < count; n += 1) {
    const labels = [];
    let end = -1;
    for (let hops = 0; ; ) {
      if (at >= packet.length) return null;
      const size = packet[at];
      if (size === 0) {
        at += 1;
        break;
      }
      if ((size & 0xc0) === 0xc0) {
        if (at + 2 > packet.length || (hops += 1) > 16) return null;
        if (end < 0) end = at + 2;
        at = packet.readUInt16BE(at) & 0x3fff;
        continue;
      }
      if (size > 63 || at + 1 + size > packet.length || labels.length > 32) return null;
      labels.push(packet.toString("utf8", at + 1, at + 1 + size));
      at += 1 + size;
    }
    if (end >= 0) at = end;
    if (at + 4 > packet.length) return null;
    questions.push({ name: labels.join(".").toLowerCase(), type: packet.readUInt16BE(at) });
    at += 4;
  }
  return questions;
}

/** Everything that can be asked about this server at one address. */
export function recordsFor({ id, name, port, address }) {
  const service = SERVICE.split(".");
  const instance = [`Harbor ${name}`, ...service];
  const host = [`pier-${id.slice(0, 12)}`, "local"];
  const where = Buffer.alloc(6);
  where.writeUInt16BE(port, 4);
  const texts = [`id=${id}`, `name=${name}`, "api=1", "kind=browser"].map((text) => {
    const bytes = Buffer.from(text).subarray(0, 255);
    return Buffer.concat([Buffer.from([bytes.length]), bytes]);
  });
  return [
    { labels: service, type: PTR, data: nameBytes(instance), shared: true },
    { labels: instance, type: SRV, data: Buffer.concat([where, nameBytes(host)]) },
    { labels: instance, type: TXT, data: Buffer.concat(texts) },
    { labels: host, type: A, data: Buffer.from(address.split(".").map(Number)) },
    { labels: ALL_SERVICES.split("."), type: PTR, data: nameBytes(service), shared: true, quiet: true },
  ];
}

export function packetOf(records, ttl = TTL, query = 0) {
  const head = Buffer.alloc(12);
  head.writeUInt16BE(query, 0);
  head.writeUInt16BE(0x8400, 2);
  head.writeUInt16BE(records.length, 6);
  return Buffer.concat([head, ...records.map(({ labels, type, data, shared }) => {
    const fixed = Buffer.alloc(10);
    fixed.writeUInt16BE(type, 0);
    // The top bit says: forget what you knew under this name.
    fixed.writeUInt16BE(shared || query ? 1 : 0x8001, 2);
    fixed.writeUInt32BE(query ? Math.min(ttl, 10) : ttl, 4);
    fixed.writeUInt16BE(data.length, 8);
    return Buffer.concat([nameBytes(labels), fixed, data]);
  })]);
}

/** What to send back for these questions, or null when they are about something else. */
export function answersTo(questions, records) {
  const hit = records.some((record) =>
    questions.some((q) => q.name === record.labels.join(".").toLowerCase() && (q.type === record.type || q.type === ANY)));
  if (!hit) return null;
  const all = questions.some((q) => q.name === ALL_SERVICES);
  return records.filter((record) => (record.quiet ? all : true));
}

const homeInterfaces = () =>
  Object.values(networkInterfaces())
    .flatMap((nets) => nets ?? [])
    .filter((net) => net.family === "IPv4" && !net.internal)
    .map((net) => net.address);

/** `ready` is true when at least one network takes it. */
export function announce({ id, name, port, log = console, addresses = homeInterfaces(), mdnsPort = PORT }) {
  let stopped = false;
  const timers = [];
  const open = addresses.map((address) => {
    const records = recordsFor({ id, name, port, address });
    const socket = dgram.createSocket({ type: "udp4", reuseAddr: true });
    const say = (ttl) => socket.send(packetOf(records.filter((r) => !r.quiet), ttl), mdnsPort, GROUP, () => {});
    const ready = new Promise((resolve) => {
      socket.on("error", () => {
        resolve(false);
        socket.close(() => {});
        socket.removeAllListeners("message");
      });
      socket.bind(mdnsPort, () => {
        try {
          socket.addMembership(GROUP, address);
          socket.setMulticastInterface(address);
          socket.setMulticastTTL(255);
          socket.setMulticastLoopback(true);
        } catch {
          return resolve(false);
        }
        resolve(true);
        if (stopped) return;
        say(TTL);
        timers.push(setTimeout(() => !stopped && say(TTL), 1000).unref());
      });
      socket.on("message", (packet, from) => {
        const questions = stopped ? null : readQuestions(packet);
        const found = questions && answersTo(questions, records);
        if (!found) return;
        // A plain DNS client asks from a port of its own and wants the answer there.
        if (from.port !== mdnsPort) socket.send(packetOf(found, TTL, packet.readUInt16BE(0)), from.port, from.address, () => {});
        else socket.send(packetOf(found), mdnsPort, GROUP, () => {});
      });
      socket.unref();
    });
    return { socket, say, ready };
  });
  const ready = Promise.all(open.map((one) => one.ready)).then((all) => {
    const any = all.some(Boolean);
    if (!any) log.warn("This server could not be announced on the network. Add it on the iPhone by its address.");
    return any;
  });
  return {
    ready,
    stop() {
      if (stopped) return;
      stopped = true;
      timers.forEach(clearTimeout);
      for (const one of open)
        one.ready.then((ok) => {
          if (!ok) return;
          one.say(0);
          setTimeout(() => one.socket.close(() => {}), 50);
        });
    },
  };
}
