// Puts a fresh build of the Harbor web app into web/. For whoever has the Harbor app's code:
//   npm run update-web -- <folder of the Harbor app>
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { notices } from "./notices.mjs";

const root = resolve(import.meta.dirname, "..");
const app = resolve(process.argv[2] ?? "");
if (!process.argv[2] || !existsSync(join(app, "src/lib/server/boot.ts"))) {
  console.error("Give the folder of the Harbor app, for example: npm run update-web -- ../Harbor");
  process.exit(1);
}

// Built next to web/ first, so a build that fails leaves the old one alone.
const fresh = mkdtempSync(join(root, "web-new-"));
const giveUp = (why) => {
  rmSync(fresh, { recursive: true, force: true });
  console.error(why);
  process.exit(1);
};
// Named, because a leftover vite.config.js from a type check would be used instead.
const vite = join(app, "node_modules/vite/bin/vite.js");
const built = spawnSync(process.execPath, [vite, "build", "--config", "vite.config.ts", "--mode", "server", "--outDir", fresh, "--emptyOutDir", "--logLevel", "error"], {
  cwd: app,
  stdio: "inherit",
});
if (built.status !== 0) giveUp("The build failed. web/ was not changed.");
for (const name of ["index.html", "plugin-worker.js"]) if (!existsSync(join(fresh, name))) giveUp(`${name} is missing from the build.`);

// These files are public: no source maps, and nothing about the computer they were made on.
const secrets = [homedir(), app, "sourceMappingURL=data:"];
let files = 0;
for (const entry of readdirSync(fresh, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue;
  files += 1;
  const path = join(entry.parentPath, entry.name);
  if (entry.name === ".DS_Store" || entry.name.endsWith(".map")) {
    rmSync(path);
    continue;
  }
  if (!/\.(js|mjs|css|html|json|svg|txt)$/.test(entry.name)) continue;
  const text = readFileSync(path, "utf8");
  const found = secrets.find((secret) => text.includes(secret));
  if (found) giveUp(`${entry.name} contains "${found}". web/ was not changed.`);
}

rmSync(join(root, "web"), { recursive: true, force: true });
renameSync(fresh, join(root, "web"));
chmodSync(join(root, "web"), 0o755);
writeFileSync(
  join(root, "THIRD-PARTY-NOTICES.txt"),
  `Harbor Server and the web app inside it use the work of others. Their licences are below.
More notices (fonts, data and artwork) are in the app under Settings, Licenses.
ffmpeg is a separate program with its own licence (https://ffmpeg.org/legal.html).

${notices([root, app])}`,
);
console.log(`web/ is new: ${files} files.`);
