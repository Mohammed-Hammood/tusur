# Deploying the course project (Beget VPS)

| Address | What |
|---|---|
| https://tusur.worldoftechnology.net | the site (Next.js) |
| https://tusur-api.worldoftechnology.net | the API, uploaded images, notifications websocket (Django) |

Every push to `main` runs the tests (`.github/workflows/ci.yml`). When they pass, GitHub Actions
builds the two images, pushes them to `ghcr.io`, copies `compose.yaml` and `nginx.conf.template` to the server and
restarts the containers. nginx obtains and renews the HTTPS certificates by itself (Let's Encrypt, `ngx_http_acme_module`).

## One-time setup

1. **Server.** A Beget VPS: Ubuntu 24.04, a public IPv4, 2 GB RAM recommended (1 GB works thanks to the swap
   file). Run [cloud-init.sh](cloud-init.sh) once on it as root: it installs Docker and Compose if missing, adds
   2 GB of swap, opens only ports 22, 80 and 443, and creates `/opt/wt`.
2. **DNS.** Add two `A` records pointing to the server's IP:
   `tusur.worldoftechnology.net` and `tusur-api.worldoftechnology.net`. In Cloudflare set both to
   **DNS only** (grey cloud): nginx on the server gets the HTTPS certificates itself.
3. **SSH key for GitHub.** On your computer: `ssh-keygen -t ed25519 -f wt-deploy -N ""`.
   Append `wt-deploy.pub` to `~/.ssh/authorized_keys` of the deploy user on the server
   (that user must be able to run `docker`: root, or a member of the `docker` group).
4. **Secrets** (GitHub → repository → Settings → Secrets and variables → Actions):
   - `TUSUR_SSH_HOST`: the server's IP
   - `TUSUR_SSH_USER`: the deploy user (e.g. `root`)
   - `TUSUR_SSH_KEY`: the content of the private key `wt-deploy`
5. **Settings on the server:**
   ```sh
   mkdir -p /opt/wt && cd /opt/wt
   # paste deploy/env.example here as .env and fill in SECRET_KEY and POSTGRES_PASSWORD
   nano .env
   ```
6. Push to `main` (or re-run the workflow). The migrations run when the API container starts.

## On the server

```sh
cd /opt/wt
docker compose ps                     # state of the containers
docker compose logs -f api            # logs of Django (also: frontend, nginx, db, redis)
docker compose exec api python manage.py createsuperuser
```

The images on `ghcr.io` are private when the repository is: GitHub Actions logs in for each deploy. To pull
by hand, log in first with a personal access token that has `read:packages`:
`echo <token> | docker login ghcr.io -u <github-user> --password-stdin`.

Data lives in Docker volumes (`postgres_data`, `media`, `redis_data`, `nginx_acme`); a deploy never removes it.
