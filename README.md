# Harbor Server

Harbor in your browser, from your own server.

Put it on a computer that stays on. Then open its address on any computer, tablet or TV browser in the house, type your password, and watch. Your profiles, library, add-ons and keys (TorBox, Real-Debrid, TMDB and so on) are saved on the server, so every browser you sign in with has them.

## Install on Windows

### With Docker

1. Install [Docker Desktop](https://www.docker.com/products/docker-desktop/) and start it.
2. Get Harbor Server: press **Code > Download ZIP** on this page and unpack it, or run `git clone https://github.com/dynnx/HarborServer`.
3. Open a terminal in that folder and run:

   ```
   docker compose up -d
   docker compose logs harbor
   ```

4. The second command shows a **setup code**. Open http://localhost:8787, type the code, and choose a password.

### Without Docker

1. Open a terminal and run these two commands:

   ```
   winget install OpenJS.NodeJS.LTS
   winget install Gyan.FFmpeg
   ```

2. Get Harbor Server as in step 2 above.
3. Open `start.cmd` in the folder. If Windows asks about the network, allow **private networks**.
4. The window shows a **setup code**. Open http://localhost:8787, type the code, and choose a password.

Harbor runs while that window is open. To start it when you sign in to Windows, press `Win + R`, type `shell:startup`, and put a shortcut to `start.cmd` in the folder that opens.

## Install on Linux or Mac

With Docker, the steps are the same as above.

Without Docker, install [Node.js](https://nodejs.org) 24 and ffmpeg (`sudo apt install ffmpeg` or `brew install ffmpeg`), then run:

```
git clone https://github.com/dynnx/HarborServer
cd HarborServer
./start.sh
```

## Open it on your other devices

Use the address of the server instead of `localhost`, for example `http://192.168.1.20:8787`. Without Docker, the window shows it when Harbor starts. With Docker, run `ipconfig` on Windows or `hostname -I` on Linux to find it.

## Keep it private

> **Do not open this port to the internet.** Over plain `http`, anyone on the way can read your password, and your debrid keys sit behind it.

To watch away from home, use [Tailscale](https://tailscale.com). Install it on the server and on your other devices, and only they can reach Harbor. `tailscale serve 8787` on the server also gives you a safe `https` address.

If you use your own domain, put a web server with HTTPS in front (Caddy, for example), and set `HARBOR_HOSTS` to your domain and `HARBOR_TRUST_PROXY` to `1`.

## Update

- **Docker:** `git pull`, then `docker compose up -d --build`
- **Without Docker:** stop Harbor, run `git pull` and `npm ci --omit=dev`, then start it again

If you downloaded the ZIP, download the new one and unpack it over the old folder. Your data stays.

## Back up

Everything is in one folder: `data` without Docker, or the `harbor-data` volume with Docker. Stop Harbor and copy all of it. To copy it out of Docker:

```
docker compose stop
docker compose cp harbor:/data ./harbor-backup
docker compose start
```

Your keys are encrypted, but `secret.key` in the same folder opens them. Keep the backup somewhere private, and keep that file: without it the rest can't be read.

## Forgot the password

Nothing is lost. These commands only remove the password, and the next start shows a new setup code.

- **Docker:**

  ```
  docker compose stop
  docker compose run --rm harbor node src/main.js reset-password
  docker compose up -d
  docker compose logs harbor
  ```

- **Without Docker:** stop Harbor, run `npm run reset-password` in the folder, and start it again

You can change the password, or sign out every browser, at `/server` on your Harbor address. Settings in Harbor has a link to it.

## What is different from the app

A browser can't do everything the app can. These are left out:

- Torrents without a debrid service, and saving videos for offline use
- Music and eBooks parts that need the app
- Casting, phone remotes and linking with Harbor on a TV
- Upscaling and other picture effects of the app's own player
- Themes that run their own code. Other themes work

Some things stay in the browser you made them in: themes you made yourself, your own fonts and pictures, and manga extensions.

Harbor is made for big screens. It works on a phone, best held sideways.

The server changes videos your browser can't play while you watch. That takes work from the processor, most of all for 4K. If a video stutters, pick a 1080p one, or let the graphics card help with `HARBOR_ENCODER`.

## Settings

Docker reads these from a file called `.env` next to `docker-compose.yml`. Without Docker, set them as environment variables. All of them are optional.

| Name | What it does |
| --- | --- |
| `HARBOR_PASSWORD` | Sets the password, so there is no setup code |
| `HARBOR_ALLOW_HOSTS` | Addresses in your home that Harbor may call, for add-ons you run yourself: `192.168.1.5:7000, nas.local`. All others in your home are blocked |
| `HARBOR_HOSTS` | Your own domain, if you open Harbor with one |
| `HARBOR_TRUST_PROXY` | `1` when a web server with HTTPS is in front. Leave it out otherwise |
| `HARBOR_MAX_STREAMS` | How many videos may be changed at the same time |
| `HARBOR_PORT` | The port, if not 8787. With Docker, change the first number in `ports` instead |
| `HARBOR_DATA` | Where the data folder is. Not for Docker |
| `HARBOR_ENCODER` | `h264_nvenc` (NVIDIA), `h264_qsv` (Intel), `h264_amf` (AMD) or `h264_videotoolbox` (Mac). Not for Docker |
| `HARBOR_FFMPEG`, `HARBOR_FFPROBE` | Where these programs are, if Harbor can't find them |

## For developers

The server is plain JavaScript with one package (`ws`). `npm test` runs the tests; the video ones need ffmpeg. `web` holds the built Harbor app, and `npm run update-web -- <folder of the Harbor app>` builds it again.

## Licence

MIT. Harbor is made by [the Harbor community](https://github.com/HarborCommunity/Harbor); this is an unofficial server version of it. The licences of everything inside are in [THIRD-PARTY-NOTICES.txt](THIRD-PARTY-NOTICES.txt).
