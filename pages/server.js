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
