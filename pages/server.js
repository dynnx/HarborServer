const $ = (id) => document.getElementById(id);
const say = (text, good = false) => {
  $("say").textContent = text;
  $("say").classList.toggle("good", good);
};

async function call(method, path, body) {
  const answer = await fetch(path, {
    method,
    headers: { "x-harbor": "1", ...(body ? { "content-type": "application/json" } : {}) },
    body: body && JSON.stringify(body),
  });
  if (answer.status === 401) location.replace("/login");
  const value = await answer.json().catch(() => ({}));
  if (!answer.ok) throw new Error(value.error || "The server did not answer.");
  return value;
}
const guard = (work) => async (event) => {
  event?.preventDefault();
  say("");
  await work().catch((error) => say(error instanceof TypeError ? "The server can't be reached." : error.message));
};

guard(async () => {
  const status = await call("GET", "/api/status");
  $("version").textContent = status.version;
  $("ffmpeg").textContent = status.ffmpeg ? "Ready" : "Missing. Only simple mp4 videos will play.";
  $("converting").textContent = status.converting;
  $("saved").textContent = status.saved;
  $("change").hidden = status.fixedPassword;
  $("fixed").hidden = !status.fixedPassword;
})();

$("change").addEventListener(
  "submit",
  guard(async () => {
    await call("POST", "/api/password", { old: $("old").value, password: $("new").value });
    $("change").reset();
    say("The password is changed.", true);
  }),
);
for (const [id, path] of [["out", "/api/logout"], ["out-all", "/api/logout-all"]])
  $(id).addEventListener("click", guard(async () => {
    await call("POST", path, {});
    location.replace("/login");
  }));

// Updates: the server checks GitHub; the update script on the server installs.
function showUpdates(u) {
  const line = !u.latest
    ? u.error
      ? `You have ${u.current}.`
      : u.checkedAt
        ? `You have ${u.current}. There is no release on this channel yet.`
        : `You have ${u.current}. Not checked yet.`
    : u.available
      ? `You have ${u.current}. ${u.latest.version}${u.latest.beta ? " (beta)" : ""} is out.`
      : `You have ${u.current}, the newest on this channel.`;
  $("upd-line").textContent = u.requested ? `${line} ${u.requested.version} will be installed the next time the update script runs.` : line;
  $("upd-error").hidden = !u.error;
  $("upd-error").textContent = u.error ?? "";
  for (const name of ["public", "beta"]) $(`ch-${name}`).setAttribute("aria-pressed", String(u.channel === name));
  $("upd-auto").checked = u.auto;
  $("upd-apply").hidden = !u.available || Boolean(u.requested);
  $("upd-apply").textContent = u.latest ? `Install ${u.latest.version}` : "Install";
  $("upd-cancel").hidden = !u.requested;
  $("upd-notes").hidden = !u.available;
  $("upd-notes-text").textContent = u.latest?.notes || "No notes for this release.";
  $("upd-link").href = u.latest?.url ?? "#";
  $("upd-check").disabled = u.checking;
  $("upd-when").textContent = u.checkedAt ? `Last checked ${new Date(u.checkedAt).toLocaleString()}.` : "";
}
const updates = (path, body) => guard(async () => showUpdates(await call(body ? "POST" : "GET", path, body)));

updates("/api/updates")();
$("upd-check").addEventListener("click", async (event) => {
  $("upd-check").disabled = true;
  await updates("/api/updates/check", {})(event);
  $("upd-check").disabled = false;
});
$("ch-public").addEventListener("click", updates("/api/updates/channel", { channel: "public" }));
$("ch-beta").addEventListener("click", updates("/api/updates/channel", { channel: "beta" }));
$("upd-auto").addEventListener("change", (event) => updates("/api/updates/auto", { on: $("upd-auto").checked })(event));
$("upd-apply").addEventListener("click", updates("/api/updates/apply", {}));
$("upd-cancel").addEventListener("click", updates("/api/updates/cancel", {}));
