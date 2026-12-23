# Deploying to a Hostinger VPS

This guide puts the website and API on one Hostinger **VPS** (KVM 1 or KVM 2, Ubuntu 24.04) at **https://engelstech.org**.

> Shared web hosting will not work: it has no PostgreSQL and cannot keep a Node.js API running. Use a VPS.

**Shape on the server**

```
Internet → Nginx (HTTPS, port 443) → Node.js API on port 4000 (PM2)
                                         ├── /api/*  → Express API
                                         └── /*      → built website (client/dist)
                                     PostgreSQL (local only, not open to the internet)
```

---

## 1. Point the domain to the VPS

In your domain's DNS settings add:

| Type | Name | Value |
|---|---|---|
| A | `@` | your VPS IP address |
| A | `www` | your VPS IP address |

DNS can take up to a few hours.

## 2. Prepare the server (once)

Connect with SSH (Hostinger hPanel → VPS → SSH access), then:

```bash
# Update and install basics
sudo apt update && sudo apt upgrade -y
sudo apt install -y nginx postgresql git ufw certbot python3-certbot-nginx

# Node.js 22 LTS and PM2
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2

# Firewall: only SSH and web traffic
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable

# A normal user to run the app (not root)
sudo adduser --disabled-password --gecos "" engelstech
```

## 3. Create the database

```bash
sudo -u postgres psql
```
```sql
CREATE USER engelstech WITH PASSWORD 'USE-A-LONG-RANDOM-PASSWORD';
CREATE DATABASE engelstech OWNER engelstech;
\q
```

## 4. Get the code and configure it

```bash
sudo -iu engelstech
git clone https://github.com/<your-account>/engelstech-website.git app
cd app
npm ci
cp server/.env.example server/.env
nano server/.env
```

In `server/.env` set at least:

```
NODE_ENV=production
PORT=4000
CLIENT_URL=https://engelstech.org
DATABASE_URL="postgresql://engelstech:USE-A-LONG-RANDOM-PASSWORD@localhost:5432/engelstech?schema=public"
JWT_SECRET=<48+ random characters: node -e "console.log(require('crypto').randomBytes(48).toString('hex'))">
ADMIN_EMAIL=admin@engelstech.org
ADMIN_PASSWORD=<a strong first password>
```
Add the AI, SMS and payment keys when you have them.

Protect the file: `chmod 600 server/.env`

Build, create the tables and add the starting content:

```bash
npm run build
npm run db:migrate:prod -w server
npm run db:seed          # first time only
```

## 5. Start the app with PM2

```bash
pm2 start ecosystem.config.cjs
pm2 save
exit                                   # back to your admin user
sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u engelstech --hp /home/engelstech
```

Check: `curl http://localhost:4000/api/health` → `{"ok":true,...}`

## 6. Nginx and SSL

```bash
sudo cp /home/engelstech/app/docs/nginx-engelstech.conf /etc/nginx/sites-available/engelstech
sudo ln -s /etc/nginx/sites-available/engelstech /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx

# Free SSL certificate (renews automatically)
sudo certbot --nginx -d engelstech.org -d www.engelstech.org --redirect
```

Open **https://engelstech.org** and **https://engelstech.org/admin**.

## 7. Daily database backup

```bash
sudo -iu engelstech
mkdir -p ~/backups
crontab -e
```
Add this line (backup every night at 02:30, keep 14 days):
```
30 2 * * * pg_dump -Fc engelstech > ~/backups/engelstech-$(date +\%F).dump && find ~/backups -name '*.dump' -mtime +14 -delete
```
**Also copy the backups off the VPS** (e.g. download weekly, or sync to cloud storage). A backup on the same server is lost if the server is lost.

Restore test (do this once so you know it works):
```bash
createdb engelstech_restore_test && pg_restore -d engelstech_restore_test ~/backups/<file>.dump
```

## 8. Updating the site

```bash
sudo -iu engelstech
cd app
git pull
npm ci
npm run build
npm run db:migrate:prod -w server
pm2 reload engelstech
```

## 9. Chapa webhook

In your Chapa dashboard, set the webhook URL to:
`https://engelstech.org/api/payments/chapa/webhook`
and put the same secret in `CHAPA_WEBHOOK_SECRET`.

## Troubleshooting

| Problem | Check |
|---|---|
| 502 Bad Gateway | `pm2 status`, `pm2 logs engelstech` |
| API will not start | `.env` errors are printed at start: `pm2 logs engelstech --lines 50` |
| Cannot sign in | CLIENT_URL must be exactly `https://engelstech.org` (the session cookie is HTTPS-only) |
| Database errors | `sudo systemctl status postgresql`, check DATABASE_URL |
