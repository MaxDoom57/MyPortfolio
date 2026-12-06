# Deploying sandaruwanrathnayaka.com to the InterServer VPS

The site is fully static: `npm run build` produces `dist/`, which Nginx serves.

## 1. DNS (at your domain registrar)

| Type | Name | Value          |
| ---- | ---- | -------------- |
| A    | @    | `<VPS IPv4>`   |
| A    | www  | `<VPS IPv4>`   |

Optional but recommended: put the domain on Cloudflare (free) for a global CDN; set SSL mode to **Full (strict)**.

## 2. Server setup (once, Ubuntu/Debian)

```bash
sudo apt update && sudo apt install -y nginx certbot python3-certbot-nginx
sudo mkdir -p /var/www/sandaruwanrathnayaka.com
sudo chown -R $USER:$USER /var/www/sandaruwanrathnayaka.com
```

Create `/etc/nginx/sites-available/sandaruwanrathnayaka.com`:

```nginx
server {
    listen 80;
    server_name sandaruwanrathnayaka.com www.sandaruwanrathnayaka.com;
    root /var/www/sandaruwanrathnayaka.com;
    index index.html;

    # www â†’ apex
    if ($host = www.sandaruwanrathnayaka.com) { return 301 https://sandaruwanrathnayaka.com$request_uri; }

    # Pages are built as /work.html, /about.html â†’ serve them at /work, /about
    location / {
        try_files $uri $uri.html $uri/ =404;
    }
    # Drop .html and trailing slashes from URLs so each page has one canonical address
    if ($request_uri ~ ^/(.+)\.html$) { return 301 /$1; }
    rewrite ^/(.+)/$ /$1 permanent;

    error_page 404 /404.html;

    # Contact form -> server/contact-mailer (section 2b)
    location = /api/contact {
        limit_except POST OPTIONS { deny all; }
        client_max_body_size 16k;
        proxy_pass http://127.0.0.1:8787;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /_astro/ {
        add_header Cache-Control "public, max-age=31536000, immutable";
    }
    location ~* \.(png|jpg|jpeg|webp|svg|pdf|woff2?)$ {
        add_header Cache-Control "public, max-age=604800";
    }

    gzip on;
    gzip_types text/plain text/css application/javascript application/json image/svg+xml application/xml;

    add_header X-Content-Type-Options nosniff;
    add_header Referrer-Policy strict-origin-when-cross-origin;
    add_header X-Frame-Options DENY;
}
```

```bash
sudo ln -s /etc/nginx/sites-available/sandaruwanrathnayaka.com /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d sandaruwanrathnayaka.com -d www.sandaruwanrathnayaka.com
```

## 2b. Contact form mailer (once)

The contact form posts to `/api/contact`. A small Node service (`server/contact-mailer`) emails each
message to your inbox through Gmail SMTP, with the subject tagged `[sandaruwanrathnayaka.com]` and
Reply-To set to the sender, so you can answer with one click. Nothing is stored.

1. **Gmail App Password:** Google Account → Security → turn on 2-Step Verification → *App passwords* →
   create one named "Portfolio". You get a 16-character password. (Your normal Gmail password will not work.)
2. **Install Node 22** on the VPS (if missing):
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt install -y nodejs
   ```
3. **Copy the service** from this folder on Windows:
   ```powershell
   scp -r server/contact-mailer/index.mjs server/contact-mailer/package.json server/contact-mailer/package-lock.json server/contact-mailer/.env.example user@<VPS IP>:/opt/contact-mailer/
   ```
4. **Configure and install** on the VPS:
   ```bash
   cd /opt/contact-mailer
   cp .env.example .env && nano .env      # paste the App Password into SMTP_PASS
   chmod 600 .env
   npm ci --omit=dev
   ```
5. **Run it as a service.** Create `/etc/systemd/system/contact-mailer.service`:
   ```ini
   [Unit]
   Description=Portfolio contact form mailer
   After=network.target

   [Service]
   WorkingDirectory=/opt/contact-mailer
   ExecStart=/usr/bin/node --env-file=.env index.mjs
   Restart=on-failure
   User=www-data
   NoNewPrivileges=true

   [Install]
   WantedBy=multi-user.target
   ```
   ```bash
   sudo chown -R www-data:www-data /opt/contact-mailer
   sudo systemctl daemon-reload && sudo systemctl enable --now contact-mailer
   sudo systemctl status contact-mailer        # should say "listening on http://127.0.0.1:8787/api/contact"
   ```
6. Reload Nginx (the `/api/contact` block in section 2), then send yourself a test from `/contact`.
   Logs: `journalctl -u contact-mailer -f`.

Built-in protection: honeypot field, minimum fill time, 5 messages per IP per hour, 16 KB size limit,
origin check and header-injection-safe fields. If the service is down, the form offers the visitor a
ready-made email link instead.

**Local testing:** `cd server/contact-mailer && npm start` (with no `.env` it runs in dry-run mode and
prints each email instead of sending), then `npm run dev` in the project root; the dev server forwards
`/api` to it.

## 3. Deploy (every update)

From this folder on Windows:

```powershell
npm run build
scp -r dist/* user@<VPS IP>:/var/www/sandaruwanrathnayaka.com/
```

(Later: a GitHub Action can build and `rsync` on every push to `main`.)

## 4. After the first deploy: get indexed

1. **Google Search Console**: add `sandaruwanrathnayaka.com` (Domain property), submit `https://sandaruwanrathnayaka.com/sitemap-index.xml`.
2. **Bing Webmaster Tools**: import from Search Console. Bing powers ChatGPT search and Copilot.
3. Test structured data: https://search.google.com/test/rich-results
4. Test the share card: paste the URL into a LinkedIn post draft (Post Inspector) to check `og.png`.
5. Put `https://sandaruwanrathnayaka.com` in: LinkedIn (Contact info + Featured), GitHub profile URL + profile README, CV header.

## Where to edit content

| What                           | File                         |
| ------------------------------ | ---------------------------- |
| Name, email, links, stack      | `src/data/site.ts`           |
| Projects & case studies        | `src/data/projects.ts`       |
| AI summary for LLM crawlers    | `public/llms.txt`            |
| CV                             | `public/sandaruwan-rathnayaka-cv.pdf` |
| Portrait                       | `src/assets/portrait.jpg` (then `npm run build` regenerates og.png) |
| Travel photos (Field notes)    | `src/data/gallery.ts`        |
| Certificates & badges          | `src/data/certifications.ts` (badge images in `src/assets/certs/`) |
| Degree / education             | `src/data/education.ts`      |
| Work history & company logos   | `src/data/experience.ts` (logos in `src/assets/logos/`) |
| Contact form mailer settings   | `/opt/contact-mailer/.env` on the VPS |
