// The only way casting reaches into the home network: plain calls to one address that answered a
// search or that the owner typed. Names, redirects and addresses outside the home are refused, so
// this can never become a way past guard.js.
import http from "node:http";
import { BlockList, isIPv4 } from "node:net";
import { networkInterfaces } from "node:os";

export class CastError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.status = status;
  }
}

const home = new BlockList();
home.addSubnet("10.0.0.0", 8, "ipv4");
home.addSubnet("172.16.0.0", 12, "ipv4");
home.addSubnet("192.168.0.0", 16, "ipv4");

/** Addresses routers give out at home. `loopback` is only for the tests. */
export const homeAddress = (ip, loopback = false) =>
  isIPv4(ip) && (home.check(ip, "ipv4") || (loopback && ip === "127.0.0.1"));

const toNumber = (ip) => ip.split(".").reduce((sum, part) => sum * 256 + Number(part), 0);

/** This computer's own home addresses. */
export function ownAddresses() {
  return Object.values(networkInterfaces())
    .flat()
    .filter((net) => net && !net.internal && net.family === "IPv4" && homeAddress(net.address))
    .map((net) => ({ address: net.address, netmask: net.netmask }));
}

/** The one of this computer's addresses that a receiver can reach best. */
export function addressFacing(ip, own = ownAddresses()) {
  const near = own.find(({ address, netmask }) => {
    const size = 2 ** 32 - toNumber(netmask);
    return Math.floor(toNumber(address) / size) === Math.floor(toNumber(ip) / size);
  });
  return (near ?? own[0])?.address ?? null;
}

/** One call to a receiver. Never follows a redirect, and reads no more than it has to. */
export function callHome({ host, port, path, method = "GET", headers = {}, body, timeout = 6000, limit = 1024 * 1024, loopback = false }) {
  if (!homeAddress(host, loopback)) return Promise.reject(new CastError("That is not an address in your home.", 400));
  return new Promise((resolve, reject) => {
    const request = http.request({
      host,
      port,
      path,
      method,
      agent: false,
      headers: { "user-agent": "Pier/1.0 UPnP/1.0", connection: "close", ...headers, ...(method === "POST" ? { "content-length": Buffer.byteLength(body ?? "") } : {}) },
    });
    const timer = setTimeout(() => request.destroy(new CastError("The device did not answer.", 504)), timeout);
    const fail = (error) => {
      clearTimeout(timer);
      reject(error instanceof CastError ? error : new CastError("The device did not answer.", 504));
    };
    request.once("error", fail);
    request.once("response", (response) => {
      const chunks = [];
      let size = 0;
      response.on("data", (chunk) => {
        size += chunk.length;
        if (size > limit) request.destroy(new CastError("The device sent too much."));
        else chunks.push(chunk);
      });
      response.once("error", fail);
      response.once("end", () => {
        clearTimeout(timer);
        resolve({ status: response.statusCode, headers: response.headers, body: Buffer.concat(chunks).toString("utf8") });
      });
    });
    request.end(method === "POST" ? (body ?? "") : undefined);
  });
}

export const escapeXml = (text) =>
  String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]);

export const unescapeXml = (text) =>
  text.replace(/&(?:(amp|lt|gt|quot|apos)|#(\d{1,7})|#x([\da-f]{1,6}));/gi, (all, name, ten, hex) => {
    if (name) return { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" }[name.toLowerCase()];
    const code = ten ? Number(ten) : Number.parseInt(hex, 16);
    return code <= 0x10ffff ? String.fromCodePoint(code) : all;
  });

/** The text of the first such element, whatever its namespace prefix. */
export function tag(xml, name) {
  const found = new RegExp(`<(?:[\\w.-]+:)?${name}(?:\\s[^>]*)?>([^<]*)</`, "i").exec(xml);
  return found ? unescapeXml(found[1]).trim() : "";
}

/** A name from the network, made safe to show and to keep. */
export const cleanName = (text, fallback = "") =>
  String(text ?? "")
    // oxlint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f\u2028\u2029\u202a-\u202e\u2066-\u2069]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80) || fallback;
