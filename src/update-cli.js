// For scripts/self-update.*: prints what to install, one KEY=value per line.
//   node src/update-cli.js status [--channel public|beta] [--version 1.2.3]
// In Docker it runs inside the container (docker compose exec), so it sees the channel and the
// "install now" note saved by the server. It asks GitHub itself and changes nothing.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { readConfig, ROOT } from "./config.js";
import { CHANNELS, decide, fetchReleases, parseVersion, pickRelease, readUpdateState } from "./updates.js";

export async function updateStatus({ data, current, token, fetch, channel, version }) {
  const state = await readUpdateState(data);
  if (CHANNELS.includes(channel)) state.channel = channel;
  const got = await fetchReleases({ fetch, token });
  if (got.error) return { current, channel: state.channel, error: got.error, install: false };
  if (version) {
    const wanted = got.releases.find((r) => !r?.draft && r?.tag_name === `v${version}`);
    if (!wanted) return { current, channel: state.channel, error: `There is no release v${version}.`, install: false };
    return { current, channel: state.channel, latest: version, tag: wanted.tag_name, available: true, install: true };
  }
  state.latest = { public: pickRelease(got.releases, "public"), beta: pickRelease(got.releases, "beta") };
  const { latest, available, install } = decide(state, current);
  return {
    current,
    channel: state.channel,
    auto: state.auto,
    requested: state.requested?.version ?? "",
    latest: latest?.version ?? "",
    tag: latest?.tag ?? "",
    available,
    install,
  };
}

/** KEY=value lines. Values are versions, tags, words and our own messages, kept to one line. */
export const asLines = (result) =>
  Object.entries(result)
    .map(([key, value]) => `HARBOR_${key.toUpperCase()}=${typeof value === "boolean" ? (value ? 1 : 0) : String(value ?? "").replace(/[\r\n]+/g, " ")}`)
    .join("\n");

if (import.meta.filename === process.argv[1]) {
  const args = process.argv.slice(2);
  const option = (name) => {
    const at = args.indexOf(name);
    return at < 0 ? undefined : args[at + 1];
  };
  if (args[0] !== "status") {
    console.error("Use: node src/update-cli.js status [--channel public|beta] [--version 1.2.3]");
    process.exit(2);
  }
  const version = option("--version");
  if (version !== undefined && !parseVersion(version)) {
    console.error(`"${version}" is not a version like 1.2.3 or 1.2.3-beta.4.`);
    process.exit(2);
  }
  const config = readConfig();
  const { version: current } = JSON.parse(await readFile(join(ROOT, "package.json"), "utf8"));
  const result = await updateStatus({ data: config.data, current, token: config.updateToken, channel: option("--channel"), version });
  console.log(asLines(result));
  process.exit(result.error ? 1 : 0);
}
