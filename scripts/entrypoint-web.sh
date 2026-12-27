#!/bin/sh
set -e

mkdir -p /run/sshd
chmod 0755 /run/sshd

mkdir -p /home/www/.ssh
chown 999:999 /home/www/.ssh 2>/dev/null || true
chmod 755 /home/www/.ssh 2>/dev/null || true

/usr/sbin/sshd -D -e &

exec runuser -u www -- env HOME=/home/www node /app/server.js
