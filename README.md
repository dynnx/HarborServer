<div align="center">

<img src="pages/icon.png" width="110" alt="Harbor icon">

# Harbor Server

**Harbor in any browser, running on your own computer.**

Set it up once on a computer that stays on. Then every laptop, tablet and TV browser in the house gets the whole Harbor app, with your profiles, library, add-ons and keys already there.

[**Quick start**](#quick-start) · [**What you get**](#what-you-get) · [**Install**](#install) · [**Keep it private**](#keep-it-private) · [**Settings**](#settings)

[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![Node 22.12+](https://img.shields.io/badge/node-22.12%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![Docker](https://img.shields.io/badge/docker-ready-2496ED?logo=docker&logoColor=white)](#with-docker)
[![Windows, Mac, Linux](https://img.shields.io/badge/runs%20on-Windows%20%C2%B7%20Mac%20%C2%B7%20Linux-555)](#install)

<img src="docs/images/anime.jpg" width="90%" alt="The Anime page of Harbor in a browser">

<img src="docs/images/movies.jpg" width="44%" alt="Movies"> <img src="docs/images/home.jpg" width="44%" alt="Home">

</div>

> [!NOTE]
> This is an unofficial server version of [Harbor](https://github.com/HarborCommunity/Harbor). Please report problems with it [here](https://github.com/dynnx/HarborServer/issues), not there.

## Quick start

With [Docker](https://www.docker.com/products/docker-desktop/) installed:

```bash
git clone https://github.com/dynnx/HarborServer
cd HarborServer
docker compose up -d
docker compose logs harbor
```

The last command prints a **setup code**. Open <http://localhost:8787>, type the code and choose a password. That's it.

No Docker? See [Without Docker](#without-docker). It takes two installs and a double click.

## What you get

- **The whole Harbor app in a browser.** Movies, shows, anime, manga, books, sports and live TV, from the add-ons and sources you choose. Nothing to install on the other devices.
- **One home for your setup.** Profiles, library, watch history, add-ons and keys (TorBox, Real-Debrid, TMDB and so on) live on the server. Sign in from a new browser and everything is already there.
- **Videos that just play.** When a browser can't play a video's format, the server changes it on the fly with ffmpeg. Seeking still works. A graphics card can do the heavy lifting.
- **Watch Together.** Start a room and send friends the code. It also works with Harbor Plus on a Mac.
- **Your own libraries.** Komga, Kavita, OPDS feeds and Audiobookshelf work like they do in the app.
- **Plugins.** Nuvio, Seanime, Sora and Luna, Mangayomi, Aidoku, LNReader and Grayjay, each in its own closed box.
- **Safe by default.** A password on every page, keys encrypted on disk, a read-only Docker container with no extra rights, and a guard that keeps add-ons away from the other devices in your home.
- **Updates itself.** It tells you when a new version is out, and a small script installs it, keeps the old one, and goes back if something breaks. Pick Public or Beta.
- **Small.** Plain JavaScript and one package. It runs happily on an old laptop or a NAS.

### The Harbor apps

| Device | App | Get it |
| --- | --- | --- |
| Any browser, from your own computer | **Harbor Server** (you are here) | [Install](#install) |
| Mac | [Harbor Plus for Mac](https://github.com/dynnx/HarborMac) | [Install](https://github.com/dynnx/HarborMac#install) |
| iPhone, iPad | [Harbor for iPhone and iPad](https://github.com/dynnx/Harbor-iOS) | [Install](https://github.com/dynnx/Harbor-iOS#install) |
| Apple TV | [Harbor for Apple TV](https://github.com/dynnx/HarborTV) | [Install](https://github.com/dynnx/HarborTV#install) |
| Google TV, Android TV | [Harbor for Google TV](https://github.com/dynnx/HarborGoogleTV) | [Install](https://github.com/dynnx/HarborGoogleTV#install) |
| Windows, Linux | [Harbor](https://github.com/HarborCommunity/Harbor), the original | [Releases](https://github.com/HarborCommunity/Harbor/releases) |

## How it works

```mermaid
flowchart LR
    subgraph home["Your home"]
        B1["Laptop browser"]
        B2["TV browser"]
        B3["Tablet browser"]
        S["Harbor Server<br/>sign-in · saved data · ffmpeg"]
    end
    I["Add-ons, debrid,<br/>TMDB, AniList…"]
    B1 & B2 & B3 -- "password, then the app" --> S
    S -- "only public addresses" --> I
```

The server gives each browser the Harbor app and keeps everything you set up. The app's calls to add-ons and services go through the server, which only opens public internet addresses, never another device in your home, unless you [allow it](#use-your-own-library-servers).

## Install

| | You need | Best if |
| --- | --- | --- |
| [**With Docker**](#with-docker) | Docker | You want updates with one command and a locked-down container |
| [**Without Docker**](#without-docker) | Node.js and ffmpeg | You want to use the graphics card, or Docker is too much |

### With Docker

Works the same on Windows, Mac and Linux.

1. Install [Docker Desktop](https://www.docker.com/products/docker-desktop/) and start it.
2. Get Harbor Server: press **Code > Download ZIP** on this page and unpack it, or run `git clone https://github.com/dynnx/HarborServer`.
3. Open a terminal in that folder and run:

   ```bash
   docker compose up -d
   docker compose logs harbor
   ```

4. The second command shows a **setup code**. Open <http://localhost:8787>, type the code and choose a password.

Docker starts Harbor again by itself after a restart.

### Without Docker

<details open>
<summary><b>Windows</b></summary>

1. Open a terminal and run:

   ```powershell
   winget install OpenJS.NodeJS.LTS
   winget install Gyan.FFmpeg
   ```

2. Get Harbor Server: **Code > Download ZIP** on this page, or `git clone https://github.com/dynnx/HarborServer`.
3. Open `start.cmd` in the folder. If Windows asks about the network, allow **private networks**.
4. The window shows a **setup code**. Open <http://localhost:8787>, type the code and choose a password.

Harbor runs while that window is open. To start it when you sign in to Windows, press <kbd>Win</kbd> + <kbd>R</kbd>, type `shell:startup`, and put a shortcut to `start.cmd` in the folder that opens.

</details>

<details>
<summary><b>Mac and Linux</b></summary>

Install [Node.js](https://nodejs.org) 24 and ffmpeg (`brew install ffmpeg` or `sudo apt install ffmpeg`), then:

```bash
git clone https://github.com/dynnx/HarborServer
cd HarborServer
./start.sh
```

The window shows a **setup code**. Open <http://localhost:8787>, type the code and choose a password.

</details>

## Open it on your other devices

Use the server's address instead of `localhost` (and your port, if you changed it), for example `http://192.168.1.20:8787`.

- **Without Docker,** the window shows the address when Harbor starts.
- **With Docker,** run `ipconfig` on Windows or `hostname -I` on Linux to find it.

Harbor is made for big screens. It works on a phone too, best held sideways.

## Keep it private

> [!CAUTION]
> **Do not open this port to the internet.** Over plain `http`, anyone on the way can read your password, and your debrid keys sit behind it.

- **Away from home:** use [Tailscale](https://tailscale.com). Install it on the server and on your other devices, and only they can reach Harbor. Run `tailscale serve 8787` on the server for a safe `https` address too.
- **Your own domain:** put a web server with HTTPS in front (Caddy, for example). Set `HARBOR_HOSTS` to your domain and `HARBOR_TRUST_PROXY` to `1`.

You can change the password, or sign out every browser, at `/server` on your Harbor address. Settings in Harbor has a link to it.

<p align="center">
  <img src="docs/images/sign-in.png" width="42%" alt="The sign-in page">&nbsp;&nbsp;<img src="docs/images/server-page.png" width="30%" alt="The /server page: status, updates, password and sign out">
</p>

## Update

Harbor Server looks for a new version on GitHub when it starts and every 6 hours. Open `/server` on your Harbor address (Settings in Harbor has a link) to see it, press **Check now**, and pick a channel:

- **Public** (the default): only normal releases
- **Beta**: test versions too, whichever is newest. Most new things come to Beta first

### Install an update

Docker can't replace itself from inside, so a small script does it on the server, from the Harbor Server folder:

- **Windows:** `powershell -ExecutionPolicy Bypass -File scripts\self-update.ps1`
- **Linux or Mac:** `scripts/self-update.sh`

It downloads the new version, keeps the old folder next to it (`HarborServer.previous`) and the old Docker image as `harbor-server:previous`, copies the new files in, and runs `docker compose up -d --build`. Your data, `.env` and `docker-compose.override.yml` stay.

> [!TIP]
> If the new version does not start, the script goes back to the old one by itself. To go back by hand, add `-Rollback` (Windows) or `--rollback`. `-DryRun` / `--dry-run` shows what it would do and changes nothing.

Without Docker it does the same and runs `npm ci`; then stop Harbor and start it again.

**Installed with `git clone`?** The script leaves a git folder alone. Run `git pull`, then `docker compose up -d --build` (Docker) or `npm ci --omit=dev` and a restart (without Docker).

### Update by itself

Run the script every hour with `-Auto` / `--auto`. It only installs when **Install updates by itself** is on at `/server` (it is by default), or when you pressed **Install** there. What it did is in `update.log`.

- **Windows** (Task Scheduler, as the user that runs Docker Desktop):

  ```powershell
  schtasks /Create /TN "Harbor Server update" /SC HOURLY /TR "powershell -NoProfile -ExecutionPolicy Bypass -File C:\path\to\HarborServer\scripts\self-update.ps1 -Auto"
  ```

- **Linux or Mac** (`crontab -e`):

  ```
  17 * * * * cd /path/to/HarborServer && scripts/self-update.sh --auto
  ```

Updates replace `docker-compose.yml`. If you changed it, put your changes in `.env` (`HARBOR_HOST_PORT` for another port) or in `docker-compose.override.yml` instead. The old file is kept as `docker-compose.yml.before-update` when it changed.

## Back up

Everything is in one folder: `data` without Docker, or the `harbor-data` volume with Docker. Stop Harbor and copy all of it. To copy it out of Docker:

```bash
docker compose stop
docker compose cp harbor:/data ./harbor-backup
docker compose start
```

> [!IMPORTANT]
> Your keys are encrypted, but `secret.key` in the same folder opens them. Keep the backup somewhere private, and keep that file: without it the rest can't be read.

## Forgot the password

Nothing is lost. These steps only remove the password, and the next start shows a new setup code.

**Docker:**

```bash
docker compose stop
docker compose run --rm harbor node src/main.js reset-password
docker compose up -d
docker compose logs harbor
```

**Without Docker:** stop Harbor, run `npm run reset-password` in the folder, and start it again.

## Use your own library servers

Komga, Kavita, OPDS feeds and Audiobookshelf work here like they do in the app. If one runs in your home, Harbor won't open it until you say so: add its address and port to `HARBOR_ALLOW_HOSTS`, with commas between several, and start Harbor again. Harbor shows you the exact text to add when you connect the server.

For example, with Komga and Audiobookshelf on the computer 192.168.1.20:

```bash
HARBOR_ALLOW_HOSTS=192.168.1.20:25600,192.168.1.20:13378
```

With Docker, put that line in a file called `.env` next to `docker-compose.yml` and run `docker compose up -d`. In Docker, `localhost` means the container itself, so use the computer's own address.

List only servers you trust: everything Harbor opens can reach the addresses in this list.

## Plugins

Plugins work here like they do in the app: Nuvio, Seanime, Sora and Luna, Mangayomi, Aidoku, LNReader and Grayjay. Add them in **Settings > Plugins**. Harbor comes with none, and asks before it adds one from a new address.

Plugin code runs in a closed box in your browser. Its calls go through your server, which only opens public addresses for it, never one in your home.

These can't work:

- CloudStream plugins, which are made for the app
- Torrents a plugin finds, unless you use a debrid service
- Sites that first check whether you are a person, and sites you have to sign in to

## What's different from the app

A browser can't do everything the app can. These are left out:

- Torrents without a debrid service, and saving videos for offline use
- Music and Games
- The app's own voices for reading eBooks aloud. Your device's voices read them instead
- Casting, phone remotes and linking with Harbor on a TV
- Upscaling and other picture effects of the app's own player
- Themes that run their own code (other themes work)

Some things stay in the browser you made them in: themes you made yourself, your own fonts and pictures, and plugins.

Changing videos while you watch takes work from the processor, most of all for 4K. If a video stutters, pick a 1080p one, or let the graphics card help with [`HARBOR_ENCODER`](#settings).

## Settings

All of these are optional. Docker reads them from a file called `.env` next to `docker-compose.yml`. Without Docker, set them as environment variables.

| Name | What it does |
| --- | --- |
| `HARBOR_PASSWORD` | Sets the password, so there is no setup code |
| `HARBOR_ALLOW_HOSTS` | Addresses in your home that Harbor may call, for add-ons and libraries you run yourself: `192.168.1.5:7000, nas.local`. All others in your home are blocked |
| `HARBOR_HOSTS` | Your own domain, if you open Harbor with one |
| `HARBOR_TRUST_PROXY` | `1` when a web server with HTTPS is in front. Leave it out otherwise |
| `HARBOR_MAX_STREAMS` | How many videos may be changed at the same time |
| `HARBOR_PORT` | The port, if not 8787. Not for Docker: use `HARBOR_HOST_PORT` |
| `HARBOR_HOST_PORT` | With Docker, the port on your server, if not 8787 |
| `HARBOR_UPDATE_CHECK` | `0` stops the checks for new versions |
| `HARBOR_UPDATE_TOKEN` | A read-only GitHub token, only for update checks on a private copy of this repository |
| `HARBOR_DATA` | Where the data folder is. Not for Docker |
| `HARBOR_ENCODER` | `h264_nvenc` (NVIDIA), `h264_qsv` (Intel), `h264_amf` (AMD) or `h264_videotoolbox` (Mac). Not for Docker |
| `HARBOR_FFMPEG`, `HARBOR_FFPROBE` | Where these programs are, if Harbor can't find them |

## Questions

<details>
<summary><b>Does it host or come with any movies or shows?</b></summary>

No. Harbor hosts no media and comes with no content add-ons. You add the sources you want. Use it with media you have the right to watch.

</details>

<details>
<summary><b>What computer do I need?</b></summary>

Anything that stays on: an old laptop, a mini PC, a NAS that runs Docker. Most videos play as they are. Only videos a browser can't play get changed by the server, and those use more processor, most of all 4K.

</details>

<details>
<summary><b>Can my whole family use it?</b></summary>

Yes. Everyone signs in with the same server password, then picks their own Harbor profile, each with its own library and history.

</details>

<details>
<summary><b>Is my data sent anywhere?</b></summary>

It stays on your server. The only outside calls are the ones Harbor makes for you, to the add-ons and services you set up.

</details>

<details>
<summary><b>Where's the official Harbor?</b></summary>

At [HarborCommunity/Harbor](https://github.com/HarborCommunity/Harbor). Harbor Server serves a build of that app, with the changes it needs to run in a browser.

</details>

## For developers

The server is plain JavaScript (Node 22.12 or newer) with one package, `ws`.

| Folder | What's in it |
| --- | --- |
| `src` | The server: sign-in, saved data, address guard, add-on relay, socket proxy, update checks and the ffmpeg video pieces |
| `pages` | The sign-in and `/server` pages |
| `web` | The built Harbor app that browsers get |
| `scripts` | `self-update.sh` / `.ps1` install updates, `release.sh` makes a release, `update-web.mjs` builds `web` again, `notices.mjs` collects the licences |
| `test` | Tests for all of the above |

```bash
npm ci
npm test                                       # the video tests need ffmpeg
npm start                                      # http://localhost:8787
npm run update-web -- <folder of the Harbor app>
scripts/release.sh beta --dry-run              # what a beta release would do
```

The **Check** workflow in GitHub Actions builds the Docker image and starts Harbor on Linux and Windows the way this README says. Start it from **Actions > Check > Run workflow**.

## Credits and licence

[MIT](LICENSE). Harbor is made by [HarborCommunity](https://github.com/HarborCommunity/Harbor) and its contributors; this is an unofficial server version of their work. The licences of everything inside are in [THIRD-PARTY-NOTICES.txt](THIRD-PARTY-NOTICES.txt).

Harbor hosts no media and comes with no content add-ons. It is not affiliated with Stremio.
