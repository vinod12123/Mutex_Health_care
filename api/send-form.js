/* Vercel Function: POST /api/send-form
   Receives a form from the site and emails it to the team through Microsoft 365, signed in as the one mailbox
   MAIL_FROM (delegated permission, see api/_mail.js). No third-party form service, no npm packages.

   Settings live in Vercel (Project > Settings > Environment Variables), never in this file:
     M365_TENANT_ID, M365_CLIENT_ID, M365_CLIENT_SECRET   from the app registration
     M365_REFRESH_TOKEN  sealed token from /api/connect-mail
     MAIL_FROM           mailbox the emails are sent from
     MAIL_TO             where submissions go (comma-separated; required)
   Every failure answers { ok: false } and nothing else; the reason is only in the Vercel logs.

   The browser sends JSON: { form, page, fields: { name: value }, files: [{ name, type, data (base64) }] }. */
'use strict';
const mail = require('./_mail');

const FORMS = {
  'job-application': 'New job application',
  'talent-network': 'New talent network sign-up',
  referral: 'New referral',
  contact: 'New contact message',
  careers: 'New careers enquiry',
  'staff-request': 'New staff request',
};
const MAX_FIELDS = 40, MAX_VALUE = 5000, MAX_FILE = 3 * 1024 * 1024;
const FILE_TYPES = { pdf: 'application/pdf', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };
const EMAIL_RE = /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const label = (k) => k.replace(/[-_]+/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
const send = (res, status, body) => { res.statusCode = status; res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(body)); };

/* Only this site's own pages may post here (stops other websites using it to send mail).
   The site always sends forms with fetch(), and browsers always add an Origin header to those,
   so a request without one did not come from our pages (a script or bot) and is refused. */
function sameSite(req) {
  const origin = req.headers.origin;
  if (!origin) return false;
  try {
    const host = req.headers['x-forwarded-host'] || req.headers.host;
    return new URL(origin).host === host;
  } catch (e) { return false; }
}

/* A light brake on floods: at most RATE_MAX submissions per visitor address in RATE_WINDOW.
   It is kept in this function instance's memory, so it is best effort (Vercel may run several
   instances). For a hard limit, also add a rate-limit rule for /api/send-form in Vercel Firewall. */
const RATE_MAX = 5, RATE_WINDOW = 10 * 60 * 1000;
const hits = new Map();
function tooMany(req) {
  const ip = String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || (req.socket && req.socket.remoteAddress) || '').split(',')[0].trim();
  const now = Date.now();
  if (hits.size > 5000) for (const [k, t] of hits) if (now - t[t.length - 1] > RATE_WINDOW) hits.delete(k);
  const recent = (hits.get(ip) || []).filter((t) => now - t < RATE_WINDOW);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > RATE_MAX;
}

/* The first bytes every real file of that type starts with, so a renamed file is refused */
const MAGIC = {
  pdf: [0x25, 0x50, 0x44, 0x46, 0x2d], // %PDF-
  doc: [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1], // Word 97-2003 (OLE)
  docx: [0x50, 0x4b, 0x03, 0x04], // ZIP container
};
const looksLike = (bytes, ext) => MAGIC[ext].every((b, i) => bytes[i] === b);

async function readJson(req) {
  if (req.body && typeof req.body === 'object') return req.body; // Vercel has already parsed it
  if (typeof req.body === 'string') return JSON.parse(req.body);
  const chunks = []; let size = 0;
  for await (const c of req) { size += c.length; if (size > 4.5 * 1024 * 1024) throw new Error('too-large'); chunks.push(c); }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return send(res, 405, { ok: false }); }
  if (!sameSite(req)) return send(res, 403, { ok: false });
  if (tooMany(req)) { res.setHeader('Retry-After', String(RATE_WINDOW / 1000)); return send(res, 429, { ok: false }); }

  const env = process.env;
  if (!env.M365_TENANT_ID || !env.M365_CLIENT_ID || !env.M365_CLIENT_SECRET || !env.M365_REFRESH_TOKEN || !env.MAIL_FROM || !env.MAIL_TO) return send(res, 503, { ok: false });

  let body;
  try { body = await readJson(req); } catch (e) { return send(res, 400, { ok: false }); }
  const form = String(body && body.form || '');
  if (!Object.hasOwn(FORMS, form)) return send(res, 400, { ok: false });
  const raw = body.fields && typeof body.fields === 'object' ? body.fields : {};

  // Spam trap: people never see the _gotcha field, bots fill it in. Pretend it worked, send nothing.
  if (raw._gotcha) return send(res, 200, { ok: true });

  const fields = Object.entries(raw)
    .filter(([k, v]) => /^[\w-]{1,40}$/.test(k) && !k.startsWith('_') && k !== 'form-name' && (typeof v === 'string' || typeof v === 'number'))
    .slice(0, MAX_FIELDS)
    .map(([k, v]) => [k, String(v).trim().slice(0, MAX_VALUE)])
    .filter(([, v]) => v);
  if (!fields.length) return send(res, 400, { ok: false });

  const attachments = [];
  for (const f of (Array.isArray(body.files) ? body.files : []).slice(0, 2)) {
    const ext = String(f && f.name || '').split('.').pop().toLowerCase();
    if (!FILE_TYPES[ext] || typeof f.data !== 'string') return send(res, 400, { ok: false });
    const bytes = Buffer.from(f.data, 'base64');
    if (!bytes.length || bytes.length > MAX_FILE) return send(res, 400, { ok: false });
    if (!looksLike(bytes, ext)) return send(res, 400, { ok: false });
    const name = String(f.name).replace(/[^\w .()-]+/g, '_').slice(0, 120);
    attachments.push({ '@odata.type': '#microsoft.graph.fileAttachment', name, contentType: FILE_TYPES[ext], contentBytes: bytes.toString('base64') });
  }

  const get = (k) => (fields.find(([n]) => n === k) || [])[1] || '';
  const who = [get('first'), get('last')].join(' ').trim() || get('name');
  const reply = get('email');
  const page = typeof body.page === 'string' ? body.page.slice(0, 200) : '';
  const rows = fields.map(([k, v]) => `<tr><th align="left" valign="top" style="padding:6px 16px 6px 0;color:#555;font-weight:600;white-space:nowrap">${esc(label(k))}</th><td style="padding:6px 0">${esc(v).replace(/\n/g, '<br>')}</td></tr>`).join('');
  const html = `<div style="font-family:Segoe UI,Arial,sans-serif;font-size:14px;color:#111">
<p style="font-size:16px;margin:0 0 12px"><b>${esc(FORMS[form])}</b> from the Mutex Healthcare Staffing website.</p>
<table cellspacing="0" cellpadding="0">${rows}</table>
${attachments.length ? `<p style="color:#555">Attached: ${attachments.map((a) => esc(a.name)).join(', ')}</p>` : ''}
<p style="color:#888;font-size:12px;margin-top:20px">Sent from ${esc(page || 'the website')} · ${new Date().toUTCString()}${EMAIL_RE.test(reply) ? ' · Reply to this email to answer the sender.' : ''}</p></div>`;

  const to = env.MAIL_TO.split(',').map((s) => s.trim()).filter((s) => EMAIL_RE.test(s));
  if (!to.length) { console.error('MAIL_TO has no valid address'); return send(res, 503, { ok: false }); }
  const message = {
    subject: `${FORMS[form]}${who ? ': ' + who.slice(0, 80) : ''} (Mutex website)`,
    body: { contentType: 'HTML', content: html },
    toRecipients: to.map((address) => ({ emailAddress: { address } })),
    ...(EMAIL_RE.test(reply) ? { replyTo: [{ emailAddress: { address: reply, ...(who ? { name: who.slice(0, 80) } : {}) } }] } : {}),
    ...(attachments.length ? { attachments } : {}),
  };

  try {
    const r = await fetch(`https://graph.microsoft.com/v1.0/me/sendMail`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${await mail.accessToken(env)}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, saveToSentItems: false }),
      signal: AbortSignal.timeout(20000),
    });
    if (r.status !== 202) {
      const detail = await r.json().catch(() => ({}));
      console.error('sendMail failed', r.status, String((detail.error || {}).code || '').slice(0, 60));
      return send(res, 502, { ok: false });
    }
    return send(res, 200, { ok: true });
  } catch (e) {
    console.error('sendMail error', e.message);
    return send(res, 502, { ok: false });
  }
};
