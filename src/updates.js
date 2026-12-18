// Tells you when a newer Harbor Server is out on GitHub, on the Public or the Beta channel.
// Docker can't swap itself out from inside, so installing is left to scripts/self-update.*, which
// asks this file (through update-cli.js) whether to go ahead.
import { join } from "node:path";
import { readIfThere, writeSafe } from "./files.js";

export const REPO = "dynnx/HarborServer";
export const CHANNELS = ["public", "beta"];
const EVERY = 6 * 60 * 60 * 1000;
const NOTES_MAX = 20_000;
const VERSION = /^(\d+)\.(\d+)\.(\d+)(?:-beta\.(\d+))?$/;

/** "1.3.0-beta.2" → [1, 3, 0, 2]; a public version has Infinity last, so it sorts after its betas. */
export function parseVersion(text) {
  const m = VERSION.exec(String(text ?? ""));
  if (!m) return null;
  return [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? Infinity : Number(m[4])];
}

/** Only tags like v1.2.3 and v1.2.3-beta.4 count. */
export const versionOfTag = (tag) => (/^v\d/.test(String(tag ?? "")) && parseVersion(tag.slice(1)) ? tag.slice(1) : null);

/** Below 0 when a is older, 0 when the same, above 0 when a is newer. Unreadable versions are oldest. */
export function compareVersions(a, b) {
  const x = parseVersion(a);
  const y = parseVersion(b);
  if (!x || !y) return (x ? 1 : 0) - (y ? 1 : 0);
  for (let i = 0; i < 4; i += 1) if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1;
  return 0;
}

export const isBeta = (version) => /-beta\.\d+$/.test(version);

/** The version scripts/release.sh makes next. */
export function nextVersion(current, channel) {
  const v = parseVersion(current);
  if (!v) throw new Error(`"${current}" is not a version like 1.2.3 or 1.2.3-beta.4.`);
  const [major, minor, patch, beta] = v;
  if (channel === "beta") return beta === Infinity ? `${major}.${minor + 1}.0-beta.1` : `${major}.${minor}.${patch}-beta.${beta + 1}`;
  if (channel === "public") return beta === Infinity ? `${major}.${minor}.${patch + 1}` : `${major}.${minor}.${patch}`;
  throw new Error('The channel is "beta" or "public".');
}

/**
 * The newest release for a channel. Public sees only full releases; Beta sees those and
 * pre-releases, whichever is newest. Drafts and tags that are not ours are left out.
 */
export function pickRelease(releases, channel) {
  let best = null;
  for (const r of Array.isArray(releases) ? releases : []) {
    if (!r || r.draft) continue;
    const version = versionOfTag(r.tag_name);
    if (!version) continue;
    const beta = Boolean(r.prerelease) || isBeta(version);
    if (beta && channel !== "beta") continue;
    if (best && compareVersions(version, best.version) <= 0) continue;
    best = {
      version,
      tag: r.tag_name,
      beta,
      notes: String(r.body ?? "").slice(0, NOTES_MAX),
      url: typeof r.html_url === "string" && r.html_url.startsWith("https://github.com/") ? r.html_url : `https://github.com/${REPO}/releases`,
      publishedAt: r.published_at ?? null,
    };
  }
  return best;
}

/** Says why GitHub did not answer, without ever repeating the token. */
function explain(status, hasToken) {
  if (status === 404)
    return hasToken
      ? "GitHub says the token can't see dynnx/HarborServer. Give it read access to that repository (Contents: Read)."
      : "dynnx/HarborServer is private, so its releases can't be seen yet. Set HARBOR_UPDATE_TOKEN (a read-only GitHub token), or wait until the repository is public.";
  if (status === 401) return "GitHub did not accept HARBOR_UPDATE_TOKEN. It may have expired.";
  if (status === 403 || status === 429) return "GitHub asked Harbor to wait (too many checks). It tries again later.";
  return `GitHub answered ${status}. Harbor tries again later.`;
}

/** Asks GitHub for the releases. Answers { releases } or { error }. */
export async function fetchReleases({ fetch = globalThis.fetch, token = "", repo = REPO } = {}) {
  const headers = { accept: "application/vnd.github+json", "user-agent": "Harbor", "x-github-api-version": "2022-11-28" };
  if (token) headers.authorization = `Bearer ${token}`;
  let answer;
  try {
    answer = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=20`, { headers, signal: AbortSignal.timeout(15_000) });
  } catch {
    return { error: "GitHub can't be reached from this server." };
  }
  if (!answer.ok) return { error: explain(answer.status, Boolean(token)) };
  try {
    const releases = await answer.json();
    if (Array.isArray(releases)) return { releases };
  } catch {
    // Same answer as below.
  }
  return { error: "GitHub sent something Harbor did not understand." };
}

const clean = (saved) => {
  const s = saved && typeof saved === "object" ? saved : {};
  const release = (r) => (r && parseVersion(r.version) && versionOfTag(r.tag) === r.version ? r : null);
  return {
    channel: CHANNELS.includes(s.channel) ? s.channel : "public",
    auto: s.auto !== false,
    checkedAt: Number.isFinite(s.checkedAt) ? s.checkedAt : 0,
    error: typeof s.error === "string" ? s.error : null,
    latest: { public: release(s.latest?.public), beta: release(s.latest?.beta) },
    requested: s.requested && parseVersion(s.requested.version) ? s.requested : null,
  };
};

export async function readUpdateState(data) {
  const bytes = await readIfThere(join(data, "updates.json"));
  try {
    return clean(bytes && JSON.parse(bytes.toString("utf8")));
  } catch {
    return clean(null);
  }
}

/** What the self-update script should do, from a saved state and the running version. */
export function decide(state, current) {
  const latest = state.latest[state.channel];
  const available = Boolean(latest && compareVersions(latest.version, current) > 0);
  const requested = Boolean(state.requested && compareVersions(state.requested.version, current) > 0);
  return { latest, available, install: available && (state.auto || requested) };
}

export async function createUpdater({ data, version, token = "", fetch, now = Date.now, log = console, repo = REPO, inContainer = false } = {}) {
  let state = await readUpdateState(data);
  let checking = null;
  let timer = null;

  // A request for a version that is here now (or older) is done.
  if (state.requested && compareVersions(state.requested.version, version) <= 0) {
    state.requested = null;
    await save();
  }

  async function save() {
    await writeSafe(join(data, "updates.json"), `${JSON.stringify(state, null, 2)}\n`);
  }

  function status() {
    const { latest, available, install } = decide(state, version);
    return {
      current: version,
      channel: state.channel,
      auto: state.auto,
      checkedAt: state.checkedAt || null,
      checking: Boolean(checking),
      error: state.error,
      latest,
      available,
      requested: state.requested,
      willInstall: install,
      tokenSet: Boolean(token),
      repo,
      command: inContainer ? "scripts/self-update.sh  (Windows: scripts\\self-update.ps1)" : "scripts/self-update.sh",
    };
  }

  function check() {
    checking ??= (async () => {
      const got = await fetchReleases({ fetch, token, repo });
      state.checkedAt = now();
      if (got.error) {
        state.error = got.error;
        log.warn(`Update check: ${got.error}`);
      } else {
        state.error = null;
        state.latest = { public: pickRelease(got.releases, "public"), beta: pickRelease(got.releases, "beta") };
      }
      await save();
    })().finally(() => (checking = null));
    return checking.then(status);
  }

  function schedule(wait) {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      await check().catch(() => {});
      schedule(EVERY);
    }, Math.max(0, wait));
    timer.unref?.();
  }

  return {
    status,
    check,
    /** Checks now if the last check is 6 hours old, then every 6 hours. */
    start() {
      schedule(state.checkedAt + EVERY - now());
    },
    stop() {
      clearTimeout(timer);
    },
    async setChannel(channel) {
      if (!CHANNELS.includes(channel)) throw new TypeError('The channel is "public" or "beta".');
      state.channel = channel;
      // A beta asked for on Beta is not wanted any more on Public.
      if (state.requested && compareVersions(state.requested.version, state.latest[channel]?.version ?? "") > 0) state.requested = null;
      await save();
      return status();
    },
    async setAuto(on) {
      state.auto = Boolean(on);
      await save();
      return status();
    },
    /** Leaves a note for the update task on the host: install this one next time you run. */
    async request() {
      const { latest, available } = decide(state, version);
      if (!available) throw new TypeError("There is no newer version to install.");
      state.requested = { version: latest.version, tag: latest.tag, at: now() };
      await save();
      return status();
    },
    async cancel() {
      state.requested = null;
      await save();
      return status();
    },
    /** The API under /api/updates. Answers the new status, or throws TypeError for a bad request. */
    async route(method, path, body = {}) {
      switch (`${method} ${path}`) {
        case "GET /api/updates":
          return status();
        case "POST /api/updates/check":
          return check();
        case "POST /api/updates/channel":
          return this.setChannel(body.channel);
        case "POST /api/updates/auto":
          return this.setAuto(body.on === true);
        case "POST /api/updates/apply":
          return this.request();
        case "POST /api/updates/cancel":
          return this.cancel();
        default:
          return null;
      }
    },
  };
}
