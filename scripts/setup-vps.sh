#!/usr/bin/env bash
# One-time production setup on the VPS.
# Run as root after first SSH login:
#   git clone https://github.com/bogalemulu9-bit/engelstech_website /opt/engelstech
#   cd /opt/engelstech
#   bash scripts/setup-vps.sh

set -euo pipefail

DOMAIN="engelstech.org"
EMAIL="temesgenfikadubaysa@gmail.com"
APP_DIR="/opt/engelstech"
COMPOSE="docker compose --env-file .env.prod -f docker-compose.prod.yml"

cd "$APP_DIR"

# ── 1. Verify Docker ──────────────────────────────────────────────────────────
echo "==> Checking Docker..."
docker --version
docker compose version

# ── 2. Create .env.prod ───────────────────────────────────────────────────────
if [ ! -f .env.prod ]; then
  cp .env.prod.example .env.prod
  echo ""
  echo "⚠️  .env.prod created from template."
  echo "    Edit it now and fill in every CHANGE_THIS value:"
  echo ""
  echo "      nano .env.prod"
  echo ""
  echo "    Then re-run this script."
  exit 0
fi

echo "==> .env.prod found — continuing."

# ── 3. Create nginx active config (HTTP-only until cert is obtained) ──────────
echo "==> Setting up nginx HTTP config..."
mkdir -p nginx certbot/www certbot/conf
cp nginx/nginx.conf nginx/active.conf

# ── 4. Start all services ─────────────────────────────────────────────────────
echo "==> Starting services..."
$COMPOSE up -d

echo "==> Waiting for services to be ready..."
sleep 10

# Verify health
curl -sf http://localhost:4000/api/health | grep '"ok":true' && \
  echo "✅ Server is healthy." || \
  { echo "❌ Server health check failed — check logs:"; $COMPOSE logs server; exit 1; }

# ── 5. Obtain Let's Encrypt certificate ───────────────────────────────────────
echo "==> Requesting SSL certificate for $DOMAIN..."
$COMPOSE run --rm certbot certonly \
  --webroot -w /var/www/certbot \
  -d "$DOMAIN" -d "www.$DOMAIN" \
  --email "$EMAIL" \
  --agree-tos \
  --no-eff-email \
  --non-interactive

# ── 6. Switch nginx to HTTPS config ──────────────────────────────────────────
echo "==> Enabling HTTPS..."
cp nginx/nginx-ssl.conf nginx/active.conf
$COMPOSE exec nginx nginx -s reload

# ── 7. Seed the database (creates the first admin user) ───────────────────────
echo ""
echo "==> Do you want to seed the database now? (creates the admin user from .env.prod)"
read -r -p "    Seed database? [y/N] " seed
if [[ "$seed" =~ ^[Yy]$ ]]; then
  $COMPOSE exec server sh -c "node dist/db/seed.js" || \
    echo "⚠️  Seed script not found in dist — run manually if needed."
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "   Website:     https://$DOMAIN"
echo "   API health:  https://$DOMAIN/api/health"
echo ""
echo "Next steps:"
echo "  1. Add GitHub secrets (see README / docs):"
echo "       VPS_HOST = $DOMAIN  (or the IP: 179.198.221.157)"
echo "       VPS_SSH_KEY = <contents of your deploy private key>"
echo "  2. Push to main — GitHub Actions will auto-deploy on every push."
