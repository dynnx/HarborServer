// What Subling keeps: words, cards, bookmarks, its settings and its GitHub sign-in. They have a
// store of their own (encrypted like the other), so they are not sent to every page that opens,
// and a page sends only what it changed, so two open tabs never write over each other.
import { join } from "node:path";
import { HttpError } from "./http.js";
import { LimitError, openStore } from "./store.js";

const AREAS = new Set(["local", "sync"]);
const MAX_CHANGES = 2000;
const SPLIT = "\n";

const isMap = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

/** A word's status and the time it changed belong together, so they are one item on the disk. */
const groupOf = (key) => (key.startsWith("wt:") ? `w:${key.slice(3)}` : key);

function nameFor(profile, area, key) {
  return [profile, area, groupOf(key)].join(SPLIT);
}

/** Entries of a list that another page added meanwhile stay, unless they are in the new list. */
function joinLists(now, next) {
  const same = (entry) => (isMap(entry) && (entry.id ?? entry.key)) || JSON.stringify(entry);
  const have = new Set(next.map(same));
  return [...next, ...now.filter((entry) => !have.has(same(entry)))];
}

/** One change to one value. `behind` is true when the page had not seen the newest value yet. */
export function changed(now, change, behind) {
  if (change.value === null) return undefined;
  if (change.value !== undefined) {
    return behind && Array.isArray(now) && Array.isArray(change.value) ? joinLists(now, change.value) : change.value;
  }
  const next = new Map(Object.entries(isMap(now) ? now : {}));
  for (const field of change.drop ?? []) next.delete(String(field));
  for (const [field, value] of Object.entries(change.set ?? {})) next.set(field, value);
  return Object.fromEntries(next);
}

function readProfile(profile) {
  if (typeof profile !== "string" || !/^[^\0-\x1f]{1,128}$/.test(profile)) throw new HttpError(400, "That profile is not valid.");
  return profile;
}

function readChange(change) {
  const { area, key, value, set, drop } = change ?? {};
  const fine =
    AREAS.has(area) && typeof key === "string" && /^[^\0-\x1f]{1,200}$/.test(key) &&
    (value !== undefined || (isMap(set) && (drop === undefined || Array.isArray(drop))));
  if (!fine) throw new HttpError(400, "That change is not valid.");
  return change;
}

/** `tell` lets the other open pages know that there is something new, but not what. */
export async function openSubling(data, { log = console, tell = () => {} } = {}) {
  const store = await openStore(join(data, "subling"), { log });

  function load(profile, since = 0) {
    const start = profile + SPLIT;
    const groups = [];
    for (const [name, [rev, text]] of Object.entries(store.all())) {
      if (rev <= since || !name.startsWith(start)) continue;
      const [, area, group] = name.split(SPLIT);
      groups.push({ area, group, text });
    }
    return { rev: store.rev, groups };
  }

  async function save({ profile, page, since, changes }) {
    readProfile(profile);
    if (!Array.isArray(changes) || changes.length > MAX_CHANGES) throw new HttpError(400, "Nothing to save.");
    const seen = Number.isInteger(since) ? since : 0;
    const items = new Map();
    for (const change of changes.map(readChange)) {
      const name = nameFor(profile, change.area, change.key);
      if (!items.has(name)) items.set(name, []);
      items.get(name).push(change);
    }
    // Everything up to the answer happens in one go, so nothing can come in between.
    const known = new Set();
    const writes = [...items].map(([name, list]) => {
      const now = store.get(name);
      const behind = (now?.rev ?? 0) > seen;
      const values = new Map(Object.entries(now ? JSON.parse(now.value) : {}));
      for (const change of list) {
        const next = changed(values.get(change.key), change, behind);
        if (next === undefined) values.delete(change.key);
        else values.set(change.key, next);
      }
      if (!behind) known.add(name);
      return store.write(name, JSON.stringify(Object.fromEntries(values)), now?.rev ?? 0, page).then(
        () => null,
        (error) => {
          if (!(error instanceof LimitError)) throw error;
          return error.message;
        },
      );
    });
    const answer = load(profile, seen);
    answer.groups = answer.groups.filter(({ area, group }) => !known.has([profile, area, group].join(SPLIT)));
    const problem = (await Promise.all(writes)).find(Boolean);
    tell({ t: "subling", profile, rev: answer.rev }, String(page ?? ""));
    return { ...answer, problem };
  }

  return {
    save,
    load: ({ profile, since }) => load(readProfile(profile), Number.isInteger(since) ? since : 0),
    settle: () => store.settle(),
  };
}
