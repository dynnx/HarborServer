// Roku's External Control Protocol. Video plays in the free "Media Assistant" channel: Roku's own
// media player no longer takes video from other apps. There is no command to jump, so a jump starts
// the video again at the new place.
import { callHome, CastError, cleanName, tag, unescapeXml } from "./home.js";

const CHANNEL = "782875";
const STATES = { play: "PLAYING", pause: "PAUSED", buffer: "BUFFERING", open: "BUFFERING", startup: "BUFFERING" };

export async function describeRoku({ host, port = 8060, loopback }) {
  const answer = await callHome({ host, port, path: "/query/device-info", timeout: 3000, loopback }).catch(() => null);
  if (answer?.status !== 200 || !/<device-info/i.test(answer.body)) return null;
  const model = cleanName(tag(answer.body, "model-name"));
  const name = tag(answer.body, "friendly-device-name") || tag(answer.body, "user-device-name") || model;
  return { kind: "roku", host, port, name: cleanName(name, "Roku"), model: model || null, serial: cleanName(tag(answer.body, "serial-number")) };
}

export function createRoku({ host, port }, { loopback = false } = {}) {
  const call = (path, method = "GET") => callHome({ host, port, path, method, loopback });
  const press = async (key) => {
    const { status } = await call(`/keypress/${key}`, "POST");
    if (status >= 300) throw new CastError(status === 401 || status === 403 ? "ROKU_ECP_BLOCKED" : "The Roku refused that.");
  };
  let loaded = null;

  async function channel() {
    const { status, body } = await call("/query/apps");
    if (status === 401 || status === 403) throw new CastError("ROKU_ECP_BLOCKED");
    if (status !== 200) throw new CastError("ROKU_ECP_NOT_FOUND");
    for (const [, head, name] of body.matchAll(/<app\s([^>]*)>([^<]*)<\/app>/gi)) {
      const id = /\bid="(\w+)"/.exec(head)?.[1];
      if (id && (id === CHANNEL || unescapeXml(name).toLowerCase().includes("media assistant"))) return id;
    }
    if ((await call(`/query/icon/${CHANNEL}`).catch(() => null))?.status === 200) return CHANNEL;
    throw new CastError("ROKU_MEDIA_ASSISTANT_MISSING");
  }

  async function launch(at) {
    const { url, type, title, live } = loaded;
    const format = /mpegurl/i.test(type) ? "hls" : type === "video/webm" ? "mkv" : type === "audio/mpeg" ? "mp3" : "mp4";
    const say = encodeURIComponent;
    const start = !live && at > 1 ? `&startMS=${Math.round(at * 1000)}` : "";
    const { status } = await call(
      `/launch/${loaded.channel}?u=${say(url)}&t=v&k=(null)&videoName=${say(title)}&videoFormat=${format}&streamformat=${format}${start}`,
      "POST",
    );
    if (status === 401 || status === 403) throw new CastError("ROKU_ECP_BLOCKED");
    if (status >= 300) throw new CastError("The Roku refused to start this video.");
  }

  const status = async () => {
    const { body } = await callHome({ host, port, path: "/query/media-player", timeout: 3000, loopback });
    const head = /<player\b[^>]*>/i.exec(body)?.[0] ?? "";
    const state = /\bstate="(\w+)"/i.exec(head)?.[1]?.toLowerCase() ?? "";
    return { state: STATES[state] ?? "IDLE", position: (Number.parseInt(tag(body, "position"), 10) || 0) / 1000 };
  };
  // The Play key of a Roku is one key for both.
  const become = async (wanted) => {
    const { state } = await status();
    if ((state === "PAUSED") !== (wanted === "PAUSED")) await press("Play");
  };

  return {
    async load(video) {
      loaded = { ...video, channel: await channel() };
      await launch(video.at);
    },
    play: () => become("PLAYING"),
    pause: () => become("PAUSED"),
    seek: (at) => launch(at),
    status,
    volume: async () => ({ supported: false, level: 0, muted: false }),
    stop: () => press("Home"),
    release() {},
  };
}
