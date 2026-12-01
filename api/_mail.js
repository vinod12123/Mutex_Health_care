/* Shared by api/send-form.js and api/connect-mail.js. The leading underscore keeps Vercel from serving it.

   The site signs in to Microsoft as ONE mailbox (MAIL_FROM), with the delegated permission Mail.Send, so it
   can never send as anyone else. Its long-lived token is kept in Vercel as M365_REFRESH_TOKEN, sealed
   (AES-256-GCM) with a key made from M365_CLIENT_SECRET: on its own the stored value is useless. */
'use strict';
const crypto = require('crypto');

const ORIGIN = 'https://mutexhealth.com';
const REDIRECT = ORIGIN + '/api/connect-mail';
const SCOPE = 'offline_access https://graph.microsoft.com/Mail.Send https://graph.microsoft.com/User.Read';
const ALLOWED = new Set(['mail.send', 'user.read', 'offline_access', 'openid', 'profile', 'email']);

const keyFrom = (secret, use) => Buffer.from(crypto.hkdfSync('sha256', secret, 'mutexhealth.com', use, 32));
function seal(text, secret, use) {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', keyFrom(secret, use), iv);
  const body = Buffer.concat([c.update(text, 'utf8'), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), body]).toString('base64url');
}
function open(sealed, secret, use) {
  const b = Buffer.from(String(sealed).trim(), 'base64url');
  if (b.length < 29) throw new Error('bad sealed value');
  const d = crypto.createDecipheriv('aes-256-gcm', keyFrom(secret, use), b.subarray(0, 12), { authTagLength: 16 });
  d.setAuthTag(b.subarray(12, 28));
  return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8');
}

/* True when Microsoft granted only what the site needs: never reading mail, never other mailboxes */
const scopesOk = (scope) => {
  const s = String(scope || '').toLowerCase().split(/\s+/).filter(Boolean).map((x) => x.split('/').pop());
  return s.includes('mail.send') && s.every((x) => ALLOWED.has(x));
};

async function askToken(env, params) {
  const r = await fetch(`https://login.microsoftonline.com/${encodeURIComponent(env.M365_TENANT_ID)}/oauth2/v2.0/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: env.M365_CLIENT_ID, client_secret: env.M365_CLIENT_SECRET, scope: SCOPE, ...params }),
    signal: AbortSignal.timeout(10000),
  });
  const j = await r.json().catch(() => ({}));
  // only Microsoft's short error code is logged, never tokens or descriptions
  if (!r.ok || !j.access_token) throw new Error(`token ${r.status} ${String(j.error || '').slice(0, 40)} ${(/AADSTS\d+/.exec(j.error_description || '') || [''])[0]}`.trim());
  if (!scopesOk(j.scope)) throw new Error('token has unexpected permissions');
  return j;
}

/* The mailbox a token belongs to must be MAIL_FROM */
async function isSender(env, accessToken) {
  const r = await fetch('https://graph.microsoft.com/v1.0/me?$select=userPrincipalName', { headers: { Authorization: `Bearer ${accessToken}` }, signal: AbortSignal.timeout(10000) });
  const j = await r.json().catch(() => ({}));
  return r.ok && String(j.userPrincipalName || '').toLowerCase() === String(env.MAIL_FROM).trim().toLowerCase();
}

let cached = { key: '', token: '', until: 0 };
async function accessToken(env) {
  const key = env.M365_REFRESH_TOKEN + env.M365_CLIENT_SECRET + env.MAIL_FROM;
  if (cached.key === key && Date.now() < cached.until) return cached.token;
  let refresh;
  try { refresh = open(env.M365_REFRESH_TOKEN, env.M365_CLIENT_SECRET, 'refresh'); } catch (e) { throw new Error('stored token cannot be opened: connect the mailbox again'); }
  const j = await askToken(env, { grant_type: 'refresh_token', refresh_token: refresh });
  if (!(await isSender(env, j.access_token))) throw new Error('token is not for MAIL_FROM');
  cached = { key, token: j.access_token, until: Date.now() + Math.max(0, (Number(j.expires_in) || 0) - 300) * 1000 };
  return j.access_token;
}

module.exports = { ORIGIN, REDIRECT, SCOPE, seal, open, askToken, isSender, accessToken };
