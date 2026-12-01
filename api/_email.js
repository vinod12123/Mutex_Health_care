/* The email a form submission becomes. Plain tables and inline styles only, so it looks right in Outlook,
   Gmail and on phones; no images, scripts or outside files. Everything a visitor typed is escaped. */
'use strict';
const ORIGIN = 'https://mutexhealth.com';
const EMAIL_RE = /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const FONT = "font-family:'Segoe UI',Arial,sans-serif;";
/* Logo colours (js/logo.js): blue, deep, aqua, mid, teal. The rest are the website's (css/styles.css). */
const C = { blue: '#0f5fcb', deep: '#183574', aqua: '#4fcdd0', mid: '#33b5bd', teal: '#1d97a3', link: '#0c4aa3', ink: '#0a1f44', soft: '#56678a', line: '#dce5f1', bg: '#e9f0fa', tint: '#eef4fd' };

/* One entry per form: heading, tag and the order of the rows */
const FORMS = {
  'job-application': { title: 'New job application', tag: 'Clinician', rows: ['job-title', 'job-location', 'job', 'email', 'phone', 'license', 'years'] },
  'talent-network': { title: 'New talent network sign-up', tag: 'Clinician', rows: ['profession', 'license', 'open', 'email', 'phone'] },
  referral: { title: 'New referral', tag: 'Referral', rows: ['refName', 'refProfession', 'refContact', 'email', 'phone'] },
  contact: { title: 'New contact message', tag: 'Contact', rows: ['topic', 'email', 'phone'] },
  careers: { title: 'New careers enquiry', tag: 'Careers', rows: ['area', 'link', 'email', 'phone'] },
  'staff-request': { title: 'New staff request', tag: 'Facility', rows: ['organization', 'roles', 'headcount', 'facility', 'state', 'timing', 'cover', 'email', 'phone'] },
};
const LABELS = {
  'job-title': 'Job', 'job-location': 'Location', job: 'Job ID', email: 'Email', phone: 'Phone', license: 'Licensed in', years: 'Experience',
  profession: 'Profession', open: 'Open to', refName: 'Person referred', refProfession: 'Their profession', refContact: 'Their contact', topic: 'Topic',
  area: 'Area of interest', link: 'Link', organization: 'Organization', roles: 'Roles needed', headcount: 'Headcount', facility: 'Facility type',
  state: 'State', timing: 'How soon', cover: 'Type of cover', 'resume-note': 'Résumé',
};
/* The field shown under the name */
const HEAD = { 'job-application': 'job-title', 'talent-network': 'profession', referral: 'refName', contact: 'topic', careers: 'area', 'staff-request': 'organization' };
const LONG = ['message', 'note'];
const label = (k) => LABELS[k] || k.replace(/[-_]+/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

const shown = (k, v) => (k === 'license' && v === 'compact' ? 'Compact / multistate' : v);
const row = (k, v) => `<tr><td valign="top" width="32%" style="${FONT}font-size:13px;line-height:20px;color:${C.soft};padding:10px 12px 10px 0;border-bottom:1px solid ${C.line}">${esc(label(k))}</td><td valign="top" style="${FONT}font-size:15px;line-height:20px;color:${C.ink};padding:10px 0;border-bottom:1px solid ${C.line};word-break:break-word">${esc(shown(k, v)).replace(/\r?\n/g, '<br>')}</td></tr>`;
const button = (href, text, solid, color) => `<table role="presentation" align="left" cellpadding="0" cellspacing="0" border="0" style="margin:0 10px 10px 0"><tr><td bgcolor="${solid ? color : '#ffffff'}" style="border:1px solid ${color};border-radius:8px"><a href="${esc(href)}" style="${FONT}display:inline-block;padding:11px 20px;font-size:14px;line-height:18px;font-weight:600;color:${solid ? '#ffffff' : color};text-decoration:none;white-space:nowrap">${esc(text)}</a></td></tr></table>`;

/* fields: [[name, value], ...] already trimmed and limited; files: [{ name, size }] */
function build({ form, fields, files = [], page = '', now = new Date() }) {
  const F = FORMS[form], map = new Map(fields);
  const get = (k) => map.get(k) || '';
  const who = ([get('first'), get('last')].join(' ').trim() || get('name')).replace(/\s+/g, ' ').slice(0, 80);
  const email = EMAIL_RE.test(get('email')) ? get('email') : '';
  const digits = get('phone').replace(/[^\d+]/g, '').slice(0, 20);
  const tel = /^\+?\d{7,15}$/.test(digits) ? digits : '';
  const hidden = new Set(['first', 'last', 'name', 'resume', ...LONG]);
  const keys = [...F.rows.filter((k) => map.has(k)), ...[...map.keys()].filter((k) => !F.rows.includes(k) && !hidden.has(k))];
  const subject = `${F.title}${who ? ': ' + who : ''} (Mutex website)`;
  const path = /^\/[\w/-]{0,100}$/.test(page) ? page : '';
  const when = new Intl.DateTimeFormat('en-US', { dateStyle: 'full', timeStyle: 'short', timeZone: 'America/Chicago' }).format(now) + ' Central';
  const about = (form === 'referral' && get(HEAD[form]) ? 'Referring ' : '') + get(HEAD[form]);
  const preview = [about, get('message') || get('note') || get('roles')].filter(Boolean).join(' · ').replace(/\s+/g, ' ').slice(0, 110);
  const buttons = (email ? button(`mailto:${encodeURIComponent(email).replace(/%40/g, '@')}?subject=${encodeURIComponent('Re: your message to Mutex Healthcare Staffing')}`, 'Reply by email', true, C.blue) : '') + (tel ? button('tel:' + tel, 'Call ' + get('phone').slice(0, 24), false, C.blue) : '');
  const heading = (t) => `<p style="${FONT}margin:24px 0 8px;font-size:12px;line-height:16px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:${C.soft}">${t}</p>`;
  const strip = [C.aqua, C.mid, C.teal].map((c) => `<td width="33%" height="5" bgcolor="${c}" style="height:5px;line-height:5px;font-size:0">&nbsp;</td>`).join('');

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:${C.bg}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all">${esc(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.bg}"><tr><td align="center" style="padding:24px 12px">
<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="max-width:600px;background:#ffffff;border:1px solid ${C.line}">
<tr><td bgcolor="${C.deep}" style="padding:20px 28px"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="42" height="42" align="center" valign="middle" bgcolor="${C.mid}" style="${FONT}width:42px;height:42px;font-size:32px;line-height:42px;font-weight:800;color:#ffffff" aria-hidden="true">+</td><td style="padding-left:14px"><span style="${FONT}font-size:20px;line-height:24px;font-weight:800;letter-spacing:1px;color:#ffffff">MUTEX</span><br><span style="${FONT}font-size:11px;line-height:16px;letter-spacing:1.5px;color:${C.aqua}">HEALTHCARE STAFFING</span></td></tr></table></td></tr>
<tr><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${strip}</tr></table></td></tr>
<tr><td style="padding:28px 28px 8px">
<span style="${FONT}display:inline-block;font-size:12px;line-height:16px;font-weight:700;color:${C.link};background:${C.tint};border:1px solid ${C.line};padding:5px 11px">${F.tag}</span>
<p style="${FONT}margin:14px 0 2px;font-size:14px;line-height:20px;color:${C.soft}">${F.title}</p>
<h1 style="${FONT}margin:0;font-size:26px;line-height:32px;font-weight:700;color:${C.deep};word-break:break-word">${esc(who || 'No name given')}</h1>
${about ? `<p style="${FONT}margin:6px 0 0;font-size:16px;line-height:22px;color:${C.ink}">${esc(about)}</p>` : ''}
${buttons ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:20px"><tr><td>${buttons}</td></tr></table>` : ''}
${LONG.filter(get).map((k) => `${heading(k === 'note' ? 'Note' : 'Message')}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${C.tint}" style="${FONT}border-left:4px solid ${C.teal};padding:14px 18px;font-size:15px;line-height:23px;color:${C.ink};word-break:break-word">${esc(get(k)).replace(/\r?\n/g, '<br>')}</td></tr></table>`).join('')}
${keys.length ? `${heading('Details')}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid ${C.line}">${keys.map((k) => row(k, get(k))).join('')}</table>` : ''}
${files.length ? heading('Attached') + files.map((f) => `<p style="${FONT}margin:0 0 6px;font-size:15px;line-height:22px;color:${C.ink};word-break:break-word"><b>${esc(f.name)}</b> <span style="color:${C.soft}">${f.size >= 1048576 ? (f.size / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(f.size / 1024)) + ' KB'}</span></p>`).join('') : ''}
</td></tr>
<tr><td style="padding:20px 28px 26px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="${FONT}border-top:1px solid ${C.line};padding-top:16px;font-size:12px;line-height:18px;color:${C.soft}">Received ${esc(when)}${path ? ` from <a href="${ORIGIN}${path}" style="color:${C.link}">mutexhealth.com${path === '/' ? '' : path}</a>` : ' from the website'}.<br>${email ? 'Replying to this email answers the sender. ' : ''}The details above were typed by a visitor, so check links and attachments before opening them.</td></tr></table></td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table></body></html>`;
  return { subject, html, who, email };
}

module.exports = { FORMS, EMAIL_RE, build };
