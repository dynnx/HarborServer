// Serves the built web app. The list of files is made at the start and a request only picks from
// that list, so an address can never reach another file on the computer.
import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { readdir, readFile, stat } from "node:fs/promises";
import { extname, join, relative, sep } from "node:path";
import { promisify } from "node:util";
import { gzip } from "node:zlib";

const pack = promisify(gzip);
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
  ".wasm": "application/wasm",
  ".mp3": "audio/mpeg",
  ".m4a": "audio/mp4",
  ".ogg": "audio/ogg",
  ".wav": "audio/wav",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".txt": "text/plain; charset=utf-8",
  ".pdf": "application/pdf",
};
const PACKED = new Set([".html", ".js", ".mjs", ".css", ".json", ".svg", ".wasm", ".ttf", ".otf"]);

export async function openFolder(root) {
  const files = new Map();
  for (const entry of await readdir(root, { recursive: true, withFileTypes: true }).catch(() => [])) {
    if (!entry.isFile() || entry.name.startsWith(".") || entry.name.endsWith(".map")) continue;
    const path = join(entry.parentPath, entry.name);
    const info = await stat(path);
    const name = `/${relative(root, path).split(sep).join("/")}`;
    const type = TYPES[extname(entry.name).toLowerCase()] ?? "application/octet-stream";
    files.set(name, { path, type, size: info.size, tag: `"${info.size.toString(36)}-${Math.floor(info.mtimeMs).toString(36)}"` });
  }

  async function packed(file) {
    file.packed ??= readFile(file.path).then((bytes) => pack(bytes, { level: 6 }));
    return file.packed;
  }

  return {
    has: (name) => files.has(name),
    read: (name) => readFile(files.get(name).path),
    async serve(request, response, name, headers = {}) {
      const file = files.get(name);
      const out = {
        "content-type": file.type,
        etag: file.tag,
        "cache-control": /^\/assets\/.+-[\w-]{8}\.\w+$/.test(name) ? "private, max-age=31536000, immutable" : "no-cache",
        ...headers,
      };
      if (request.headers["if-none-match"] === file.tag) return response.writeHead(304, out).end();
      if (PACKED.has(extname(name)) && file.size > 1024 && file.size < 40e6 && /\bgzip\b/.test(request.headers["accept-encoding"] ?? "")) {
        const body = await packed(file);
        response.writeHead(200, { ...out, "content-encoding": "gzip", vary: "accept-encoding", "content-length": body.length });
        return response.end(request.method === "HEAD" ? undefined : body);
      }
      const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range ?? "");
      let options = {};
      let status = 200;
      out["content-length"] = file.size;
      if (range) {
        const start = Number(range[1]);
        const end = range[2] ? Math.min(Number(range[2]), file.size - 1) : file.size - 1;
        if (start > end) return response.writeHead(416, { "content-range": `bytes */${file.size}` }).end();
        options = { start, end };
        status = 206;
        out["content-range"] = `bytes ${start}-${end}/${file.size}`;
        out["content-length"] = end - start + 1;
      }
      out["accept-ranges"] = "bytes";
      response.writeHead(status, out);
      if (request.method === "HEAD") return response.end();
      createReadStream(file.path, options).on("error", () => response.destroy()).pipe(response);
    },
  };
}

/** The hashes of the scripts written inside a page, for its content security policy. */
export function scriptHashes(html) {
  return [...html.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/gi)].map(
    ([, code]) => `'sha256-${createHash("sha256").update(code).digest("base64")}'`,
  );
}
