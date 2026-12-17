const $ = (id) => document.getElementById(id);
const say = (text) => ($("say").textContent = text);

async function post(path, body) {
  const answer = await fetch(path, {
    method: "POST",
    headers: { "content-type": "application/json", "x-harbor": "1" },
    body: JSON.stringify(body),
  });
  const value = await answer.json().catch(() => ({}));
  if (!answer.ok) throw new Error(value.error || "The server did not answer.");
}

async function show() {
  // The cookie is not sent when a link on another site opens Harbor, so ask once more from here.
  const { state } = await fetch("/api/session").then((r) => r.json());
  if (state === "in") return location.replace("/");
  const form = $(state === "setup" ? "setup" : "login");
  form.hidden = false;
  form.querySelector("input").focus();
}

function onSubmit(id, work) {
  $(id).addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = $(id).querySelector("button");
    button.disabled = true;
    say("");
    try {
      await work();
      location.replace("/");
    } catch (error) {
      say(error instanceof TypeError ? "The server can't be reached." : error.message);
      button.disabled = false;
    }
  });
}

onSubmit("login", () => post("/api/login", { password: $("password").value }));
onSubmit("setup", () => {
  if ($("new").value !== $("again").value) throw new Error("The two passwords are not the same.");
  return post("/api/setup", { code: $("code").value, password: $("new").value });
});
show().catch(() => say("The server can't be reached. Reload this page to try again."));
