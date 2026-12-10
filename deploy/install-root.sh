#!/usr/bin/env bash
# One-time root setup on the dryback server for Kraven.
# Run:  sudo bash ~/kraven/deploy/install-root.sh
#
# Replaces the old kraven vhost (kraven.drybacktechnology.com, which no longer
# resolves) with kraven-the-hunter.voldermort.co.zw, tests nginx and reloads
# it, putting the old file back if the test fails. Port 3600 is bound to
# 127.0.0.1 by docker-compose.yml, so the edge firewall needs nothing new.
#
# Safe to run again.
set -euo pipefail
[ "$(id -u)" = 0 ] || { echo "Run with sudo: sudo bash $0" >&2; exit 1; }

HERE="$(cd "$(dirname "$0")" && pwd)"
VHOST=/etc/nginx/sites-available/kraven
[ -s /etc/nginx/voldermort-origin/cert.pem ] \
  || { echo "Missing /etc/nginx/voldermort-origin; run the portfolio's install-root.sh first" >&2; exit 1; }

had_old=0
[ -f "$VHOST" ] && { cp -a "$VHOST" "$VHOST.bak"; had_old=1; }
install -m 644 "$HERE/nginx-kraven.conf" "$VHOST"
ln -sfn "$VHOST" /etc/nginx/sites-enabled/kraven

if ! nginx -t; then
  echo "nginx -t failed; restoring the previous configuration" >&2
  if [ "$had_old" = 1 ]; then mv "$VHOST.bak" "$VHOST"; else rm -f /etc/nginx/sites-enabled/kraven "$VHOST"; fi
  nginx -t && systemctl reload nginx
  exit 1
fi
rm -f "$VHOST.bak"
systemctl reload nginx
echo "✓ nginx reloaded with kraven-the-hunter.voldermort.co.zw"
