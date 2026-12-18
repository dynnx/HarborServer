import { networkInterfaces } from "node:os";
import { createApp } from "./app.js";
import { resetPassword } from "./auth.js";
import { readConfig } from "./config.js";
import { killAll } from "./ffmpeg.js";

const config = readConfig();

if (process.argv[2] === "reset-password") {
  await resetPassword(config.data);
  console.log("The password is gone and everybody is signed out. Your settings and keys are still here.");
  console.log("Start the server again: it prints a new setup code.");
  process.exit(0);
}

const app = await createApp(config);
const port = await app.listen();

console.log(`\nHarbor Server ${app.version} is running.\n`);
console.log(`  On this computer:  http://localhost:${port}`);
// In Docker these would be addresses nobody else can open.
if (!process.env.HARBOR_IN_CONTAINER)
  for (const list of Object.values(networkInterfaces()))
    for (const net of list ?? [])
      if (net.family === "IPv4" && !net.internal) console.log(`  On your network:   http://${net.address}:${port}`);
if (app.auth.needsSetup) {
  console.log(`\n  Setup code: ${app.auth.setupCode}`);
  console.log("  Open the address above and type this code to choose your password.");
}
if (!app.media.hasFfmpeg) console.log("\n  ffmpeg was not found. Only simple mp4 videos will play until it is installed.");
// Looks for a newer version on GitHub now and every 6 hours. HARBOR_UPDATE_CHECK=0 turns it off.
if (process.env.HARBOR_UPDATE_CHECK !== "0") app.updates.start();
console.log("");

let stopping = false;
for (const name of ["SIGINT", "SIGTERM", "SIGHUP"]) {
  process.on(name, async () => {
    if (stopping) return;
    stopping = true;
    setTimeout(() => process.exit(1), 8000).unref();
    await app.close().catch(() => {});
    process.exit(0);
  });
}
process.on("exit", killAll);
