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

## 2c. Content admin at /admin (once)

You edit blogs, projects, experience, education, certificates, badges and photos at
`https://sandaruwanrathnayaka.com/admin`. Every save becomes a **pull request** on GitHub. You review
and merge it, and the site rebuilds and publishes automatically (section 3).

Security layers: only your GitHub account can sign in (allowlist), the GitHub client secret stays on
the VPS, the admin is `noindex` and kept out of the sitemap, the page has a strict Content Security
Policy, and every change needs your review before it goes live.

1. **Create a GitHub OAuth app.** GitHub > Settings > Developer settings > OAuth Apps > New OAuth App.
   - Homepage URL: `https://sandaruwanrathnayaka.com`
   - Authorization callback URL: `https://sandaruwanrathnayaka.com/api/cms-auth/callback`
   - Copy the Client ID and generate a Client secret. Keep the secret out of chat, email and the repo.
2. **Protect the repository.** Already applied to `main`: changes must go through a pull request, force pushes and
   branch deletion are blocked, administrators are included, and review threads must be resolved. The approval count
   is 0 because GitHub does not let you approve your own pull request on a single-owner repo; you still review each
   change by reading the diff before you click merge. Turn on two-factor authentication for your GitHub account.
   **Visibility decides the sign-in permission.** The repository is currently **private**. Either:
   - make it **public** (the source has no secrets, and the live site is public anyway), then keep the default
     `CMS_OAUTH_SCOPE=public_repo`, which is the least access; or
   - keep it private and set `CMS_OAUTH_SCOPE=repo` in `/opt/cms-auth/.env`. That token can read and write
     all of your private repositories, so it is a much larger permission.
3. **Install the login proxy** on the VPS (same Node 22 as section 2b):
   ```bash
   sudo useradd --system --no-create-home --shell /usr/sbin/nologin cmsauth
   sudo mkdir -p /opt/cms-auth
   ```
   From Windows, copy the folder:
   ```powershell
   scp -r server/cms-auth/index.mjs server/cms-auth/package.json server/cms-auth/.env.example server/cms-auth/cms-auth.service user@<VPS IP>:/opt/cms-auth/
   ```
   On the VPS:
   ```bash
   cd /opt/cms-auth && cp .env.example .env && nano .env     # paste CMS_CLIENT_ID and CMS_CLIENT_SECRET
   sudo chown -R cmsauth:cmsauth /opt/cms-auth && sudo chmod 600 /opt/cms-auth/.env
   sudo cp /opt/cms-auth/cms-auth.service /etc/systemd/system/ && sudo systemctl daemon-reload
   sudo systemctl enable --now cms-auth && sudo systemctl status cms-auth   # "listening on http://127.0.0.1:8788"
   ```
   Check the proxy's own tests on your PC first: `cd server/cms-auth && npm test` (21 checks, no secrets needed).
4. **Add the Nginx rules.** Copy `server/cms-auth/nginx/cms-auth.conf` to `/etc/nginx/conf.d/cms-auth.conf`.
   Paste the blocks from `server/cms-auth/nginx/admin-locations.conf` into the `server { }` block of
   `sandaruwanrathnayaka.com`, above `location /api/contact` or the general `location /`. Then:
   ```bash
   sudo nginx -t && sudo systemctl reload nginx
   ```
5. **Sign in.** Open `https://sandaruwanrathnayaka.com/admin`, choose "Login with GitHub", and approve.
   Only the account listed in `CMS_ALLOWED_USERS` gets in. Any other account is refused, and its token is revoked.

**How a change goes live:** you edit in `/admin` and press Publish, which opens a pull request. You
review the diff on GitHub and merge it. The GitHub Action in `.github/workflows/deploy.yml` builds the
site (a broken entry fails the build and nothing is published) and copies it to the VPS.

**Admin upkeep:** keep the VPS packages updated (`sudo apt update && sudo apt upgrade`), rotate the
client secret if it was ever shared, and review open pull requests on GitHub. To revoke access, remove
the OAuth app's authorization at GitHub > Settings > Applications.

**Action secrets** (GitHub > repo > Settings > Secrets and variables > Actions):
`VPS_HOST`, `VPS_USER`, `VPS_PATH` (the web root, e.g. `/var/www/sandaruwanrathnayaka.com`),
`VPS_SSH_KEY` (a deploy-only key, ideally for a restricted account), `VPS_KNOWN_HOSTS` (output of
`ssh-keyscan <VPS IP>`). Optionally add an environment named `production` with required reviewers.

## 3. Deploy (every update)

**Automatic (recommended):** merging a change to `main` (from the admin panel or a commit) runs
`.github/workflows/deploy.yml`: it builds, runs the login-proxy tests, and publishes to the VPS. Set up
the secrets listed in section 2c first.

**Manual fallback**, from this folder on Windows:

```powershell
npm run build
scp -r dist/* user@<VPS IP>:/var/www/sandaruwanrathnayaka.com/
```

## 4. After the first deploy: get indexed

1. **Google Search Console**: add `sandaruwanrathnayaka.com` (Domain property), submit `https://sandaruwanrathnayaka.com/sitemap-index.xml`.
2. **Bing Webmaster Tools**: import from Search Console. Bing powers ChatGPT search and Copilot.
3. Test structured data: https://search.google.com/test/rich-results
4. Test the share card: paste the URL into a LinkedIn post draft (Post Inspector) to check `og.png`.
5. Put `https://sandaruwanrathnayaka.com` in: LinkedIn (Contact info + Featured), GitHub profile URL + profile README, CV header.

## Where to edit content

Most content is edited in the admin panel at `/admin` (no code changes):

| What                              | Where to edit                                   |
| --------------------------------- | ----------------------------------------------- |
| Blog posts                        | `/admin` > Blog posts (`src/content/blog/`)      |
| Projects & case studies           | `/admin` > Projects (`src/content/projects/`)    |
| Work history & company logos      | `/admin` > Experience (`src/content/experience/`) |
| Degree / education                | `/admin` > Education (`src/content/education/`)  |
| Certificates, badges & courses    | `/admin` > Certificates and badges (`src/content/credentials/`) |
| Travel & hobby photos             | `/admin` > Gallery (`src/content/gallery/`)      |
| Name, email, links, stack         | `src/data/site.ts` (code)                        |
| AI summary for LLM crawlers       | `public/llms.txt`                                |
| CV                                | `public/sandaruwan-rathnayaka-cv.pdf`            |
| Portrait                          | `src/assets/portrait.jpg` (then `npm run build` regenerates og.png) |
| Contact form mailer settings      | `/opt/contact-mailer/.env` on the VPS            |
| Admin login settings              | `/opt/cms-auth/.env` on the VPS                  |
