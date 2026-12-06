// Contact form mailer for sandaruwanrathnayaka.com.
// A tiny HTTP service that runs on the VPS behind Nginx (POST /api/contact) and emails
// each message to the site owner through SMTP. No database, nothing stored.
//
// Config (environment variables, see .env.example):
//   SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS   SMTP account used to send (e.g. Gmail + app password)
//   MAIL_TO                                       inbox that receives the messages
//   SITE_DOMAIN                                   shown in the subject, e.g. sandaruwanrathnayaka.com
//   ALLOWED_ORIGINS                               comma-separated origins allowed to post
//   PORT (default 8787), HOST (default 127.0.0.1)
// Without SMTP_HOST it runs in dry-run mode and prints the email instead of sending it.
import http from 'node:http';
import nodemailer from 'nodemailer';

const env = process.env;
const PORT = Number(env.PORT || 8787);
const HOST = env.HOST || '127.0.0.1';
const DOMAIN = env.SITE_DOMAIN || 'sandaruwanrathnayaka.com';
const MAIL_TO = env.MAIL_TO;
const DRY_RUN = !env.SMTP_HOST;
const ORIGINS = (env.ALLOWED_ORIGINS || `https://${DOMAIN},https://www.${DOMAIN}`).split(',').map((s) => s.trim()).filter(Boolean);
// Local testing (dry-run only): accept the Astro dev and preview servers too.
if (DRY_RUN) ORIGINS.push('http://localhost:4321', 'http://127.0.0.1:4321');

if (!DRY_RUN && (!env.SMTP_USER || !env.SMTP_PASS || !MAIL_TO)) {
  console.error('SMTP_USER, SMTP_PASS and MAIL_TO are required when SMTP_HOST is set.');
  process.exit(1);
}

const transport = DRY_RUN
  ? nodemailer.createTransport({ jsonTransport: true })
  : nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: Number(env.SMTP_PORT || 465),
      secure: Number(env.SMTP_PORT || 465) === 465,
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    });

// --- Abuse limits -----------------------------------------------------------
const MAX_BODY = 16 * 1024; // bytes
const WINDOW_MS = 60 * 60 * 1000; // 1 hour
const MAX_PER_WINDOW = 5; // messages per IP per hour
const hits = new Map(); // ip -> timestamps

function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) return true;
  recent.push(now);
  hits.set(ip, recent);
  return false;
}
setInterval(() => {
  const now = Date.now();
  for (const [ip, ts] of hits) if (!ts.some((t) => now - t < WINDOW_MS)) hits.delete(ip);
}, WINDOW_MS).unref();

// --- Validation -------------------------------------------------------------
const TOPICS = ['Full-time role', 'Freelance project', 'Something else'];
const EMAIL_RE = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[^\s@<>()",;:]{2,}$/;
const oneLine = (v, max) => String(v ?? '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, max);

function validate(input) {
  const data = {
    name: oneLine(input.name, 100),
    email: oneLine(input.email, 200),
    company: oneLine(input.company, 120),
    topic: TOPICS.includes(input.topic) ? input.topic : 'Something else',
    message: String(input.message ?? '').replace(/\r\n/g, '\n').trim().slice(0, 5000),
  };
  const errors = {};
  if (!data.name) errors.name = 'Please enter your name.';
  if (!EMAIL_RE.test(data.email)) errors.email = 'Please enter a valid email address.';
  if (data.message.length < 2) errors.message = 'Please write a short message.';
  return { data, errors };
}

// --- HTTP -------------------------------------------------------------------
function send(res, status, body, origin) {
  const headers = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', Vary: 'Origin' };
  if (origin && ORIGINS.includes(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Access-Control-Allow-Methods'] = 'POST, OPTIONS';
    headers['Access-Control-Allow-Headers'] = 'Content-Type';
  }
  res.writeHead(status, headers);
  res.end(JSON.stringify(body));
}

const server = http.createServer((req, res) => {
  const origin = req.headers.origin;
  const path = (req.url || '').split('?')[0];
  if (path !== '/api/contact') return send(res, 404, { ok: false, error: 'Not found' }, origin);
  if (req.method === 'OPTIONS') return send(res, 204, {}, origin);
  if (req.method !== 'POST') return send(res, 405, { ok: false, error: 'Method not allowed' }, origin);
  // Browsers always send Origin on cross-site POSTs; reject unknown ones.
  if (origin && !ORIGINS.includes(origin)) return send(res, 403, { ok: false, error: 'Origin not allowed' }, origin);
  if (!String(req.headers['content-type'] || '').includes('application/json')) {
    return send(res, 415, { ok: false, error: 'Expected JSON' }, origin);
  }

  let size = 0;
  const chunks = [];
  req.on('data', (c) => {
    size += c.length;
    if (size > MAX_BODY) {
      send(res, 413, { ok: false, error: 'Message too long' }, origin);
      req.destroy();
    } else chunks.push(c);
  });
  req.on('end', async () => {
    if (res.writableEnded) return;
    let input;
    try {
      input = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch {
      return send(res, 400, { ok: false, error: 'Invalid JSON' }, origin);
    }

    // Honeypot field and minimum fill time: bots fill hidden fields and post instantly.
    // Pretend success so they learn nothing.
    const elapsed = Number(input.elapsed) || 0;
    if (input.website || elapsed < 2500) return send(res, 200, { ok: true }, origin);

    const ip = String(req.headers['x-real-ip'] || req.socket.remoteAddress || 'unknown');
    if (rateLimited(ip)) {
      return send(res, 429, { ok: false, error: 'Too many messages. Please try again later or email directly.' }, origin);
    }

    const { data, errors } = validate(input);
    if (Object.keys(errors).length) return send(res, 422, { ok: false, errors }, origin);

    const subject = `[${DOMAIN}] ${data.topic}: ${data.name}${data.company ? ` (${data.company})` : ''}`;
    const text = [
      data.message,
      '',
      '---',
      `From:    ${data.name} <${data.email}>`,
      data.company ? `Company: ${data.company}` : null,
      `Topic:   ${data.topic}`,
      `Sent from the contact form on ${DOMAIN} at ${new Date().toISOString()}`,
      'Reply to this email to answer the sender directly.',
    ]
      .filter((l) => l !== null)
      .join('\n');

    try {
      const info = await transport.sendMail({
        from: { name: `${DOMAIN} contact form`, address: env.SMTP_USER || `no-reply@${DOMAIN}` },
        to: MAIL_TO || `owner@${DOMAIN}`,
        replyTo: { name: data.name, address: data.email },
        subject,
        text,
      });
      if (DRY_RUN) console.log('[dry-run] would send:\n' + JSON.parse(info.message).subject + '\n' + text + '\n');
      else console.log(`sent: ${subject}`);
      send(res, 200, { ok: true }, origin);
    } catch (err) {
      console.error('send failed:', err.message);
      send(res, 502, { ok: false, error: 'The message could not be sent right now. Please email directly.' }, origin);
    }
  });
});

server.listen(PORT, HOST, () => {
  console.log(`contact-mailer listening on http://${HOST}:${PORT}/api/contact${DRY_RUN ? ' (dry-run: emails are printed, not sent)' : ''}`);
});
