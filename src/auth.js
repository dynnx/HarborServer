// One password for the server, sessions in an HttpOnly cookie, and a setup code from the log so
// that only the person who can see the server may claim a fresh one.
import { createHash, randomBytes, randomInt, scrypt, timingSafeEqual } from "node:crypto";
import { isIP } from "node:net";
import { join } from "node:path";
import { promisify } from "node:util";
import { readIfThere, writeSafe } from "./files.js";

const derive = promisify(scrypt);
const COST = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const SESSION_DAYS = 30;
const MAX_SESSIONS = 100;
export const MIN_PASSWORD = 8;
const MAX_PASSWORD = 512;
const LETTERS = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

const sha = (text) => createHash("sha256").update(text).digest("hex");
const same = (a, b) => timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

export class AuthError extends Error {
  constructor(message, status = 403, wait = 0) {
    super(message);
    this.status = status;
    this.wait = wait;
  }
}

async function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = await derive(password.normalize("NFKC"), salt, 32, COST);
  return `scrypt$${COST.N}$${COST.r}$${COST.p}$${salt.toString("base64")}$${hash.toString("base64")}`;
}

async function matches(password, saved) {
  const [, N, r, p, salt, hash] = saved.split("$");
  const want = Buffer.from(hash, "base64");
  const got = await derive(password.normalize("NFKC"), Buffer.from(salt, "base64"), want.length, {
    N: Number(N),
    r: Number(r),
    p: Number(p),
    maxmem: COST.maxmem,
  });
  return timingSafeEqual(want, got);
}

/** Slows guessing down: for one address after 5 wrong tries, for everybody after 60. */
function createLimiter(now) {
  const tries = new Map();
  const window = 15 * 60_000;
  const group = (ip) => (isIP(ip) === 6 && !ip.startsWith("::ffff:") ? ip.split(":").slice(0, 4).join(":") : ip);
  const left = (name, free) => {
    const entry = tries.get(name);
    if (!entry) return 0;
    if (now() - entry.last > window) {
      tries.delete(name);
      return 0;
    }
    if (entry.count < free) return 0;
    const pause = Math.min(window, 2 ** Math.min(20, entry.count - free) * 5_000);
    return Math.max(0, entry.last + pause - now());
  };
  return {
    check(ip) {
      const wait = Math.max(left(group(ip), 5), left("*", 60));
      if (wait > 0)
        throw new AuthError(`Too many wrong tries. Wait ${Math.ceil(wait / 1000)} seconds.`, 429, Math.ceil(wait / 1000));
    },
    /** Counted before the slow comparison, so many tries at once don't slip through. */
    count(ip) {
      for (const name of [group(ip), "*"]) {
        const entry = tries.get(name) ?? { count: 0, last: 0 };
        tries.set(name, { count: entry.count + 1, last: now() });
      }
      if (tries.size > 10_000) tries.delete(tries.keys().next().value);
    },
    /** Takes back one counted try. The address itself starts fresh. */
    good(ip) {
      tries.delete(group(ip));
      const all = tries.get("*");
      if (all) all.count = Math.max(0, all.count - 1);
    },
  };
}

export async function openAuth(data, { password = "", now = Date.now } = {}) {
  const path = join(data, "auth.json");
  const saved = await readIfThere(path);
  const state = saved ? JSON.parse(saved.toString("utf8")) : { password: null, sessions: {} };
  const limiter = createLimiter(now);
  let writing = Promise.resolve();
  const save = () => {
    writing = writing.catch(() => {}).then(() => writeSafe(path, JSON.stringify(state)));
    return writing;
  };

  if (password) {
    if (password.length < MIN_PASSWORD) throw new Error(`HARBOR_PASSWORD needs at least ${MIN_PASSWORD} characters.`);
    if (!state.password || !(await matches(password, state.password))) {
      state.password = await hashPassword(password);
      state.sessions = {};
      await save();
    }
  }

  let setupCode = null;
  if (!state.password) {
    const letters = Array.from({ length: 8 }, () => LETTERS[randomInt(LETTERS.length)]).join("");
    setupCode = `${letters.slice(0, 4)}-${letters.slice(4)}`;
  }

  const checkNew = (text) => {
    if (typeof text !== "string" || text.length < MIN_PASSWORD)
      throw new AuthError(`Use at least ${MIN_PASSWORD} characters.`, 400);
    if (text.length > MAX_PASSWORD) throw new AuthError("That password is too long.", 400);
  };

  async function startSession() {
    const token = randomBytes(32).toString("base64url");
    const all = Object.entries(state.sessions).filter(([, s]) => s.until > now());
    all.sort((a, b) => a[1].until - b[1].until);
    state.sessions = Object.fromEntries(all.slice(-(MAX_SESSIONS - 1)));
    state.sessions[sha(token)] = { until: now() + SESSION_DAYS * 86_400_000 };
    await save();
    return token;
  }

  let busy = 0;
  async function checkPassword(ip, text) {
    limiter.check(ip);
    if (typeof text !== "string" || text.length > MAX_PASSWORD) throw new AuthError("That password is not right.");
    if (busy >= 4) throw new AuthError("The server is busy. Try again.", 429, 2);
    limiter.count(ip);
    busy += 1;
    try {
      if (!(await matches(text, state.password))) throw new AuthError("That password is not right.");
    } finally {
      busy -= 1;
    }
    limiter.good(ip);
  }

  return {
    get needsSetup() {
      return !state.password;
    },
    get setupCode() {
      return setupCode;
    },
    fixedPassword: Boolean(password),
    sessionSeconds: SESSION_DAYS * 86_400,

    async setup(ip, code, text) {
      if (state.password) throw new AuthError("This server already has a password.", 409);
      limiter.check(ip);
      limiter.count(ip);
      const typed = String(code ?? "").toUpperCase().replace(/O/g, "0").replace(/[IL]/g, "1").replace(/[^0-9A-Z]/g, "");
      if (!same(typed, setupCode.replace("-", ""))) throw new AuthError("That setup code is not right. It is in the server's log.");
      checkNew(text);
      const hash = await hashPassword(text);
      // Somebody else may have finished while this one was working.
      if (state.password) throw new AuthError("This server already has a password.", 409);
      limiter.good(ip);
      state.password = hash;
      setupCode = null;
      return startSession();
    },

    async login(ip, text) {
      if (!state.password) throw new AuthError("Set a password first.", 409);
      await checkPassword(ip, text);
      return startSession();
    },

    /** The session's id, or null. Also moves its end date, at most once a day. */
    session(token) {
      if (!token || token.length > 100) return null;
      const id = sha(token);
      const entry = Object.hasOwn(state.sessions, id) ? state.sessions[id] : null;
      if (!entry || entry.until <= now()) return null;
      const until = now() + SESSION_DAYS * 86_400_000;
      let renewed = false;
      if (until - entry.until > 86_400_000) {
        entry.until = until;
        renewed = true;
        save().catch(() => {});
      }
      return { id, renewed };
    },
    alive: (id) => Object.hasOwn(state.sessions, id) && state.sessions[id].until > now(),

    async logout(id) {
      delete state.sessions[id];
      await save();
    },
    async logoutAll() {
      state.sessions = {};
      await save();
    },
    async changePassword(ip, old, text) {
      if (password) throw new AuthError("The password is set with HARBOR_PASSWORD. Change it there.", 409);
      await checkPassword(ip, old);
      checkNew(text);
      state.password = await hashPassword(text);
      state.sessions = {};
      return startSession();
    },
    settle: () => writing,
  };
}

/** For `npm run reset-password`: the next start prints a new setup code. Saved data stays. */
export async function resetPassword(data) {
  await writeSafe(join(data, "auth.json"), JSON.stringify({ password: null, sessions: {} }));
}
