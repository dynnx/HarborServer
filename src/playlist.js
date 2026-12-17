// Rewrites an HLS playlist so every piece is fetched through this server. Each address carries a
// signature, so the browser can only ask for addresses that really were in a playlist.
import { createHmac, timingSafeEqual } from "node:crypto";

const sign = (secret, url) => createHmac("sha256", secret).update(url).digest().subarray(0, 16).toString("base64url");

export const isPlaylist = (text) => /^﻿?\s*#EXTM3U/.test(text);

/** The path of one address, relative to /media/<id>/. */
export const pieceFor = (secret, url) => `u/${sign(secret, url)}/${Buffer.from(url).toString("base64url")}`;

export function readPiece(secret, signature, packed) {
  const url = Buffer.from(packed, "base64url").toString("utf8");
  const want = Buffer.from(sign(secret, url));
  const got = Buffer.from(signature);
  return want.length === got.length && timingSafeEqual(want, got) ? url : null;
}

export function rewritePlaylist(text, base, link) {
  const swap = (address) => {
    if (/^(data|skd):/i.test(address)) return address;
    let url;
    try {
      url = new URL(address, base);
    } catch {
      return address;
    }
    return /^https?:$/.test(url.protocol) ? link(url.href) : address;
  };
  return text
    .split(/\r?\n/)
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) return line;
      if (trimmed[0] !== "#") return swap(trimmed);
      return line.replace(/\bURI="([^"]*)"/g, (_, address) => `URI="${swap(address)}"`);
    })
    .join("\n");
}
