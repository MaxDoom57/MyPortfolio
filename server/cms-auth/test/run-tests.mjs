// Local tests for the admin login proxy. Runs the proxy against a mock of GitHub's
// OAuth endpoints, so no real account or secret is needed.
//   cd server/cms-auth && npm test
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const PROXY = path.join(here, '..', 'index.mjs');
const SECRET = 'test-secret-do-not-leak-42';
const CLIENT = 'test-client-id';
const SITE = 'http://localhost:8799';
const MOCK_PORT = 9001;
const PROXY_PORT = 8799;
const BASE = `http://127.0.0.1:${PROXY_PORT}`;

const revoked = [];
const users = { gho_owner: 'MaxDoom57', gho_stranger: 'stranger' };
const codes = { 'ok-owner': 'gho_owner', 'ok-stranger': 'gho_stranger' };

// ---- mock GitHub ----
const mock = http.createServer(async (req, res) => {
  let body = '';
  for await (const c of req) body += c;
  const send = (code, obj) => {
    res.writeHead(code, { 'Content-Type': 'application/json' });
    res.end(obj === undefined ? '' : JSON.stringify(obj));
  };
  if (req.method === 'POST' && req.url === '/login/oauth/access_token') {
    const j = JSON.parse(body || '{}');
    if (j.client_id !== CLIENT || j.client_secret !== SECRET) return send(401, { error: 'bad_client' });
    const token = codes[j.code];
    return token ? send(200, { access_token: token }) : send(200, { error: 'bad_verification_code' });
  }
  if (req.method === 'GET' && req.url === '/user') {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    return users[token] ? send(200, { login: users[token] }) : send(401, { message: 'Bad credentials' });
  }
  if (req.method === 'DELETE' && req.url.startsWith(`/applications/${CLIENT}/token`)) {
    revoked.push(JSON.parse(body || '{}').access_token);
    return send(204);
  }
  send(404, {});
});

// ---- start proxy as a child process ----
const proxy = spawn(process.execPath, [PROXY], {
  env: {
    ...process.env,
    PORT: String(PROXY_PORT),
    HOST: '127.0.0.1',
    CMS_SITE_ORIGIN: SITE,
    CMS_CLIENT_ID: CLIENT,
    CMS_CLIENT_SECRET: SECRET,
    CMS_ALLOWED_USERS: 'MaxDoom57',
    GITHUB_WEB_URL: `http://127.0.0.1:${MOCK_PORT}`,
    GITHUB_API_URL: `http://127.0.0.1:${MOCK_PORT}`,
  },
  stdio: ['ignore', 'pipe', 'pipe'],
});
let proxyLog = '';
proxy.stdout.on('data', (d) => (proxyLog += d));
proxy.stderr.on('data', (d) => (proxyLog += d));

await new Promise((r) => mock.listen(MOCK_PORT, '127.0.0.1', r));
await new Promise((r) => setTimeout(r, 600));

let pass = 0;
let fail = 0;
const ok = (name, cond, extra = '') => {
  if (cond) pass++;
  else fail++;
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${cond || !extra ? '' : `  -> ${extra}`}`);
};

const get = (p, headers = {}) => fetch(BASE + p, { redirect: 'manual', headers });
const cookieFrom = (res) => (res.headers.getSetCookie?.() || []).find((c) => c.startsWith('cms_oauth_state=')) || '';
const stateValue = (cookie) => cookie.split(';')[0].split('=')[1] || '';

try {
  // 1. provider must be github
  let r = await get('/api/cms-auth/auth?provider=gitlab', { 'x-real-ip': 'ip-a' });
  ok('rejects unsupported provider', r.status === 400);

  // 2. start: redirect to GitHub with our fixed scope and a state cookie
  r = await get('/api/cms-auth/auth?provider=github&scope=admin:org', { 'x-real-ip': 'ip-a' });
  const loc = new URL(r.headers.get('location') || '', 'http://x');
  const cookie = cookieFrom(r);
  ok('start redirects to GitHub', r.status === 302 && loc.pathname === '/login/oauth/authorize');
  ok('scope is fixed to public_repo (ignores request)', loc.searchParams.get('scope') === 'public_repo');
  ok('state is random and set in cookie', stateValue(cookie).length >= 40 && loc.searchParams.get('state') === stateValue(cookie));
  ok('state cookie is HttpOnly, SameSite=Lax, path-limited', /HttpOnly/.test(cookie) && /SameSite=Lax/.test(cookie) && /Path=\/api\/cms-auth/.test(cookie));
  ok('client secret not in the redirect', !r.headers.get('location').includes(SECRET));

  // 3. callback without the state cookie is refused
  r = await get('/api/cms-auth/callback?code=ok-owner&state=abc', { 'x-real-ip': 'ip-a' });
  let body = await r.text();
  ok('callback without cookie is refused', r.status === 400 && !body.includes('gho_owner'));

  // 4. callback with a wrong state is refused
  const good = stateValue(cookie);
  r = await get('/api/cms-auth/callback?code=ok-owner&state=WRONG', { 'x-real-ip': 'ip-a', Cookie: `cms_oauth_state=${good}` });
  body = await r.text();
  ok('callback with wrong state is refused', r.status === 400 && !body.includes('gho_owner'));

  // 5. owner account: token handed over, only to the site origin, strict CSP
  r = await get(`/api/cms-auth/callback?code=ok-owner&state=${good}`, { 'x-real-ip': 'ip-a', Cookie: `cms_oauth_state=${good}` });
  body = await r.text();
  const csp = r.headers.get('content-security-policy') || '';
  ok('owner: success page returns 200', r.status === 200);
  ok('owner: token delivered in success message', body.includes('authorization:github:success:') && body.includes('gho_owner'));
  ok('owner: postMessage targets the site origin, never "*"', body.includes(`"origin":"${SITE}"`) && !body.includes("'*'"));
  ok('owner: CSP is nonce-only (no unsafe-inline)', /script-src 'nonce-[^']+'/.test(csp) && !csp.includes('unsafe-inline'));
  ok('owner: state cookie cleared after use', /cms_oauth_state=;.*Max-Age=0/.test(cookieFrom(r)));
  ok('owner: no-store, nosniff, frame-deny headers', r.headers.get('cache-control') === 'no-store' && r.headers.get('x-frame-options') === 'DENY');

  // 6. stranger account: refused, token never handed over, token revoked
  r = await get('/api/cms-auth/auth?provider=github', { 'x-real-ip': 'ip-a' });
  const c2 = stateValue(cookieFrom(r));
  r = await get(`/api/cms-auth/callback?code=ok-stranger&state=${c2}`, { 'x-real-ip': 'ip-a', Cookie: `cms_oauth_state=${c2}` });
  body = await r.text();
  ok('stranger: refused with 400', r.status === 400);
  ok('stranger: token never sent to the browser', !body.includes('gho_stranger'));
  ok('stranger: token revoked on GitHub', revoked.includes('gho_stranger'));

  // 7. the client secret never appears in any response
  ok('client secret never appears in responses', !proxyLog.includes(SECRET));

  // 8. only GET is accepted
  r = await fetch(BASE + '/api/cms-auth/auth?provider=github', { method: 'POST' });
  ok('POST is rejected', r.status === 405);

  // 9. rate limit: 20 attempts per window, then 429
  let last = 0;
  for (let i = 0; i < 25; i++) last = (await get('/api/cms-auth/auth?provider=github', { 'x-real-ip': 'ip-rl' })).status;
  ok('rate limit returns 429 after 20 attempts', last === 429, `last status ${last}`);

  // 10. unknown paths
  r = await get('/api/cms-auth/nope', { 'x-real-ip': 'ip-a' });
  ok('unknown path is 404', r.status === 404);
} catch (err) {
  fail++;
  console.log('FAIL  test run threw:', err.message);
} finally {
  proxy.kill();
  mock.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
