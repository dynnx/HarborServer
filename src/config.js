import { availableParallelism } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const list = (text) =>
  String(text ?? "")
    .split(/[\s,]+/)
    .filter(Boolean);

const whole = (text, fallback, min, max) => {
  const n = Number.parseInt(text ?? "", 10);
  return Number.isInteger(n) && n >= min && n <= max ? n : fallback;
};

const ENCODERS = ["libx264", "h264_nvenc", "h264_qsv", "h264_amf", "h264_videotoolbox"];

export function readConfig(env = process.env) {
  const encoder = env.HARBOR_ENCODER || "libx264";
  if (!ENCODERS.includes(encoder))
    throw new Error(`HARBOR_ENCODER must be one of: ${ENCODERS.join(", ")}`);
  const inContainer = Boolean(env.HARBOR_IN_CONTAINER);
  const host = env.HARBOR_HOST || "0.0.0.0";
  // Docker keeps these calls inside unless it shares the network of the computer.
  const announced = env.HARBOR_ANNOUNCE ? env.HARBOR_ANNOUNCE === "1" : !inContainer;
  return {
    host,
    port: whole(env.HARBOR_PORT, 8787, 0, 65535),
    data: resolve(env.HARBOR_DATA || join(ROOT, "data")),
    web: resolve(env.HARBOR_WEB || join(ROOT, "web")),
    password: env.HARBOR_PASSWORD || "",
    /** Home addresses the server may call, like 192.168.1.5:7000 or nas.local. */
    allowHosts: list(env.HARBOR_ALLOW_HOSTS),
    /** Extra names this server is opened under, like harbor.example.com. */
    hosts: list(env.HARBOR_HOSTS).map((h) => h.toLowerCase()),
    trustProxy: env.HARBOR_TRUST_PROXY === "1",
    /** Looking for TVs on the home network. Screens can still be added by their address. */
    castDiscovery: env.HARBOR_CAST_DISCOVERY !== "0",
    /** Only for the tests: receivers on this computer itself. */
    castLoopback: env.HARBOR_TEST_CAST_LOOPBACK === "1",
    ffmpeg: env.HARBOR_FFMPEG || "ffmpeg",
    ffprobe: env.HARBOR_FFPROBE || "ffprobe",
    encoder,
    /** Read-only GitHub token, only needed while dynnx/pier-server is private. Never logged. */
    updateToken: (env.HARBOR_UPDATE_TOKEN || "").trim(),
    /** What an iPhone calls this server in its list of screens. */
    name: env.HARBOR_NAME || "",
    inContainer,
    /** Lets iPhones at home find this server by themselves. Pointless when only this computer can open it. */
    announce: announced && !/^(127\.|::1$|localhost$)/.test(host),
    maxStreams: whole(env.HARBOR_MAX_STREAMS, Math.max(2, Math.ceil(availableParallelism() / 4)), 1, 64),
  };
}
