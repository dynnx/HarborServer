// Finds where a video can be cut without decoding it: the keyframe times kept in the index of an
// mkv or mp4 file. Reads only small pieces. Returns seconds, or null when there is no usable index.

const MAX_INDEX = 64 * 1024 * 1024;

/** read(start, length) gives a Buffer, shorter at the end of the file. */
export async function keyframeTimes(read, size, container) {
  try {
    const times = container === "mkv" ? await mkvTimes(read, size) : await mp4Times(read, size);
    if (!times || times.length < 2) return null;
    const clean = [...new Set(times.filter((t) => Number.isFinite(t) && t >= 0))].sort((a, b) => a - b);
    return clean.length < 2 ? null : clean;
  } catch {
    return null;
  }
}

// --- mkv ---

/** Reads an id or a size. Sizes lose their marker bit; "unknown" becomes -1. */
function vint(buffer, at, keepMarker) {
  const first = buffer[at];
  if (!first) return null;
  const length = Math.clz32(first) - 23;
  if (length > 8 || at + length > buffer.length) return null;
  let value = keepMarker ? first : first & (0xff >> length);
  let ones = (first & (0xff >> length)) === 0xff >> length;
  for (let i = 1; i < length; i += 1) {
    value = value * 256 + buffer[at + i];
    if (buffer[at + i] !== 0xff) ones = false;
  }
  return { value: !keepMarker && ones ? -1 : value, length };
}

function element(buffer, at) {
  const id = vint(buffer, at, true);
  if (!id) return null;
  const size = vint(buffer, at + id.length, false);
  if (!size) return null;
  const start = at + id.length + size.length;
  return { id: id.value, size: size.value, start, end: start + size.value };
}

function* children(buffer, from, to) {
  for (let at = from; at < to; ) {
    const el = element(buffer, at);
    if (!el || el.size < 0 || el.end > to) return;
    yield el;
    at = el.end;
  }
}

const number = (buffer, el) => {
  let n = 0;
  for (let i = el.start; i < el.end; i += 1) n = n * 256 + buffer[i];
  return n;
};

const ID = {
  SEGMENT: 0x18538067,
  SEEK_HEAD: 0x114d9b74,
  INFO: 0x1549a966,
  TRACKS: 0x1654ae6b,
  CLUSTER: 0x1f43b675,
  CUES: 0x1c53bb6b,
};

async function mkvTimes(read, size) {
  const head = await read(0, 256 * 1024);
  const ebml = element(head, 0);
  const segment = ebml && element(head, ebml.end);
  if (!segment || segment.id !== ID.SEGMENT) return null;
  const base = segment.start;
  const found = new Map();
  const seeks = new Map();

  for (let at = base; at < head.length; ) {
    const el = element(head, at);
    if (!el || el.size < 0 || el.id === ID.CLUSTER) break;
    found.set(el.id, at);
    if (el.id === ID.SEEK_HEAD && el.end <= head.length) {
      for (const seek of children(head, el.start, el.end)) {
        let id = 0;
        let position = -1;
        for (const part of children(head, seek.start, seek.end)) {
          if (part.id === 0x53ab) id = number(head, part);
          if (part.id === 0x53ac) position = number(head, part);
        }
        if (id && position >= 0) seeks.set(id, base + position);
      }
    }
    at = el.end;
  }

  const load = async (id) => {
    const at = found.get(id) ?? seeks.get(id);
    if (at === undefined || at >= size) return null;
    const start = await read(at, 64);
    const el = element(start, 0);
    if (!el || el.id !== id || el.size < 0 || el.size > MAX_INDEX) return null;
    const bytes = at + el.end <= head.length ? head.subarray(at, at + el.end) : await read(at, el.end);
    return bytes.length < el.end ? null : { bytes, el };
  };

  const info = await load(ID.INFO);
  const tracks = await load(ID.TRACKS);
  const cues = await load(ID.CUES);
  if (!tracks || !cues) return null;
  let scale = 1_000_000;
  if (info) {
    for (const el of children(info.bytes, info.el.start, info.el.end))
      if (el.id === 0x2ad7b1) scale = number(info.bytes, el);
  }
  let video = null;
  for (const entry of children(tracks.bytes, tracks.el.start, tracks.el.end)) {
    if (entry.id !== 0xae) continue;
    let track = null;
    let type = null;
    for (const el of children(tracks.bytes, entry.start, entry.end)) {
      if (el.id === 0xd7) track = number(tracks.bytes, el);
      if (el.id === 0x83) type = number(tracks.bytes, el);
    }
    if (type === 1 && video === null) video = track;
  }
  if (video === null) return null;

  const times = [];
  for (const point of children(cues.bytes, cues.el.start, cues.el.end)) {
    if (point.id !== 0xbb) continue;
    let time = null;
    let ours = false;
    for (const el of children(cues.bytes, point.start, point.end)) {
      if (el.id === 0xb3) time = number(cues.bytes, el);
      if (el.id === 0xb7) {
        for (const part of children(cues.bytes, el.start, el.end))
          if (part.id === 0xf7 && number(cues.bytes, part) === video) ours = true;
      }
    }
    if (time !== null && ours) times.push((time * scale) / 1e9);
  }
  return times;
}

// --- mp4 ---

function* boxes(buffer, from, to) {
  for (let at = from; at + 8 <= to; ) {
    let size = buffer.readUInt32BE(at);
    const type = buffer.toString("latin1", at + 4, at + 8);
    let start = at + 8;
    if (size === 1) {
      if (at + 16 > to) return;
      size = Number(buffer.readBigUInt64BE(at + 8));
      start = at + 16;
    }
    if (size === 0) size = to - at;
    if (size < start - at || at + size > to) return;
    yield { type, start, end: at + size };
    at += size;
  }
}

const inside = (buffer, box, ...path) => {
  let here = box;
  for (const type of path) {
    let next = null;
    for (const child of boxes(buffer, here.start, here.end)) {
      if (child.type === type) {
        next = child;
        break;
      }
    }
    if (!next) return null;
    here = next;
  }
  return here;
};

async function findMoov(read, size) {
  for (let at = 0, steps = 0; at + 8 <= size && steps < 64; steps += 1) {
    const head = await read(at, 16);
    if (head.length < 8) return null;
    let length = head.readUInt32BE(0);
    if (length === 1 && head.length >= 16) length = Number(head.readBigUInt64BE(8));
    if (length === 0) length = size - at;
    if (length < 8) return null;
    if (head.toString("latin1", 4, 8) === "moov") {
      if (length > MAX_INDEX) return null;
      const bytes = await read(at, length);
      return bytes.length < length ? null : { bytes, end: at + length };
    }
    at += length;
  }
  return null;
}

/** Where the pieces of a fragmented file start, when the index behind the header says all do at a keyframe. */
async function pieceTimes(read, at) {
  const head = await read(at, 16);
  if (head.length < 8 || head.toString("latin1", 4, 8) !== "sidx") return null;
  const length = head.readUInt32BE(0);
  if (length < 32 || length > MAX_INDEX) return null;
  const b = await read(at, length);
  if (b.length < length) return null;
  const long = b[8] === 1;
  const scale = b.readUInt32BE(16);
  let time = long ? Number(b.readBigUInt64BE(20)) : b.readUInt32BE(20);
  const list = long ? 36 : 28;
  const count = b.readUInt16BE(list + 2);
  const times = [];
  for (let i = 0, entry = list + 4; i < count; i += 1, entry += 12) {
    // It points to another index, or to a piece that does not start with a keyframe.
    if (b[entry] & 0x80 || !(b[entry + 8] & 0x80)) return null;
    times.push(time / scale);
    time += b.readUInt32BE(entry + 4);
  }
  return times;
}

async function mp4Times(read, size) {
  const found = await findMoov(read, size);
  if (!found) return null;
  const b = found.bytes;
  const moov = { start: 8, end: b.length };
  // Fragmented files keep their samples elsewhere, and may have a list of the pieces.
  if (inside(b, moov, "mvex")) return pieceTimes(read, found.end);
  const mvhd = inside(b, moov, "mvhd");
  if (!mvhd) return null;
  const movieScale = b.readUInt32BE(mvhd.start + (b[mvhd.start] === 1 ? 20 : 12));

  for (const trak of boxes(b, moov.start, moov.end)) {
    if (trak.type !== "trak") continue;
    const hdlr = inside(b, trak, "mdia", "hdlr");
    if (!hdlr || b.toString("latin1", hdlr.start + 8, hdlr.start + 12) !== "vide") continue;
    const mdhd = inside(b, trak, "mdia", "mdhd");
    const stbl = inside(b, trak, "mdia", "minf", "stbl");
    const stts = stbl && inside(b, stbl, "stts");
    const stss = stbl && inside(b, stbl, "stss");
    if (!mdhd || !stts || !stss) return null;
    const scale = b.readUInt32BE(mdhd.start + (b[mdhd.start] === 1 ? 20 : 12));

    // An edit list moves the whole track: empty time in front, and frames that are skipped.
    let shift = 0;
    const elst = inside(b, trak, "edts", "elst");
    if (elst) {
      const long = b[elst.start] === 1;
      const count = b.readUInt32BE(elst.start + 4);
      for (let i = 0, at = elst.start + 8; i < count; i += 1, at += long ? 20 : 12) {
        const length = long ? Number(b.readBigUInt64BE(at)) : b.readUInt32BE(at);
        const media = long ? Number(b.readBigInt64BE(at + 8)) : b.readInt32BE(at + 4);
        if (media === -1) shift += length / movieScale;
        else {
          shift -= media / scale;
          break;
        }
      }
    }

    const ctts = inside(b, stbl, "ctts");
    const signed = ctts && b[ctts.start] === 1;
    const offsets = ctts ? b.readUInt32BE(ctts.start + 4) : 0;
    const runs = b.readUInt32BE(stts.start + 4);
    const keys = b.readUInt32BE(stss.start + 4);
    const times = [];
    let run = 0;
    let runFirst = 1; // sample numbers start at 1
    let runTime = 0;
    let offset = 0;
    let offsetFirst = 1;
    for (let i = 0; i < keys; i += 1) {
      const sample = b.readUInt32BE(stss.start + 8 + i * 4);
      while (run < runs) {
        const count = b.readUInt32BE(stts.start + 8 + run * 8);
        if (sample < runFirst + count) break;
        runTime += count * b.readUInt32BE(stts.start + 12 + run * 8);
        runFirst += count;
        run += 1;
      }
      if (run >= runs) break;
      let time = runTime + (sample - runFirst) * b.readUInt32BE(stts.start + 12 + run * 8);
      while (offset < offsets) {
        const count = b.readUInt32BE(ctts.start + 8 + offset * 8);
        if (sample < offsetFirst + count) {
          const at = ctts.start + 12 + offset * 8;
          time += signed ? b.readInt32BE(at) : b.readUInt32BE(at);
          break;
        }
        offsetFirst += count;
        offset += 1;
      }
      times.push(time / scale + shift);
    }
    return times;
  }
  return null;
}

/** Picks cuts that are at least `gap` seconds apart. The first cut is always 0. */
export function cutsFrom(times, duration, gap) {
  const cuts = [0];
  for (const time of times) {
    if (time >= cuts.at(-1) + gap && time < duration - 1) cuts.push(Math.round(time * 1e6) / 1e6);
  }
  return cuts;
}

export function evenCuts(duration, gap) {
  const cuts = [];
  for (let i = 0; i === 0 || i * gap < duration - 0.5; i += 1) cuts.push(i * gap);
  return cuts;
}
