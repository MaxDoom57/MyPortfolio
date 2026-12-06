// GitHub login for the content admin (/admin, Decap CMS).
//
// Decap signs in through a popup. This service runs the GitHub OAuth web flow
// on the server, so the client secret never reaches the browser, and it hands
// a token back only to the owner's GitHub account (CMS_ALLOWED_USERS).
//
//   GET /api/cms-auth/auth      -> redirect to GitHub (sets a one-time state cookie)
//   GET /api/cms-auth/callback  -> exchange the code, check the account, hand the token to the admin window
//
// No npm dependencies: Node 22 built-ins only. Nginx proxies /api/cms-auth/ here.

import http from 'node:http';
import crypto from 'node:crypto';

const env = process.env;
const HOST = env.HOST || '127.0.0.1';
const PORT = Number(env.PORT || 8788);
const SITE_ORIGIN = (env.CMS_SITE_ORIGIN || '').replace(/\/$/, '');
const CLIENT_ID = env.CMS_CLIENT_ID || '';
const CLIENT_SECRET = env.CMS_CLIENT_SECRET || '';
const ALLOWED = new Set(
  (env.CMS_ALLOWED_USERS || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean),
);
// Overridable only for the local test (test/run-tests.mjs); production uses GitHub.
const GITHUB_WEB = (env.GITHUB_WEB_URL || 'https://github.com').replace(/\/$/, '');
const GITHUB_API = (env.GITHUB_API_URL || 'https://api.github.com').replace(/\/$/, '');
// public_repo (default) is the least permission that works for a PUBLIC repository.
// A PRIVATE repository needs 'repo', which also grants access to all your private repos.
const SCOPE = env.CMS_OAUTH_SCOPE || 'public_repo';
if (!['public_repo', 'repo'].includes(SCOPE)) fatal('CMS_OAUTH_SCOPE must be public_repo or repo');
const SECURE = SITE_ORIGIN.startsWith('https://');
const CALLBACK = `${SITE_ORIGIN}/api/cms-auth/callback`;
const STATE_COOKIE = 'cms_oauth_state';

function fatal(msg) {
  console.error(`cms-auth: ${msg}`);
  process.exit(1);
}
if (!SITE_ORIGIN.startsWith('http')) fatal('CMS_SITE_ORIGIN is required (e.g. https://sandaruwanrathnayaka.com)');
if (!CLIENT_ID || !CLIENT_SECRET) fatal('CMS_CLIENT_ID and CMS_CLIENT_SECRET are required');
if (ALLOWED.size === 0) fatal('CMS_ALLOWED_USERS must list at least one GitHub login');

// ---- rate limiting (per client IP, in memory) ----
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 20;
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  if (hits.size > 10000) hits.clear();
  const rec = hits.get(ip) ?? { n: 0, reset: now + WINDOW_MS };
  if (now > rec.reset) {
    rec.n = 0;
    rec.reset = now + WINDOW_MS;
  }
  rec.n += 1;
  hits.set(ip, rec);
  return rec.n > MAX_PER_WINDOW;
}

// Nginx sets X-Real-IP from the socket address, overwriting anything the client sent.
const clientIp = (req) => String(req.headers['x-real-ip'] || req.socket.remoteAddress || 'unknown');

function baseHeaders(extra = {}) {
  return {
    'Cache-Control': 'no-store',
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    ...extra,
  };
}

function plain(res, status, text) {
  res.writeHead(status, baseHeaders({ 'Content-Type': 'text/plain; charset=utf-8' }));
  res.end(text);
}

const stateCookie = (value, maxAge) =>
  `${STATE_COOKIE}=${value}; Path=/api/cms-auth; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${SECURE ? '; Secure' : ''}`;

function readCookie(req, name) {
  const raw = req.headers.cookie || '';
  for (const part of raw.split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return '';
}

const safeEqual = (a, b) => {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
};

// The popup page. It waits for Decap's handshake ("authorizing:github" echoed back
// from the admin window, origin-checked), then posts the result to the opener,
// targeted at the site origin only, never '*'.
function resultPage(res, kind, payload) {
  const nonce = crypto.randomBytes(16).toString('base64');
  const msg = `authorization:github:${kind}:${JSON.stringify(payload)}`;
  const data = JSON.stringify({ origin: SITE_ORIGIN, msg, title: kind === 'success' ? 'Signed in' : 'Sign-in failed', text: payload.message ?? 'Signed in. This window will close.' })
    .replace(/</g, '\\u003c');
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><title>Sign-in</title></head>
<body><p id="t"></p><script nonce="${nonce}">
(function () {
  var c = ${data};
  document.getElementById('t').textContent = c.text;
  window.addEventListener('message', function (e) {
    if (e.origin !== c.origin || e.data !== 'authorizing:github' || !window.opener) return;
    window.opener.postMessage(c.msg, c.origin);
    if (c.msg.indexOf('authorization:github:success:') === 0) window.close();
  });
  if (window.opener) window.opener.postMessage('authorizing:github', c.origin);
})();
</script></body></html>`;
  res.writeHead(
    kind === 'success' ? 200 : 400,
    baseHeaders({
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${nonce}'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
      'Set-Cookie': stateCookie('', 0),
    }),
  );
  res.end(html);
}

async function revokeToken(token) {
  // Best effort: a denied account's token is revoked straight away.
  try {
    await fetch(`${GITHUB_API}/applications/${CLIENT_ID}/token`, {
      method: 'DELETE',
      headers: {
        Authorization: `Basic ${Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64')}`,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json',
        'User-Agent': 'portfolio-cms-auth',
      },
      body: JSON.stringify({ access_token: token }),
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    /* ignore: the token is still unusable once it is never sent to the browser */
  }
}

async function start(req, res, url) {
  if (limited(clientIp(req))) return plain(res, 429, 'Too many sign-in attempts. Try again in a few minutes.');
  if (url.searchParams.get('provider') !== 'github') return plain(res, 400, 'Unsupported provider.');
  const state = crypto.randomBytes(32).toString('base64url');
  // The scope comes from server config, never from the request.
  const q = new URLSearchParams({
    client_id: CLIENT_ID,
    redirect_uri: CALLBACK,
    scope: SCOPE,
    state,
    allow_signup: 'false',
  });
  res.writeHead(
    302,
    baseHeaders({
      Location: `${GITHUB_WEB}/login/oauth/authorize?${q}`,
      'Set-Cookie': stateCookie(state, 600),
    }),
  );
  res.end();
}

async function callback(req, res, url) {
  if (limited(clientIp(req))) return plain(res, 429, 'Too many sign-in attempts. Try again in a few minutes.');
  const code = url.searchParams.get('code') || '';
  const state = url.searchParams.get('state') || '';
  const saved = readCookie(req, STATE_COOKIE);
  if (!code || !state || !saved || !safeEqual(state, saved)) {
    return resultPage(res, 'error', { message: 'Sign-in expired or invalid. Close this window and try again.' });
  }
  let token = '';
  try {
    const t = await fetch(`${GITHUB_WEB}/login/oauth/access_token`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ client_id: CLIENT_ID, client_secret: CLIENT_SECRET, code, redirect_uri: CALLBACK }),
      signal: AbortSignal.timeout(10000),
    });
    token = (await t.json().catch(() => ({}))).access_token || '';
    if (!token) return resultPage(res, 'error', { message: 'GitHub did not complete the sign-in. Try again.' });

    const u = await fetch(`${GITHUB_API}/user`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'portfolio-cms-auth',
        'X-GitHub-Api-Version': '2022-11-28',
      },
      signal: AbortSignal.timeout(10000),
    });
    const user = await u.json().catch(() => ({}));
    if (!user.login || !ALLOWED.has(String(user.login).toLowerCase())) {
      await revokeToken(token);
      console.warn('cms-auth: sign-in refused for a non-allowed account');
      return resultPage(res, 'error', { message: 'This GitHub account is not allowed to edit this site.' });
    }
    console.log('cms-auth: owner signed in');
    return resultPage(res, 'success', { token, provider: 'github' });
  } catch (err) {
    console.error('cms-auth: sign-in failed:', err?.name || 'error');
    return resultPage(res, 'error', { message: 'Sign-in failed. Try again in a moment.' });
  }
}

const server = http.createServer(async (req, res) => {
  try {
    if (req.method !== 'GET') return plain(res, 405, 'Method not allowed.');
    const url = new URL(req.url || '/', 'http://internal');
    if (url.pathname === '/api/cms-auth/auth') return await start(req, res, url);
    if (url.pathname === '/api/cms-auth/callback') return await callback(req, res, url);
    return plain(res, 404, 'Not found.');
  } catch {
    if (!res.headersSent) plain(res, 500, 'Server error.');
  }
});

server.requestTimeout = 15000;
server.headersTimeout = 10000;
server.listen(PORT, HOST, () => {
  console.log(`cms-auth listening on http://${HOST}:${PORT}/api/cms-auth/ (allowed: ${[...ALLOWED].join(', ')})`);
});

export { server, limited };
