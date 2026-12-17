// Collects the licences of everything inside the built web app into one text.
import { existsSync, readdirSync, readFileSync, realpathSync } from "node:fs";
import { dirname, join } from "node:path";

const read = (path) => readFileSync(path, "utf8").replaceAll("\r\n", "\n").trim();

/** The folder a package's import ends up in, looked up the way Node does. */
function find(name, from) {
  for (let at = from; ; at = dirname(at)) {
    const path = join(at, "node_modules", name);
    if (existsSync(join(path, "package.json"))) return realpathSync(path);
    if (dirname(at) === at) return null;
  }
}

export function notices(folders) {
  const seen = new Set();
  const texts = new Map();
  const visit = (folder) => {
    if (!folder || seen.has(folder)) return;
    seen.add(folder);
    const about = JSON.parse(read(join(folder, "package.json")));
    const files = readdirSync(folder).filter((name) => /^(licen[cs]e|copying|notice)([.-]|$)/i.test(name) && !/\.(js|json)$/.test(name));
    const licence = typeof about.license === "string" ? about.license : (about.license?.type ?? "see its home page");
    const text = files.map((name) => read(join(folder, name))).join("\n\n") || `Licence: ${licence}. The package has no licence file.`;
    texts.set(text, [...(texts.get(text) ?? []), `${about.name} ${about.version} (${licence})`]);
    for (const name of Object.keys({ ...about.dependencies, ...about.peerDependencies })) visit(find(name, folder));
  };
  for (const folder of folders) {
    const about = JSON.parse(read(join(folder, "package.json")));
    for (const name of Object.keys(about.dependencies ?? {})) visit(find(name, folder));
  }
  return [...texts]
    .map(([text, names]) => ({ text, names: [...new Set(names)].sort() }))
    .sort((a, b) => a.names[0].localeCompare(b.names[0]))
    .map(({ text, names }) => `${"=".repeat(78)}\n${names.join("\n")}\n${"=".repeat(78)}\n\n${text}\n`)
    .join("\n");
}
