# Mutex Healthcare Staffing website: handover

| | |
|---|---|
| Live site | https://mutexhealth.com/ (custom domain on Vercel; `www.mutexhealth.com` redirects to it) |
| Code | https://github.com/vinod12123/Mutex_Health_care (branch `main`, the only repository in use) |
| Hosting | Vercel, no build step (static files and clean addresses, set up in `vercel.json`) |
| Contact details on the site | +1 (214) 430-8863 · info@mutexhealth.com · 9355 John W. Elliott Dr #25, Frisco, TX 75033 · Mon–Fri 8am–6pm CT |
| Last reviewed | 7 December 2026 |

**Status on 7 December 2026**

- **Working:** mutexhealth.com serves the latest code. Pages, security headers, search markup and the `www` redirect are checked, and the internal files (`HANDOVER.md`, `build/`, `.claude/`, `.githooks/`) are not served from it.
- **Forms:** connected on 1 December 2026. They send from `noreply@mutexhealth.com` to `contact@mutexhealth.com`; a contact-form test was received. **Reconnect the mailbox by 14 February 2027** (see Forms).
- **Logo:** rounded Mutex-blue health tile since 4 December 2026. Visitors can right-click the header or footer logo to save it. Clicking the top logo goes to the home page at the top; on the home page it reloads it at the top. The footer logo also links home.

See **Open items** for what is left.

## What the site is

It is a marketing and recruiting site for Mutex Healthcare Staffing. It talks to two audiences:

- **Facilities** (hospitals, clinics, schools, agencies) that need staff: staffing services, the request-staff form, workforce solutions, and one `staffing-*.html` page per specialty.
- **Clinicians** looking for work: job search, the job application, the talent network, pay and benefits, licensure, referrals, and one `specialty-*.html` page per specialty.

The home page has a toggle between a "hiring" view and a "clinician" view. The browser remembers the choice.

The site is **plain HTML, CSS and JavaScript**. It has no framework and no npm packages, and Vercel does not run a build step. The pages are generated on your computer, committed to Git, and Vercel serves the folder as it is. (It moved from Netlify to Vercel on 20 November 2026. Some code comments still mention Netlify, and `js/data.js` keeps an unused Netlify image option.)

## Folder layout

```
*.html               All pages (most are generated, 4 are written by hand; see below)
css/styles.css       The only stylesheet
js/data.js           Site settings (phone, email, address, switches) + sample job data
js/site.js           Shared header, footer, icons, form handling and sending, photo protection
js/consent.js        Cookie notice and analytics (Google Analytics 4, Microsoft Clarity); does nothing until IDs are set
js/home.js           Home page interactions (hiring/clinician toggle, shortlist, pay game)
js/jobs.js           Job search page, job cards, application form
js/employers.js      Staffing services page: sample shortlist and specialty tiles
js/request.js        Three-step request-staff form on the Contact page
js/explore.js        Destination explorer and assignment-style quiz
js/usmap.js          Interactive US map
js/city-photos.js    Which city photo goes with which job location
js/logo.js, page.js  Logo artwork as code (source of the SVG and PNG files), small per-page behaviour
assets/brand/        Logos: SVG files, mutex-logo.png and mutex-logo-white.png (shown in the header and footer), the original PNG
assets/cities/       City photos used on job cards (credited on photo-credits.html)
assets/og-image.png  Image shown when a link is shared on social media
build/seo-content.js Search titles, descriptions and extra questions and answers
build/               Page generator and local preview server (Node.js, no dependencies)
api/_email.js        Layout of the form emails: colors, labels and field order (not served)
api/_mail.js         Shared Microsoft sign-in and token encryption (not served)
api/connect-mail.js  Page to connect the sending mailbox; off unless MAIL_SETUP_KEY is set
api/send-form.js     Vercel Function that emails form submissions through Microsoft 365
vercel.json          Vercel settings: clean addresses, www redirect, security and cache headers (generated)
.vercelignore        Keeps HANDOVER.md, build/ and .claude/ out of the deployment, so they are not served publicly
.env.example         Names of the settings the forms need, without values (real .env files are ignored by Git)
.githooks/           Git guard: blocks secrets, private files and personal data before every commit and push
.claude/skills/      Claude skill soc-git-guard: security steps for commits, pushes and leaks
robots.txt, llms.txt, llms-full.txt, sitemap.xml   Files for search and AI crawlers (generated)
.claude/launch.json  Preview server setup for Claude Code
```

## Which files to edit

**Do not edit generated pages directly.** Each one says at the top that it is generated, and the next build overwrites it.

| To change… | Edit | Then |
|---|---|---|
| Phone, email, address, hours | `MX.SITE` in `js/data.js` | run the build |
| Analytics IDs (switch analytics on or off) | `MX.SITE.analytics` in `js/data.js` | run the build |
| Home page headline numbers | `MX.HOME_STATS` in `js/data.js` | none |
| Specialty list (names, blurbs, icons) | `MX.SPECIALTIES` in `js/data.js` | run the build |
| Specialty page copy (both versions) | `build/specialties.js` | run the build |
| Clinician pages (travel nursing, per diem, licensure, apply…) | `build/pages-seekers.js` | run the build |
| Facility pages (workforce solutions, credentialing, rural…) | `build/pages-facilities.js` | run the build |
| Company pages (careers, blog, FAQs, contact, privacy) | `build/pages-company.js` | run the build |
| Shared section templates and forms markup | `build/lib.js` | run the build |
| Search titles and descriptions, extra Q&A sections | `build/seo-content.js` | run the build |
| Structured data, social markup, site address, opening hours for search | `build/seo.js` | run the build |
| Photo credits | `build/photo-credits.json` | run the build |
| `index.html`, `jobs.html`, `employers.html`, `about.html` | the HTML file itself (hand-written) | run the build |
| Look and feel | `css/styles.css` | run the build (this updates the cache-busting `?v=`) |
| Interactions | `js/*.js` | run the build (same reason) |

For the four hand-written pages the build only refreshes the `<title>`, the description, the `<!-- seo:start … seo:end -->` block in `<head>`, photo addresses, `?v=` fingerprints and the header and footer link lists. It leaves the page content alone.

## Everyday workflow

You need [Node.js](https://nodejs.org/). Any recent version works; it was last run with v24. Nothing needs installing.

1. Edit the source files listed above.
2. Build:
   ```bash
   node build/build.js
   ```
   This writes every generated page plus `vercel.json`, `robots.txt`, `llms.txt`, `llms-full.txt` and `sitemap.xml`.
3. Preview locally:
   ```bash
   node build/serve.js
   ```
   Then open http://localhost:4173. Like Vercel, the preview server serves clean addresses (`/about`), passes `/_vercel/image` through to the original image (no resizing locally) and sends the security headers from `vercel.json`.
4. Commit and push to `main` (the Git remote `origin` is `vinod12123/Mutex_Health_care`):
   ```bash
   git add -A && git commit -m "Describe the change" && git push origin main
   ```
5. Vercel deploys the repository folder as it is. The Vercel project is linked to this GitHub repo, so a push to `main` goes live on mutexhealth.com within a minute or two; see **Deployments** in the Vercel dashboard for history.

**Always run the build before committing**, even after a CSS, JS or inline-script change. The build:
- updates the `?v=<fingerprint>` on CSS and JS links. `vercel.json` tells browsers to keep those files for a year, so a stale fingerprint means visitors keep the old file.
- recalculates the fingerprints of inline scripts in `vercel.json`. The content security policy only allows inline scripts it knows by fingerprint, so if one changes without a rebuild, browsers refuse to run it.

**Line endings:** `.gitattributes` keeps every text file on LF line endings, even on Windows. Without it, Git on Windows checks out `css/` and `js/` with CRLF, and every build then gives the pages new `?v=` fingerprints even when nothing changed.

**Fresh clones:** the build may warn that photos need smaller copies, because it compares file dates and a clone resets them. If no photo changed, ignore it; do not run `photo-sizes.py`, which would re-save every copy.

**Git guard:** run `git config core.hooksPath .githooks` once in every copy of the project. Then every commit and push is checked for keys, tokens, `.env` files, résumés, exports, logs and personal data, and stopped if any are found. Check the whole history with `node .githooks/guard.js history`. Never skip it with `--no-verify`. It runs only on computers where it is turned on, so also turn on GitHub **Secret scanning** and **Push protection**.

## Vercel project settings

There is no `package.json` and nothing for Vercel to install or build. Settings → Build and Deployment:

| Setting | Value |
|---|---|
| Framework Preset | **Other** |
| Build Command | override on, **empty** |
| Output Directory | override on, **`.`** (the project root) |
| Install Command | override on, **empty** |
| Root Directory | empty (the repository root) |

Do **not** use `npm install`, `npm run build` or the output directory `build`: there is no npm project, and `build/` is the page generator, not the website (it is also left out of the upload by `.vercelignore`).

Domains (Settings → Domains): `mutexhealth.com` and `www.mutexhealth.com`. The `www` address is redirected (308) by a rule in `vercel.json`; do not also redirect `mutexhealth.com` to `www` in the dashboard, or the two will loop. Plain `http://` is redirected to `https://` by Vercel. To set up a new Vercel project from scratch: Add New → Project → import `vinod12123/Mutex_Health_care`, use the settings above, add the form environment variables (see Forms), Deploy, then add the domains.

Checks after a deploy: `/` and `/about` load; `/HANDOVER.md` gives "page not found"; `/api/send-form` opened in a browser shows `{"ok":false}`.

## Forms

There are six forms:

| Form name | Where | Fields |
|---|---|---|
| `job-application` | Apply button on a job card (`jobs.html`) | job, name, email, phone, licence, years, note, résumé file |
| `talent-network` | `apply.html` and the talent network sign-up | name, email, phone, profession, licence, open to, résumé file |
| `referral` | `referral.html` | referrer details + referred clinician |
| `contact` | `contact.html` | name, email, topic, message |
| `careers` | `careers.html` (jobs at Mutex itself) | name, email, area, link, message |
| `staff-request` | Request-staff form on the Contact page (`contact.html#request`, script `js/request.js`) | roles, headcount, facility, state, timing, cover, contact details, note |

**Forms are emailed through the company's Microsoft 365 mailbox by our own Vercel Function**, `api/send-form.js`. There is no third-party form service and no npm package. The browser sends each submission as JSON (form name, page, fields, and a résumé as base64) to `/api/send-form`. The function checks it, drops spam (the hidden `_gotcha` field), and sends one email per submission with Microsoft Graph, "as" the company mailbox. The email's subject names the form and the person, Reply goes to the person who filled in the form, and a résumé (PDF or Word, up to 3 MB) is attached. The email layout (blue header with the logo tile, the person's name, Reply and Call buttons, a details table) is in `api/_email.js`; edit colours, labels and field order there. Only this site's own pages can use the function.

If the settings below are missing or the mailbox connection has expired, the function answers 503 and visitors see the phone number and email instead of a false "sent". Below that message, "Email us your answers instead" opens the visitor's own email app with their answers filled in, addressed to `MX.SITE.email` (`MX.emailInstead` in `js/site.js`). The visitor still has to press send and attach any file; long answers are cut short. So the site is safe to deploy before the setup is finished.

### One-time setup (Microsoft Entra + Vercel, no commands)

The site signs in as **one mailbox only**, with *delegated* permission, so lost keys cannot send as anyone else or read mail. Code: `api/_mail.js`, `api/connect-mail.js`, `api/send-form.js`. Never write keys or tokens in this file, in Git or in chat.

1. The sending mailbox (`MAIL_FROM`) is a licensed user with no admin roles and no Send As, Send on behalf or Full Access on other mailboxes. Turn on two-step login.
2. entra.microsoft.com → **App registrations → New registration**: single tenant, redirect URI type **Web** = `https://mutexhealth.com/api/connect-mail`.
3. **API permissions → Microsoft Graph → Delegated**: `Mail.Send`, `User.Read`, `offline_access`. **Never add anything under Application permissions.**
4. **Enterprise applications** → the app → Properties → **Assignment required: Yes**; Users and groups → assign **only** the sending mailbox. Then **Grant admin consent** on the API permissions page.
5. **Certificates & secrets** → New client secret.
6. Vercel → Environment Variables (Production): `M365_TENANT_ID`, `M365_CLIENT_ID`, `M365_CLIENT_SECRET`, `MAIL_FROM`, `MAIL_TO` (comma-separated for several), and `MAIL_SETUP_KEY` (random, 32+ characters). **Redeploy.**
7. Open `https://mutexhealth.com/api/connect-mail` in a private window, enter the setup key, sign in as the sending mailbox. Copy the encrypted value shown into Vercel as `M365_REFRESH_TOKEN`.
8. **Delete `MAIL_SETUP_KEY`** (the page then answers 404) and **Redeploy**.
9. Test all six forms, at most 5 in 10 minutes. The reason for a failure is only in Vercel → Logs; visitors and the API response get no details.
10. Vercel → Firewall: add a rate-limit rule for `/api/send-form`.

**Every 75 days**, after a password change, and after **any change of client secret**: repeat steps 6 to 8 (the stored token is encrypted with the client secret and expires after about 90 days). **If keys leak:** delete the client secret, sign the mailbox out of all sessions, then set up again.

Local preview: `node build/serve.js` runs the function too. Without the settings in your environment it answers 503, which is expected.

## Switches in `js/data.js`

- `demoMode: false`: when `true`, forms do not send, and the site shows "demo" labels and notes. Leave it `false` on the live site.
- `imageCdn: 'local'`: the site serves its own sharp copies of each people photo at 480, 960 and 1600 px (`assets/people/480|960|1600/`) and the original (2400 px; 3840 px for the home team photo) on large and high-resolution screens. **After adding or replacing a photo, run `python build/photo-sizes.py`** (needs Python with Pillow), then the build; the build warns if copies are missing. Vercel's own image optimizer (`'vercel'`) was tried and dropped because it visibly softens photos. The build rewrites every photo address, the hand-written pages included.
- `formEndpoint: '/api/send-form'`: where forms are sent (see Forms). `formFiles: true` attaches résumés.
- `MX.HOME_STATS`: the four numbers in the dark band on the home page. `null` means "count it from the job board". Only put real company figures here. The fourth one is currently "2,500+ clinicians in our talent network".

## Analytics and the cookie notice

Built on 7 December 2026 and **switched off** until the IDs are added: with `analytics: { ga4: '', clarity: '' }` in `js/data.js` there is no notice, no outside script, and the security policy stays as strict as before.

**To switch it on**
1. Create the accounts: Google Analytics 4 (analytics.google.com: property for `mutexhealth.com`, US Central time, a Web data stream) and Microsoft Clarity (clarity.microsoft.com: new project). In Clarity, set **Settings → Masking → Strict**, so recordings never show what visitors type.
2. Put the IDs in `MX.SITE.analytics`: `ga4: 'G-XXXXXXXXXX'`, `clarity: 'xxxxxxxxxx'`. Either can stay empty. The IDs are public, not secrets.
3. Run the build. It allows only these services in the security policy (`build/build.js`) and adds the "Cookies and analytics" section to the privacy page. Then commit and push.
4. Check with each tool's live view (GA4 Realtime, Clarity Live) after clicking Accept on the site.

**How it behaves**
- Nothing loads and no cookie is set until a visitor clicks **Accept** in the notice (bottom left; full width on phones).
- A browser that sends **Global Privacy Control** is treated as Decline and sees no notice.
- The **Cookie settings** button in the privacy policy (cookie section) reopens the notice; choosing Decline removes the analytics cookies and reloads the page. There is no footer link.
- The scripts load only after the page has finished loading, so the first view is as fast as before; visitors who decline load nothing extra.
- Sent forms are recorded as the event `form_submit` with only the form's type (`form_name`), never what was typed. Use `MX.track(name, details)` for more events, and never pass personal details.
- The choice is kept in the visitor's browser (`mx-consent` in local storage).

Search Console and Bing Webmaster Tools need no code: verify `mutexhealth.com` with a DNS TXT record in Search Console, submit `sitemap.xml`, then import the site into Bing from Search Console.

## Search engines and sharing

- `SITE_URL` in `build/seo.js` is `https://mutexhealth.com`. It drives canonical links, `sitemap.xml`, `robots.txt`, social-sharing addresses, structured data and the `www` redirect in `vercel.json`.
- Search titles, descriptions and the extra question-and-answer sections are in `build/seo-content.js`. The build stops if two pages share a title. `llms-full.txt` (generated) holds the text of the main pages for AI assistants.
- `UPDATED` in `build/seo.js` is the "last changed" date shown to search engines for every page (and in `sitemap.xml`). Update it when content changes. `PUBLISHED` is the date the articles were first published.
- The privacy policy shows "Last updated" from `PRIVACY_UPDATED` in `build/pages-company.js` (7 December 2026). Change it whenever the policy text changes.
- The opening hours given to search engines are typed in `build/seo.js`. Keep them in step with `MX.SITE.hours`.
- Every page gets a title, description, Open Graph tags and JSON-LD structured data (organization with contact details and hours, services, breadcrumbs, FAQs, articles). FAQ data always matches questions visible on the page. There is deliberately no job-posting markup while the jobs are samples.
- Eleven pages got visible Q&A sections on 30 November 2026: the eight `staffing-*` pages, pay and benefits, licensure and workforce solutions.
- Photos list their real widths in `srcset` (the build does this), so browsers pick a suitable size.
- `robots.txt` allows all crawlers, including AI crawlers, and blocks `/build/`. `llms.txt` is a plain-text summary of the site for AI answer engines; it says the job listings are samples.
- `jobs.html` is marked `noindex` because its listings are samples (see the next section).

## Important: the job listings are sample data

The jobs on `jobs.html`, on the US map and in the home page counts are **generated in the browser** by a fixed-seed generator in `js/data.js` (`MX.JOBS`). They are realistic but not real openings. Start dates are worked out from today's date.

Before relying on the job board:
1. Replace the generator in `js/data.js` with a real job feed, from an ATS or a JSON file you keep up to date, in the same shape as `MX.JOBS`.
2. Remove `noindex: true` from `jobs.html` in the `HAND` list in `build/build.js`, then rebuild.
3. Check the home page stats. With `null` they count from the job data.

The "sample shortlist" of clinicians on the home page and on `employers.html` (`js/home.js`, `js/employers.js`) is illustrative too.

## Security headers

`vercel.json` (generated) sends a strict content security policy. It allows only the site's own scripts, Google Fonts and same-origin images, and no frames from other sites. If you add a third-party script, font or embed, such as analytics, a chat widget or a map embed, allow it in the `csp` list in `build/build.js`, or browsers will block it.

Photos are protected against casual copying: the right-click menu, dragging and the long-press save menu are turned off on images, **except the logo** in the header and footer, which visitors may save (`isPhoto` in `js/site.js`, `.logo img` in `css/styles.css`); and `Cross-Origin-Resource-Policy: same-origin` stops other websites from embedding them. Screenshots cannot be prevented.

## Assets and credits

- Logos: `assets/brand/`. `mutex-logo-original.png` is the original Mutex logo, and the SVGs are traced versions. Since 4 December 2026 the health tile is a rounded square in the same Mutex blue as the wordmark (`#0f5fcb` to `#183574`, `MX.LOGO_TILE` in `js/logo.js`), with a white cross and a blue heartbeat. `favicon.ico` and the tile in `assets/og-image.png` were redrawn to match; the browser-tab icon is `assets/favicon.svg`. Since 7 December 2026 the header and footer show the logo as pictures, `assets/brand/mutex-logo.png` (colour) and `mutex-logo-white.png` (footer), 1452 px wide with a transparent background, so visitors can save them. **If the logo changes,** update `js/logo.js` and the SVG files, then make new PNGs from the SVGs (rendered in a browser so "HEALTHCARE STAFFING" uses Plus Jakarta Sans), and give the PNGs new file names: files under `/assets/` are cached for 30 days, so visitors would otherwise keep the old logo.
- City photos: `assets/cities/`, from Wikimedia Commons under free licences, cropped and resized. Each one is listed with author and licence on `photo-credits.html`. **If you add a photo, add its credit to `build/photo-credits.json`.** Cities without a photo get a drawn scene instead.
- Photos of people: `assets/people/`, one per page, named after the page (`travel-nursing.jpg` goes with `travel-nursing.html`). The build puts the photo behind that page's hero automatically: drop in a JPG with the page's name and rebuild. The home page (`index.html`), `employers.html` and `about.html` are hand-written, so their photos are written directly in the HTML. Some photos come from Unsplash (free licence) and many were generated with AI (Z-Image-Turbo, Apache-2.0), including the home page team and the destination explorer's travel nurses (`vibe-*.jpg`). `build/people-photos.json` records the source of each one and feeds the credits page, which says so on each AI-generated photo. Keep originals 2,400 px on the long side, sharp and with no blurred background, then run `python build/photo-sizes.py`.
- Fonts: see **Fonts** below.

## Fonts

Both website fonts are free under the SIL Open Font License and load from Google Fonts (one link in `<head>`, set as `FONT` in `build/build.js`; the four hand-written pages carry the same link). The security policy allows `fonts.googleapis.com` and `fonts.gstatic.com` for this.

| Font | Used for | Weights loaded | Set in |
|---|---|---|---|
| **Source Serif 4** | Headings (h1 to h4), the italic blue words in headings, the slogan on the social image | 400 to 700, normal and italic | `--font-display` in `css/styles.css` |
| **Plus Jakarta Sans** | All other text: paragraphs, menus, buttons, forms; "HEALTHCARE STAFFING" in the logo | 400, 500, 600, 700, 800 | `--font-body` in `css/styles.css`; `js/logo.js` and the logo SVGs |
| Segoe UI, then Arial | The form emails (email apps cannot load web fonts) | system font | `FONT` in `api/_email.js` |
| ui-monospace / Cascadia Code / Consolas | The small code-style line on the About page ("in software, a mutex…") | system font | `.mutex-card code` in `css/styles.css` |

- **MUTEX** in the logo is not a font: the letters are drawn shapes (`WORD` in `js/logo.js`), so they look the same everywhere.
- If a font cannot load, the browser uses the next one listed: Iowan Old Style, then Georgia, for headings; the device's own font (system-ui, Segoe UI), for text.
- The logo SVG files name Plus Jakarta Sans for "HEALTHCARE STAFFING". On a computer without it installed, a similar font is shown; the PNG logo files, the social image and the favicon already contain the right lettering.
- To change a font: edit the Google Fonts link (`FONT` in `build/build.js` and the link in the four hand-written pages) and the `--font-display` / `--font-body` values, then run the build. Load only the weights in use.

## Open items for whoever takes this over

- [ ] **By 14 February 2027:** reconnect the sending mailbox (Forms, steps 6 to 8), then every 75 days. Forms stop sending if this is missed.
- [ ] Test the other five forms (request staff, talent network, referral, careers, job application with a PDF) and look at the emails in Outlook on a computer and a phone.
- [ ] Google Search Console and Bing Webmaster Tools: verify mutexhealth.com and submit `https://mutexhealth.com/sitemap.xml` (see Analytics).
- [ ] Switch analytics on: add the Google Analytics and Clarity IDs (see Analytics and the cookie notice).
- [ ] Google Business Profile: same name, address and phone as the site.
- [ ] Add official profile links (LinkedIn and others) to the organization data in `build/seo.js` as `sameAs`.
- [ ] Run Lighthouse and Google's Rich Results Test on the live site. Neither has been run.
- [ ] Update stale comments that mention Netlify or "demo forms" / "demo content" (`js/data.js`, `js/site.js`, `build/lib.js`, `index.html`).

## History

The project started on 16 November 2026. Notable steps, oldest first:
built the site → interactive US map and guess-the-pay game → separate hiring and clinician home pages → search, social and AI-crawler markup → city photos on job cards with a credits page → clean addresses and Netlify tuning → security headers → forms sent to Netlify, demo wording removed → visual refresh ("less templated") → moved to Vercel with forms emailed through Microsoft 365 (20 Nov) → code review: form function hardened (origin check, rate limit, file signature check) and internal files kept off the live site with `.vercelignore` (27 Nov) → code moved to `vinod12123/Mutex_Health_care` and deployed on mutexhealth.com (27 Nov).

Recent changes:

| Commit | Date | Change |
|---|---|---|
| `8aa68e0` | 27 Nov 2026 | Form function: origin check, rate limit, file signature check. `.vercelignore` added |
| `461e63a`, `91d4ecc` | 27 Nov 2026 | New repository and domain recorded here |
| `394643d` | 27 Nov 2026 | Site email changed to info@mutexhealth.com; Mutex Corp references removed from the site |
| `218d371` | 30 Nov 2026 | Phone changed to (214) 430-8863 |
| `6399863` | 30 Nov 2026 | Site address switched to mutexhealth.com; unique titles and descriptions; richer structured data; Q&A on 11 pages; `llms-full.txt`; real photo widths; `www` redirect |
| `f6ae336` | 30 Nov 2026 | `www` redirect also covers the home page |
| `ec6b443` | 30 Nov 2026 | Copy updates, email button on failed forms, narrow-phone layout fixes |
| `1c69dc4` | 1 Dec 2026 | Forms send as one mailbox with delegated permission and an encrypted token; connect page `/api/connect-mail` |
| `8f6c05e` | 1 Dec 2026 | `.env.example` (setting names only) and `.gitignore` for real `.env` files |
| `51cb9eb` | 1 Dec 2026 | Branded layout for the form emails |
| `f06409a` | 2 Dec 2026 | Git guard (`.githooks/`) and the Claude skill `soc-git-guard` |
| `f6b9557` | 4 Dec 2026 | Logo changed to a rounded Mutex-blue health tile: logo code, brand SVGs, favicon, social image, email header |
| `a13fbbf` | 7 Dec 2026 | Cookie notice and analytics support (GA4, Clarity), off until IDs are added; privacy page section added automatically when on |
| `6ad5616`, `fd7d52d` | 7 Dec 2026 | A brand assets page was added, then removed at the owner's request; instead, the header and footer logo can be saved with right-click |

See `git log` for the full list.
