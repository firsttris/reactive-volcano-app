---
description: >-
  Run the Reactive Volcano App yourself with Docker, Podman or any static web server, with HTTPS for Web Bluetooth.
---

# Self-hosting

One container, no database, no settings: run it, put HTTPS in front, open it in the browser.

## Requirements

- **HTTPS or `http://localhost`.** Browsers enable Web Bluetooth only there. `http://192.168.1.10:8080` from
  your phone loads the page, but the connect button says Web Bluetooth is unavailable.
- **Bluetooth on the device with the browser**, not on the server, which never talks to the vaporizer. It can
  be a NAS or a Raspberry Pi.

## Docker

```bash
docker run -d \
  --name vaporizer-app \
  -p 8080:8080 \
  --restart unless-stopped \
  tristanteu/reactive-volcano-app:latest
```

Open `http://localhost:8080` on the same machine; for other devices set up
[HTTPS](#https-with-a-reverse-proxy).

## Docker Compose

```yaml
services:
  vaporizer-app:
    image: tristanteu/reactive-volcano-app:latest
    container_name: vaporizer-app
    ports:
      - "8080:8080"
    restart: unless-stopped
```

```bash
docker compose up -d
```

The repository's [`docker-compose.yml`](https://github.com/firsttris/reactive-volcano-app/blob/main/docker-compose.yml)
also has `build: .`, so `docker compose up -d --build` builds from your checkout.

## Podman Quadlet

The repository has a ready unit with `AutoUpdate=registry`,
[`volcano-app.container`](https://github.com/firsttris/reactive-volcano-app/blob/main/volcano-app.container):

```bash
# rootless, for your user
mkdir -p ~/.config/containers/systemd
curl -o ~/.config/containers/systemd/volcano-app.container \
  https://raw.githubusercontent.com/firsttris/reactive-volcano-app/main/volcano-app.container
systemctl --user daemon-reload
systemctl --user start volcano-app
```

- System-wide (rootful): put the file into `/etc/containers/systemd/` and drop `--user`.
- New images automatically: enable `podman-auto-update.timer`.

## HTTPS with a reverse proxy

Any reverse proxy that terminates TLS works; the container listens on port 8080.

<details open>
<summary><b>Caddy</b></summary>

```caddyfile
vaporizer.example.com {
    reverse_proxy localhost:8080
}
```

Caddy gets a certificate itself. For a name that exists only in your LAN, use `tls internal` and trust
Caddy's root certificate on your devices.

</details>

<details>
<summary><b>nginx</b></summary>

```nginx
server {
    listen 443 ssl;
    http2 on;
    server_name vaporizer.example.com;

    ssl_certificate     /etc/letsencrypt/live/vaporizer.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/vaporizer.example.com/privkey.pem;

    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

</details>

<details>
<summary><b>Traefik (labels)</b></summary>

```yaml
services:
  vaporizer-app:
    image: tristanteu/reactive-volcano-app:latest
    restart: unless-stopped
    labels:
      - traefik.enable=true
      - traefik.http.routers.vaporizer.rule=Host(`vaporizer.example.com`)
      - traefik.http.routers.vaporizer.entrypoints=websecure
      - traefik.http.routers.vaporizer.tls.certresolver=letsencrypt
      - traefik.http.services.vaporizer.loadbalancer.server.port=80
```

</details>

## Serving under a sub-path

The image is built for the domain root (`/`). For a path such as `https://example.com/vaporizer/`, build
with that base; deep links and offline start keep working:

```bash
bun install --frozen-lockfile
bun --bun vite build --base=/vaporizer/   # → dist/
```

`bun run build` does this for the GitHub Pages path `/reactive-volcano-app/`.

## Any static web server

Build once and copy `dist/` anywhere:

```bash
bun install --frozen-lockfile && bun run build:root   # → dist/
```

The server must do two things
([`nginx.conf`](https://github.com/firsttris/reactive-volcano-app/blob/main/nginx.conf) is a working example):

1. **SPA fallback**: answer unknown paths (`/device/volcano/settings`) with `index.html`, or reloading a
   deep link gives a 404. On GitHub Pages the workflow copies `index.html` to `404.html`.
2. **Caching**: files under `/assets/` can be cached forever; `index.html`, `sw.js` and the manifest must
   not be cached, or updates arrive late.

## Updates

| Setup | How to update |
|---|---|
| Docker | `docker pull tristanteu/reactive-volcano-app:latest && docker rm -f vaporizer-app` and run again |
| Compose | `docker compose pull && docker compose up -d` |
| Podman Quadlet | automatic with `podman-auto-update.timer`, or `podman auto-update` |
| Static | rebuild and replace `dist/` |

Open apps pick up a new version by themselves ([Updates](getting-started.md#updates)).

> [!WARNING]
> **Upgrading from an image that listened on port 80:** the container no longer runs as root and listens on
> **8080**. Change `8080:80` to `8080:8080` (`-p`, `ports:` or `PublishPort=`). With Quadlet auto-updates,
> update the unit *before* the new image arrives, or the app stops answering until you do.

## Image details

| | |
|---|---|
| Image | [`tristanteu/reactive-volcano-app`](https://hub.docker.com/r/tristanteu/reactive-volcano-app) |
| Tags | `latest`, `x.y.z`, `x.y` for releases; `edge` for manual builds from `main` |
| Platforms | `linux/amd64`, `linux/arm64` |
| Base | `nginxinc/nginx-unprivileged:1.30.6-alpine` (nginx without root, the stable branch), built in an `oven/bun:1.5.0-slim` stage ([`Dockerfile`](https://github.com/firsttris/reactive-volcano-app/blob/main/Dockerfile)) |
| Port | `8080` inside the container |
| User | `nginx` (uid 101), not root |
| Volumes, environment | none needed |
| Outbound traffic | none |

How images are built and published: [Releases & deployment](releases.md).
