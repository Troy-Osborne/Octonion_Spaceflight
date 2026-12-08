#!/bin/sh
set -eu
cd "$(dirname "$0")"
domain=${1:-}
if ! printf '%s\n' "$domain" | LC_ALL=C grep -Eq '^([A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$'; then
    echo 'Usage: sh dedicated/start.sh flight.yourdomain.com' >&2
    exit 2
fi
docker compose version >/dev/null
umask 077
if [ ! -f .env ]; then
    secret=$(openssl rand -hex 32)
    (set -C; printf 'FLIGHT_DOMAIN=%s\nOCTO_HOST_KEY=%s\n' "$domain" "$secret" > .env)
fi
if ! grep -Fxq "FLIGHT_DOMAIN=$domain" .env; then
    echo 'This installation has a different domain. Check dedicated/.env first.' >&2
    exit 1
fi
docker compose up -d --build
printf 'Private captain link (keep this for yourself): https://%s/#%s\n' "$domain" "$(sed -n 's/^OCTO_HOST_KEY=//p' .env)"
echo 'Open the captain link and choose Copy scenic link for a passenger or Copy crew link for full controls.'
