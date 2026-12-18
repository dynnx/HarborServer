// Decides which addresses the server may call for the browser. Everything that is not on the
// public internet is refused unless the owner listed it, so a web page or add-on can't use the
// server to reach a router, another computer at home or a cloud metadata address.
import { lookup as dnsLookup } from "node:dns";
import { BlockList, isIP } from "node:net";

export class BlockedError extends Error {
  constructor(message) {
    super(message);
    this.name = "BlockedError";
    this.code = "EBLOCKED";
  }
}

const local = new BlockList();
for (const [net, bits] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.88.99.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
])
  local.addSubnet(net, bits, "ipv4");
for (const [net, bits] of [
  ["::", 127], // unspecified and loopback
  ["100::", 64],
  ["2001::", 23], // Teredo, ORCHID and other special ranges
  ["2001:db8::", 32],
  ["2002::", 16], // 6to4 hides an IPv4 address
  ["fc00::", 7],
  ["fec0::", 10],
  ["ff00::", 8],
])
  local.addSubnet(net, bits, "ipv6");

// Never allowed, not even when the owner lists a name that points here: cloud metadata lives here.
const never = new BlockList();
never.addSubnet("169.254.0.0", 16, "ipv4");
never.addSubnet("fe80::", 10, "ipv6");
never.addAddress("fd00:ec2::254", "ipv6");

/** The eight 16-bit groups of an IPv6 address. */
function groups(ip) {
  let text = ip.split("%")[0].toLowerCase();
  const dotted = /^(.*:)(\d+)\.(\d+)\.(\d+)\.(\d+)$/.exec(text);
  if (dotted) {
    const [a, b, c, d] = dotted.slice(2).map(Number);
    text = `${dotted[1]}${((a << 8) | b).toString(16)}:${((c << 8) | d).toString(16)}`;
  }
  const [head, tail] = text.split("::");
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  const gap = tail === undefined ? 0 : 8 - left.length - right.length;
  return [...left, ...Array(Math.max(0, gap)).fill("0"), ...right].map((g) => Number.parseInt(g, 16));
}

/** The IPv4 address inside a mapped (::ffff:), compatible (::) or NAT64 (64:ff9b::) address. */
function innerV4(ip) {
  const g = groups(ip);
  const v4 = () => `${g[6] >> 8}.${g[6] & 255}.${g[7] >> 8}.${g[7] & 255}`;
  const zeros = (from, to) => g.slice(from, to).every((n) => n === 0);
  if (zeros(0, 5) && g[5] === 0xffff) return v4();
  if (zeros(0, 6) && (g[6] !== 0 || g[7] > 1)) return v4();
  if (g[0] === 0x64 && g[1] === 0xff9b && zeros(2, 6)) return v4();
  if (g[0] === 0x64 && g[1] === 0xff9b) return "127.0.0.1"; // local-use NAT64: can't tell, so refuse
  return null;
}

/** "public", "local" or "never". */
export function addressKind(ip) {
  const family = isIP(ip);
  if (family === 0) return "never";
  if (family === 6) {
    if (never.check(ip.split("%")[0], "ipv6")) return "never";
    const v4 = innerV4(ip);
    if (v4) return addressKind(v4);
    return local.check(ip.split("%")[0], "ipv6") ? "local" : "public";
  }
  if (never.check(ip, "ipv4")) return "never";
  return local.check(ip, "ipv4") ? "local" : "public";
}

const bare = (hostname) => hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");

function readAllow(entries) {
  return entries.map((entry) => {
    const url = new URL(/^https?:\/\//i.test(entry) ? entry : `http://${entry}`);
    const port = /:\d+$/.test(entry.replace(/^https?:\/\//i, "").replace(/\/.*$/, ""));
    return { host: bare(url.hostname), port: port ? Number(url.port || 80) : null };
  });
}

/** `publicOnly` is for code from other people: the owner's list does not count there. */
export function createGuard({ allow = [], resolve = dnsLookup, publicOnly = false } = {}) {
  const allowed = publicOnly ? [] : readAllow(allow);
  const advice = publicOnly ? "Add-ons can't reach it." : "Add it to HARBOR_ALLOW_HOSTS to allow it.";

  const listed = (hostname, port) => {
    const host = bare(hostname);
    return allowed.some((a) => a.host === host && (a.port === null || a.port === Number(port)));
  };

  /** Checks everything that can be known before connecting. Returns the parsed address. */
  function check(address) {
    let url;
    try {
      url = new URL(address);
    } catch {
      throw new BlockedError("That is not a web address.");
    }
    if (url.protocol !== "http:" && url.protocol !== "https:")
      throw new BlockedError("Only http and https addresses can be opened.");
    const host = bare(url.hostname);
    const port = url.port || (url.protocol === "https:" ? 443 : 80);
    if (isIP(host)) refuse(addressKind(host), listed(host, port), host);
    return url;
  }

  function refuse(kind, isListed, host) {
    if (kind === "public" || (kind === "local" && isListed)) return;
    throw new BlockedError(
      kind === "never"
        ? `${host} is never allowed.`
        : `${host} is inside the home network. ${advice}`,
    );
  }

  /** Used by the socket itself, so the address that was checked is the address that is connected to. */
  const lookupFor = (port) => (hostname, options, done) => {
    const opts = typeof options === "object" && options ? options : { family: options };
    resolve(hostname, { family: opts.family ?? 0, hints: opts.hints, all: true }, (error, found) => {
      if (error) return done(error);
      const isListed = listed(hostname, port);
      const good = found.filter(({ address }) => {
        const kind = addressKind(address);
        return kind === "public" || (kind === "local" && isListed);
      });
      if (good.length === 0) {
        return done(
          new BlockedError(`${hostname} points inside the home network. ${advice}`),
        );
      }
      if (opts.all) done(null, good);
      else done(null, good[0].address, good[0].family);
    });
  };

  return { check, lookupFor };
}
