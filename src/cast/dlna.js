// DLNA televisions: UPnP AVTransport and RenderingControl, as small XML messages over http.
import { setTimeout as wait } from "node:timers/promises";
import { callHome, CastError, cleanName, escapeXml, tag, unescapeXml } from "./home.js";

const STATES = { PLAYING: "PLAYING", PAUSED_PLAYBACK: "PAUSED", PAUSED_RECORDING: "PAUSED", TRANSITIONING: "BUFFERING" };
/** Where Samsung televisions keep their description when the search only finds another one. */
const SAMSUNG = [...Array.from({ length: 10 }, (_, n) => [7676, `/smp_${n * 2 + 2}_`]), [9197, "/dmr"], [9999, "/dmr"], [9080, "/dmr"], [7677, "/dmr"]];
const FLAGS = "DLNA.ORG_CI=0;DLNA.ORG_FLAGS=01700000000000000000000000000000";
export const dlnaFeatures = (seekable) => `DLNA.ORG_OP=${seekable ? "01" : "00"};${FLAGS}`;

export const clock = (seconds) => {
  const s = Math.max(0, Math.floor(seconds));
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, "0")).join(":");
};
const seconds = (text) => (/^\d+:\d+:\d+(\.\d+)?$/.test(text) ? text.split(":").reduce((sum, part) => sum * 60 + Number(part), 0) : 0);

/** Where to send messages for one service. It has to be on the device itself. */
function controlOf(xml, service, host, port) {
  for (const [block] of xml.matchAll(/<service>[\s\S]*?<\/service>/gi)) {
    if (!block.includes(`:${service}:`)) continue;
    const address = /<controlURL>([^<]*)</i.exec(block)?.[1];
    if (!address) continue;
    const url = new URL(unescapeXml(address).trim(), `http://${host}:${port}/`);
    if (url.protocol !== "http:" || url.hostname !== host) return null;
    return { port: Number(url.port || 80), path: `${url.pathname}${url.search}` };
  }
  return null;
}

async function describe({ host, port, path, loopback }) {
  const answer = await callHome({ host, port, path, timeout: 2000, loopback }).catch(() => null);
  if (answer?.status !== 200) return null;
  try {
    const control = controlOf(answer.body, "AVTransport", host, port);
    if (!control) return null;
    const model = cleanName(tag(answer.body, "modelName"));
    const maker = cleanName(tag(answer.body, "manufacturer"));
    return {
      kind: "dlna",
      host,
      port,
      name: cleanName(tag(answer.body, "friendlyName"), "TV"),
      model: model || null,
      maker,
      control,
      volume: controlOf(answer.body, "RenderingControl", host, port),
      uuid: /uuid:([\w-]+)/i.exec(answer.body)?.[1] ?? "",
    };
  } catch {
    return null;
  }
}

/** The renderer at one address: first where its answers pointed, then the usual places. */
export async function describeDlna({ host, locations = [], loopback, guess = true }) {
  const first = async (places) => (await Promise.all(places.map(([port, path]) => describe({ host, port, path, loopback })))).find(Boolean) ?? null;
  return (await first(locations)) ?? (guess ? await first(SAMSUNG) : null);
}

function didl({ url, title, type, live, seekable, captions }) {
  const mime = type === "video/mp2t" ? "video/mpeg" : type;
  const kind = mime.startsWith("audio/") ? "audioItem.musicTrack" : live ? "videoItem.videoBroadcast" : "videoItem";
  const text = captions
    ? `<sec:CaptionInfoEx sec:type="srt">${escapeXml(captions)}</sec:CaptionInfoEx><res protocolInfo="http-get:*:text/srt:*">${escapeXml(captions)}</res>`
    : "";
  return (
    '<DIDL-Lite xmlns="urn:schemas-upnp-org:metadata-1-0/DIDL-Lite/" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:upnp="urn:schemas-upnp-org:metadata-1-0/upnp/" xmlns:sec="http://www.sec.co.kr/">' +
    `<item id="0" parentID="-1" restricted="1"><dc:title>${escapeXml(title)}</dc:title><upnp:class>object.item.${kind}</upnp:class>` +
    `<res protocolInfo="http-get:*:${escapeXml(mime)}:${dlnaFeatures(seekable)}">${escapeXml(url)}</res>${text}</item></DIDL-Lite>`
  );
}

const WHY = {
  704: " It is busy with another app.",
  705: " It is busy with another app.",
  714: " It does not play this kind of file.",
  716: " It could not open the video from this server.",
};

export function createDlna({ host, control, volume, maker = "" }, { loopback = false } = {}) {
  const careful = /sony|panasonic/i.test(maker);

  async function soap(where, service, action, fields = "") {
    const type = `urn:schemas-upnp-org:service:${service}:1`;
    const { status, body } = await callHome({
      host,
      ...where,
      method: "POST",
      loopback,
      headers: { "content-type": 'text/xml; charset="utf-8"', soapaction: `"${type}#${action}"` },
      body:
        '<?xml version="1.0" encoding="utf-8"?><s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/" s:encodingStyle="http://schemas.xmlsoap.org/soap/encoding/">' +
        `<s:Body><u:${action} xmlns:u="${type}"><InstanceID>0</InstanceID>${fields}</u:${action}></s:Body></s:Envelope>`,
    });
    if (status >= 200 && status < 300) return body;
    const code = tag(body, "errorCode");
    throw Object.assign(new CastError(`The TV refused that.${WHY[code] ?? ""}`), { upnp: code });
  }
  const move = (action, fields) => soap(control, "AVTransport", action, fields);
  const sound = (action, fields = "") => soap(volume, "RenderingControl", action, `<Channel>Master</Channel>${fields}`);
  const jump = (at) => move("Seek", `<Unit>REL_TIME</Unit><Target>${clock(at)}</Target>`);

  const status = async () => {
    const [place, transport] = await Promise.all([move("GetPositionInfo").catch(() => ""), move("GetTransportInfo")]);
    return { state: STATES[tag(transport, "CurrentTransportState")] ?? "IDLE", position: seconds(tag(place, "RelTime")) };
  };

  return {
    async load(video) {
      await move("Stop").catch(() => {});
      if (careful) await wait(200);
      await move(
        "SetAVTransportURI",
        `<CurrentURI>${escapeXml(video.url)}</CurrentURI><CurrentURIMetaData>${escapeXml(didl(video))}</CurrentURIMetaData>`,
      );
      if (careful) await wait(400);
      await move("Play", "<Speed>1</Speed>").catch(async (error) => {
        // Some televisions start by themselves and then refuse to be told to.
        const { state } = error.upnp === "701" ? await status() : { state: "" };
        if (state !== "PLAYING" && state !== "BUFFERING") throw error;
      });
      if (!video.seekable || video.at <= 1) return;
      // Televisions only jump once they have started.
      for (const pause of [1200, 800, 1500]) {
        await wait(pause);
        if (await jump(video.at).then(() => true, () => false)) return;
      }
    },
    play: () => move("Play", "<Speed>1</Speed>"),
    pause: () => move("Pause"),
    seek: jump,
    status,
    async volume(level, muted) {
      if (!volume) return { supported: false, level: 0, muted: false };
      if (level != null) await sound("SetVolume", `<DesiredVolume>${Math.round(level)}</DesiredVolume>`);
      if (muted != null) await sound("SetMute", `<DesiredMute>${muted ? 1 : 0}</DesiredMute>`);
      const [now, quiet] = await Promise.all([sound("GetVolume"), sound("GetMute").catch(() => "")]);
      return { supported: true, level: Number.parseInt(tag(now, "CurrentVolume"), 10) || 0, muted: /^(1|true)$/i.test(tag(quiet, "CurrentMute")) };
    },
    stop: () => move("Stop"),
    release() {},
  };
}
