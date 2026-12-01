/* Vercel Function: /api/connect-mail
   Used by an administrator, once every 90 days at most, to connect the MAIL_FROM mailbox.
   It exists only while MAIL_SETUP_KEY (32 characters or more) is set in Vercel; otherwise it answers 404.
   Steps: enter the setup key > sign in to Microsoft as MAIL_FROM > copy the sealed token into Vercel. */
'use strict';
const crypto = require('crypto');
const { ORIGIN, REDIRECT, SCOPE, seal, open, askToken, isSender } = require('./_mail');

const COOKIE = '__Secure-mx-connect', TEN_MIN = 600;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const b64 = (n) => crypto.randomBytes(n).toString('base64url');
const sha = (s) => crypto.createHash('sha256').update(s).digest();
const same = (a, b) => crypto.timingSafeEqual(sha(String(a)), sha(String(b)));

function page(res, status, title, body, cookie) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('X-Frame-Options', 'DENY');
  if (cookie) res.setHeader('Set-Cookie', cookie);
  res.end(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title>
<body style="font:16px/1.5 system-ui,sans-serif;max-width:560px;margin:48px auto;padding:0 16px;color:#0a1f44"><h1 style="font-size:1.4rem">${title}</h1>${body}</body></html>`);
}
const clear = `${COOKIE}=; Path=/api/connect-mail; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;
const notFound = (res) => { res.statusCode = 404; res.setHeader('Cache-Control', 'no-store'); res.end('Not found'); };

async function readForm(req) {
  if (req.body && typeof req.body === 'object') return new URLSearchParams(req.body);
  if (typeof req.body === 'string') return new URLSearchParams(req.body);
  let s = '';
  for await (const c of req) { s += c; if (s.length > 4096) throw new Error('too large'); }
  return new URLSearchParams(s);
}

/* Slows down guessing (per function instance; the key is also far too long to guess) */
let tries = [];
const tooMany = () => { const now = Date.now(); tries = tries.filter((t) => now - t < TEN_MIN * 1000); tries.push(now); return tries.length > 10; };

module.exports = async function handler(req, res) {
  const env = process.env, key = env.MAIL_SETUP_KEY || '';
  if (key.length < 32) return notFound(res);
  if ((req.headers['x-forwarded-host'] || req.headers.host) !== new URL(ORIGIN).host) return notFound(res);
  if (!env.M365_TENANT_ID || !env.M365_CLIENT_ID || !env.M365_CLIENT_SECRET || !env.MAIL_FROM) return notFound(res);

  if (req.method === 'POST') {
    if (req.headers.origin !== ORIGIN) return notFound(res);
    if (tooMany()) return page(res, 429, 'Too many tries', '<p>Wait ten minutes and try again.</p>');
    let given = '';
    try { given = (await readForm(req)).get('key') || ''; } catch (e) { return notFound(res); }
    if (!same(given, key)) return page(res, 403, 'Wrong key', '<p>That setup key is not right.</p>');
    const state = b64(24), verifier = b64(48);
    const ticket = seal(JSON.stringify({ state, verifier, until: Date.now() + TEN_MIN * 1000 }), key, 'connect');
    const url = `https://login.microsoftonline.com/${encodeURIComponent(env.M365_TENANT_ID)}/oauth2/v2.0/authorize?` + new URLSearchParams({
      client_id: env.M365_CLIENT_ID, response_type: 'code', response_mode: 'query', redirect_uri: REDIRECT, scope: SCOPE, state,
      code_challenge: sha(verifier).toString('base64url'), code_challenge_method: 'S256', prompt: 'login', login_hint: env.MAIL_FROM,
    });
    // a link, not a redirect: the site's content policy does not let a form lead to another website
    return page(res, 200, 'Sign in to Microsoft', `<p>Sign in as the sending mailbox only. Any other account is refused.</p><p><a href="${esc(url)}">Continue to Microsoft</a></p>`,
      `${COOKIE}=${ticket}; Path=/api/connect-mail; Max-Age=${TEN_MIN}; HttpOnly; Secure; SameSite=Lax`);
  }
  if (req.method !== 'GET') return notFound(res);

  const q = new URL(req.url, ORIGIN).searchParams;
  if (!q.has('code') && !q.has('error')) {
    return page(res, 200, 'Connect mailbox', '<form method="post" action="/api/connect-mail" autocomplete="off"><label>Setup key<br><input name="key" type="password" required style="font:inherit;width:100%;padding:10px;margin:6px 0 14px;box-sizing:border-box"></label><button style="font:inherit;padding:10px 18px">Continue</button></form>');
  }

  let ticket;
  try { ticket = JSON.parse(open((new RegExp(`(?:^|;\\s*)${COOKIE}=([\\w-]+)`).exec(req.headers.cookie || '') || [])[1] || '', key, 'connect')); } catch (e) { ticket = null; }
  if (!ticket || ticket.until < Date.now() || !same(q.get('state') || '', ticket.state)) return page(res, 400, 'Start again', '<p>This sign-in has expired or did not start here.</p><p><a href="/api/connect-mail">Start again</a></p>', clear);
  if (q.has('error')) return page(res, 400, 'Not connected', '<p>Microsoft did not complete the sign-in. Check that the account is assigned to the app.</p>', clear);

  try {
    const t = await askToken(env, { grant_type: 'authorization_code', code: q.get('code'), redirect_uri: REDIRECT, code_verifier: ticket.verifier });
    if (!t.refresh_token) throw new Error('no refresh token: offline_access is missing');
    if (!(await isSender(env, t.access_token))) return page(res, 403, 'Wrong account', '<p>That is not the sending mailbox. Nothing was saved.</p>', clear);
    const sealed = seal(t.refresh_token, env.M365_CLIENT_SECRET, 'refresh');
    return page(res, 200, 'Mailbox connected', `<p>1. Copy this encrypted value into Vercel as <b>M365_REFRESH_TOKEN</b> (Production, Sensitive).</p><textarea readonly rows="10" style="width:100%;box-sizing:border-box;font:13px monospace">${esc(sealed)}</textarea><p>2. Delete <b>MAIL_SETUP_KEY</b>.<br>3. Redeploy, then close this window.</p>`, clear);
  } catch (e) {
    console.error('connect-mail', e.message);
    return page(res, 502, 'Not connected', '<p>The sign-in could not be completed. The reason is in the Vercel logs.</p>', clear);
  }
};
