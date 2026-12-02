#!/usr/bin/env node
/* Git guard: stops secrets, private files and personal data from entering Git.
   Runs by itself before every commit and push (see .githooks/pre-commit and pre-push).
   Also by hand:
     node .githooks/guard.js            check what is staged for the next commit
     node .githooks/guard.js history    check every file in every commit ever made
     node .githooks/guard.js files A B  check these files
   A line can be allowed on purpose by putting "guard:allow" on it, with a reason.
   Exit code 1 = blocked. It never prints a secret in full. */
'use strict';
const { execFileSync } = require('child_process');
const git = (...a) => execFileSync('git', a, { encoding: 'buffer', maxBuffer: 1 << 28 });
const gitText = (...a) => git(...a).toString('utf8');

/* ---------- Files that must never be committed, by name ---------- */
const BAD_FILES = [
  [/(^|\/)\.env($|\.(?!example$)[^/]+$)/i, 'Settings file with real values (.env). Put values in Vercel instead.'],
  [/(^|\/)\.vercel\//, 'Vercel link folder (.vercel/), contains project ids.'],
  [/\.(pem|key|p12|pfx|jks|keystore|ppk|asc)$/i, 'Private key or certificate file.'],
  [/(^|\/)(id_rsa|id_ed25519|id_ecdsa|id_dsa)(\.pub)?$/, 'SSH key.'],
  [/(^|\/)(credentials|secrets?|service[-_]?account)[^/]*\.(json|ya?ml|txt|ini)$/i, 'Credentials file.'],
  [/\.(sqlite3?|db|mdb|bak|dump|sql)$/i, 'Database or backup file. These usually hold personal data.'],
  [/\.(log|har)$/i, 'Log or browser recording. These often hold tokens and personal data.'],
  [/\.(pdf|docx?|odt|rtf|xlsx?|csv|tsv|ods|eml|msg|pst|zip|7z|rar)$/i, 'Document, spreadsheet, email or archive. On this site these are usually résumés or exports with personal data.'],
];
const MAX_BYTES = 10 * 1024 * 1024;

/* ---------- Text that looks like a secret or personal data ---------- */
const SECRETS = [
  ['Private key', /-----BEGIN (?:[A-Z]+ )?PRIVATE KEY(?: BLOCK)?-----/],
  ['Microsoft Entra client secret', /(?<![\w~.-])[\w.-]{3}\dQ~[\w~.-]{31,34}(?![\w~.-])/],
  ['GitHub token', /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{60,})\b/],
  ['AWS access key', /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/],
  ['Google API key', /\bAIza[0-9A-Za-z_-]{35}\b/],
  ['Slack token', /\bxox[abposr]-[0-9A-Za-z-]{10,}/],
  ['Stripe live key', /\b[rs]k_live_[0-9A-Za-z]{20,}/],
  ['OpenAI or Anthropic key', /\b(?:sk-ant-[\w-]{20,}|sk-(?:proj-)?[A-Za-z0-9_-]{32,})\b/],
  ['Signed token (JWT)', /\beyJ[\w-]{10,}\.eyJ[\w-]{10,}\.[\w-]{10,}/],
  ['Password in a web address', /\b[a-z][a-z0-9+.-]*:\/\/[^\s/:@'"]+:[^\s/@'"]{3,}@[\w.-]+/i],
  // a value with letters AND digits, so names like "token: j.access_token" are not mistaken for secrets
  ['Secret written into a setting', /\b[\w.-]*(?:SECRET|PASSWORD|PASSWD|PWD|TOKEN|API_?KEY|ACCESS_?KEY|PRIVATE_?KEY|SETUP_KEY)[\w.-]*["']?\s*[:=]\s*["']?(?!process\.|env\.|\$|<|\{|`|["'])(?=[\w+/=~.-]*\d)(?=[\w+/=~.-]*[A-Za-z])[\w+/=~.-]{12,}/i],
  ['Long encoded value (possible token)', /(?<![\w+/=~.-])(?!data:)[A-Za-z0-9_-]{180,}(?![\w+/=~.-])/],
];
const PRIVATE = [
  ['US Social Security number', /\b(?!000|666|9\d\d)\d{3}-(?!00)\d{2}-(?!0000)\d{4}\b/],
  // standing alone, not part of a longer id such as a photo address
  ['Card number', /(?<![\w-])(?:\d{4}[ -]?){3}\d{1,7}(?![\w-])/, (m) => luhn(m.replace(/\D/g, ''))],
  ['Personal email address', /\b[\w.+-]+@(?:gmail|googlemail|yahoo|ymail|hotmail|outlook|live|msn|icloud|me|aol|proton(?:mail)?|gmx|zoho|yandex|rediffmail)\.[a-z.]{2,6}\b/i],
];
function luhn(d) {
  if (d.length < 13 || d.length > 19 || /^(\d)\1+$/.test(d)) return false;
  let sum = 0;
  for (let i = 0; i < d.length; i++) { let n = Number(d[d.length - 1 - i]); if (i % 2) { n *= 2; if (n > 9) n -= 9; } sum += n; }
  return sum % 10 === 0;
}
const hide = (s) => (s.length <= 8 ? '****' : `${s.slice(0, 4)}…${s.slice(-2)} (${s.length} chars)`);
/* Files that are allowed to mention these patterns, because they define them */
const SELF = /^\.githooks\/|^\.claude\/skills\/soc-git-guard\//;

function scan(path, buf, size) {
  const found = [];
  for (const [re, why] of BAD_FILES) if (re.test(path)) found.push({ path, line: 0, kind: 'Blocked file type', why });
  if (size > MAX_BYTES) found.push({ path, line: 0, kind: 'Very large file', why: `${(size / 1048576).toFixed(1)} MB. Large files rarely belong in Git.` });
  if (!buf || buf.includes(0) || SELF.test(path)) return found;
  const lines = buf.toString('utf8').split(/\r?\n/);
  lines.forEach((text, i) => {
    if (/guard:allow/.test(text) || text.length > 20000) return;
    for (const [kind, re, ok = () => true] of [...SECRETS, ...PRIVATE]) {
      const m = re.exec(text);
      if (m && ok(m[0])) found.push({ path, line: i + 1, kind, why: hide(m[0]) });
    }
  });
  return found;
}

/* ---------- What to check ---------- */
const blob = (spec) => { try { return git('cat-file', '-p', spec); } catch (e) { return null; } };
function staged() {
  const names = gitText('diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z').split('\0').filter(Boolean);
  return names.flatMap((p) => { const b = blob(':' + p); return scan(p, b, b ? b.length : 0); });
}
/* Photos and fonts are checked by name and size only; reading their bytes for text finds nothing */
const MEDIA = /\.(jpe?g|png|gif|webp|avif|ico|woff2?|ttf|otf|mp4|webm|mp3)$/i;
function commits(list) {
  const seen = new Set(), out = [];
  for (const c of list) {
    // one call per commit: every added or changed file with its blob id
    const raw = gitText('diff-tree', '-r', '--no-commit-id', '--diff-filter=ACMR', '--root', '-z', c).split('\0');
    const sizes = new Map(gitText('ls-tree', '-r', '-l', '-z', c).split('\0').filter(Boolean)
      .map((l) => { const [meta, p] = l.split('\t'); return [p, Number(meta.trim().split(/\s+/)[3]) || 0]; }));
    for (let i = 0; i + 1 < raw.length; i += 2) {
      if (!raw[i].startsWith(':')) { i--; continue; }
      const id = raw[i].split(' ')[3], p = raw[i + 1];
      if (seen.has(id)) continue; seen.add(id);
      out.push({ id, p, size: sizes.get(p) || 0, commit: c.slice(0, 7) });
    }
  }
  // read every text file in one git call
  const text = out.filter((f) => !MEDIA.test(f.p));
  const all = text.length ? git2(text.map((f) => f.id).join('\n') + '\n') : Buffer.alloc(0);
  const body = new Map();
  for (let at = 0; at < all.length;) {
    const nl = all.indexOf(10, at), [id, , len] = all.subarray(at, nl).toString().split(' ');
    body.set(id, all.subarray(nl + 1, nl + 1 + Number(len))); at = nl + 2 + Number(len);
  }
  return out.flatMap((f) => scan(f.p, body.get(f.id) || null, f.size).map((r) => ({ ...r, commit: f.commit })));
}
const git2 = (input) => execFileSync('git', ['cat-file', '--batch'], { input, maxBuffer: 1 << 30 });
function pushed() {
  const input = require('fs').readFileSync(0, 'utf8').trim();
  const zero = /^0+$/;
  return input.split('\n').filter(Boolean).flatMap((l) => {
    const [, local, , remote] = l.split(' ');
    if (zero.test(local)) return [];
    const range = zero.test(remote) ? [local, '--not', '--remotes'] : [`${remote}..${local}`];
    return commits(gitText('rev-list', ...range).split('\n').filter(Boolean));
  });
}

const [mode = 'staged', ...rest] = process.argv.slice(2);
const results = mode === 'history' ? commits(gitText('rev-list', '--all').split('\n').filter(Boolean))
  : mode === 'pre-push' ? pushed()
    : mode === 'files' ? rest.map((p) => { const b = require('fs').readFileSync(p); return scan(p.replace(/\\/g, '/'), b, b.length); }).flat()
      : staged();

if (!results.length) { if (mode !== 'staged' && mode !== 'pre-push') console.log('Git guard: nothing found.'); process.exit(0); }
console.error(`\nGit guard BLOCKED ${mode === 'pre-push' ? 'this push' : mode === 'staged' ? 'this commit' : 'these files'}: ${results.length} problem(s)\n`);
for (const r of results) console.error(`  ${r.commit ? r.commit + ' ' : ''}${r.path}${r.line ? ':' + r.line : ''}  ${r.kind}: ${r.why}`);
console.error(`
What to do:
  - Remove the secret or personal data, keep real settings in Vercel, and try again.
  - If a real secret was committed or pushed before, deleting it is not enough: change it (rotate) first.
  - If it is truly safe (for example a made-up test value), add "guard:allow <reason>" on that line.
  - Do not skip this check with --no-verify.
`);
process.exit(1);
