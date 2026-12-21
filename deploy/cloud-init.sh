#!/bin/bash
# Run once as root on the Beget VPS (Ubuntu 24.04): `sudo bash cloud-init.sh`. It is safe on a server that already
# has Docker (it only installs what is missing). Originally written for a cloud-init field, which runs it on the
# first boot: Docker with Compose, a swap file (the containers need more than 1 GB RAM at peaks), the firewall,
# and the folder the deploys write to. Progress: /var/log/cloud-init-output.log
set -eux

export DEBIAN_FRONTEND=noninteractive
# Docker with Compose, only if missing: Ubuntu's own packages would conflict with a docker-ce that is already there
if ! command -v docker >/dev/null; then
    apt-get update
    apt-get install -y docker.io docker-compose-v2
fi
docker compose version >/dev/null || { echo "Docker is installed without the Compose plugin: install docker-compose-plugin"; exit 1; }
systemctl enable --now docker
command -v ufw >/dev/null || { apt-get update; apt-get install -y ufw; }

# 2 GB of swap
if [ ! -f /swapfile ]; then
    fallocate -l 2G /swapfile
    chmod 600 /swapfile
    mkswap /swapfile
    swapon /swapfile
    echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

# Only SSH and the web are open (Postgres and Redis are never published by deploy/compose.yaml)
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 443/udp
ufw --force enable

mkdir -p /opt/wt
