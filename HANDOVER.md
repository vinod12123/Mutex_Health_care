# Mutex Healthcare Staffing website: handover

| | |
|---|---|
| Live site | https://mutexhealth.com/ (custom domain on Vercel; `www.mutexhealth.com` redirects to it) |
| Code | https://github.com/vinod12123/Mutex_Health_care (branch `main`, the only repository in use) |
| Hosting | Vercel, no build step (static files and clean addresses, set up in `vercel.json`) |
| Contact details on the site | +1 (214) 430-8863 · info@mutexhealth.com · 9355 John W. Elliott Dr #25, Frisco, TX 75033 · Mon–Fri 8am–6pm CT |
| Last reviewed | 30 November 2026 |

**Status on 30 November 2026**

- **Working:** mutexhealth.com serves the latest code. Pages, security headers, search markup and the `www` redirect are checked, and the internal files (`HANDOVER.md`, `build/`, `.claude/`) are not served from it.
- **Not working yet:** forms do not email anyone. The Microsoft 365 settings are missing in Vercel, so the function answers "not-configured". Visitors get the phone number, the email address and an "Email us your answers instead" button.
- **Main risk:** the jobs on the site are generated samples, shown without a label, and visitors can apply to them. See **Important: the job listings are sample data**.
- **Still public elsewhere:** old copies of the site at mutexhealthcare.vercel.app and mutexhealthcare2.netlify.app.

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
js/home.js           Home page interactions (hiring/clinician toggle, shortlist, pay game)
js/jobs.js           Job search page, job cards, application form
js/employers.js      Staffing services page: sample shortlist and specialty tiles
js/request.js        Three-step request-staff form on the Contact page
js/explore.js        Destination explorer and assignment-style quiz
js/usmap.js          Interactive US map
js/city-photos.js    Which city photo goes with which job location
js/logo.js, page.js  Logo drawing, small per-page behaviour
assets/brand/        Logos (SVG + the original PNG)
assets/cities/       City photos used on job cards (credited on photo-credits.html)
assets/og-image.png  Image shown when a link is shared on social media
build/seo-content.js Search titles, descriptions and extra questions and answers
build/               Page generator and local preview server (Node.js, no dependencies)
api/send-form.js     Vercel Function that emails form submissions through Microsoft 365
vercel.json          Vercel settings: clean addresses, www redirect, security and cache headers (generated)
.vercelignore        Keeps HANDOVER.md, build/ and .claude/ out of the deployment, so they are not served publicly
robots.txt, llms.txt, llms-full.txt, sitemap.xml   Files for search and AI crawlers (generated)
.claude/launch.json  Preview server setup for Claude Code
```

## Which files to edit

**Do not edit generated pages directly.** Each one says at the top that it is generated, and the next build overwrites it.

| To change… | Edit | Then |
|---|---|---|
| Phone, email, address, hours | `MX.SITE` in `js/data.js` | run the build |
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

Checks after a deploy: `/` and `/about` load; `/HANDOVER.md` gives "page not found"; `/api/send-form` opened in a browser shows `{"ok":false,"error":"method"}`.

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

**Forms are emailed through the company's Microsoft 365 mailbox by our own Vercel Function**, `api/send-form.js`. There is no third-party form service and no npm package. The browser sends each submission as JSON (form name, page, fields, and a résumé as base64) to `/api/send-form`. The function checks it, drops spam (the hidden `_gotcha` field), and sends one email per submission with Microsoft Graph, "as" the company mailbox. The email's subject names the form and the person, Reply goes to the person who filled in the form, and a résumé (PDF or Word, up to 3 MB) is attached. Only this site's own pages can use the function: requests without the site's own `Origin` header are refused, each visitor address may send at most 5 submissions per 10 minutes (answered with 429 after that), and an attachment must really be a PDF or Word file (its first bytes are checked, not only its name). The per-visitor limit lives in the function's memory, so it is best effort; for a hard limit add a rate-limit rule in Vercel (step 8 below).

Until the settings below are added in Vercel, the function answers "not configured" and visitors see the phone number and email instead of a false "sent". Below that message, "Email us your answers instead" opens the visitor's own email app with their answers filled in, addressed to `MX.SITE.email` (`MX.emailInstead` in `js/site.js`). The visitor still has to press send and attach any file; long answers are cut short. So the site is safe to deploy before the setup is finished.

### One-time setup (Microsoft 365 admin + Vercel)

1. **Microsoft Entra admin center** (entra.microsoft.com) → App registrations → New registration. Name: `Mutex website forms`, single tenant, no redirect URI.
2. In the new app: **API permissions** → Add a permission → Microsoft Graph → **Application permissions** → `Mail.Send` → Add. Then **Grant admin consent**.
3. **Certificates & secrets** → New client secret (24 months). Copy the secret **Value** straight into Vercel (step 5). It is shown only once.
4. Recommended: limit the app to the one mailbox, so it cannot send as anyone else. In Exchange Online PowerShell: `New-ApplicationAccessPolicy -AppId <client id> -PolicyScopeGroupId info@mutexhealth.com -AccessRight RestrictAccess -Description "Website forms"`.
5. **Vercel** → the project → Settings → Environment Variables (Production), add:
   - `M365_TENANT_ID`: Directory (tenant) ID, from the app's Overview page
   - `M365_CLIENT_ID`: Application (client) ID, from the same page
   - `M365_CLIENT_SECRET`: the secret value from step 3
   - `MAIL_FROM`: the mailbox to send from, e.g. `info@mutexhealth.com`
   - `MAIL_TO`: who receives submissions, comma-separated (optional; defaults to `MAIL_FROM`)
6. Vercel → Deployments → the latest one → **Redeploy**, so the function sees the new settings.
7. Send a test from each of the six forms on the live site. If an email does not arrive, Vercel → the project → Logs shows the function's error (for example a missing permission).
8. Recommended: Vercel → the project → Firewall → add a custom rule with a rate limit for requests whose path is `/api/send-form` (for example 10 requests per minute per IP, action Deny). This holds across all function instances, unlike the limit inside the function.

The client secret expires (24 months in step 3). Put a reminder in the calendar: create a new secret, update `M365_CLIENT_SECRET` in Vercel, redeploy.

Local preview: `node build/serve.js` runs the function too. Without the settings in your environment it answers "not configured", which is expected.

## Switches in `js/data.js`

- `demoMode: false`: when `true`, forms do not send, and the site shows "demo" labels and notes. Leave it `false` on the live site.
- `imageCdn: 'local'`: the site serves its own sharp copies of each people photo at 480, 960 and 1600 px (`assets/people/480|960|1600/`) and the original (2400 px; 3840 px for the home team photo) on large and high-resolution screens. **After adding or replacing a photo, run `python build/photo-sizes.py`** (needs Python with Pillow), then the build; the build warns if copies are missing. Vercel's own image optimizer (`'vercel'`) was tried and dropped because it visibly softens photos. The build rewrites every photo address, the hand-written pages included.
- `formEndpoint: '/api/send-form'`: where forms are sent (see Forms). `formFiles: true` attaches résumés.
- `MX.HOME_STATS`: the four numbers in the dark band on the home page. `null` means "count it from the job board". Only put real company figures here. The fourth one is currently "2,500+ clinicians in our talent network".

## Search engines and sharing

- `SITE_URL` in `build/seo.js` is `https://mutexhealth.com`. It drives canonical links, `sitemap.xml`, `robots.txt`, social-sharing addresses, structured data and the `www` redirect in `vercel.json`.
- Search titles, descriptions and the extra question-and-answer sections are in `build/seo-content.js`. The build stops if two pages share a title. `llms-full.txt` (generated) holds the text of the main pages for AI assistants.
- `UPDATED` in `build/seo.js` is the "last changed" date shown to search engines for every page (and in `sitemap.xml`). Update it when content changes. `PUBLISHED` is the date the articles were first published.
- The opening hours given to search engines are typed in `build/seo.js`. Keep them in step with `MX.SITE.hours`.
- Every page gets a title, description, Open Graph tags and JSON-LD structured data (organization with contact details and hours, services, breadcrumbs, FAQs, articles). FAQ data always matches questions visible on the page. There is deliberately no job-posting markup while the jobs are samples.
- Eleven pages got visible Q&A sections on 30 November 2026: the eight `staffing-*` pages, pay and benefits, licensure and workforce solutions.
- Photos list their real widths in `srcset` (the build does this), so browsers pick a suitable size.
- `robots.txt` allows all crawlers, including AI crawlers, and blocks `/build/`. `llms.txt` is a plain-text summary of the site for AI answer engines; it says the job listings are samples.
- `jobs.html` is marked `noindex` because its listings are samples (see the next section).

## Important: the job listings are sample data

The jobs on `jobs.html`, on the US map and in the home page counts are **generated in the browser** by a fixed-seed generator in `js/data.js` (`MX.JOBS`). They are realistic but not real openings. Start dates are worked out from today's date.

On 30 November 2026 the owner chose not to put a "sample" label on them. They look real to visitors, the counts ("1,264 open jobs") appear across the site, and the Apply form works like a real one. Advertising jobs that do not exist can break consumer-protection and employment-advertising laws: get legal advice before promoting the site. Keep the page out of search, and keep the note in `llms.txt`, until real jobs are connected.

Before relying on the job board:
1. Replace the generator in `js/data.js` with a real job feed, from an ATS or a JSON file you keep up to date, in the same shape as `MX.JOBS`. Job fields are put into the page without escaping (`js/site.js`, `js/jobs.js` and others): pass them through `MX.esc` first. The US map (`show()` in `js/site.js`) fails on a state with no jobs: handle that too.
2. Remove `noindex: true` from `jobs.html` in the `HAND` list in `build/build.js`, then rebuild.
3. Check the home page stats. With `null` they count from the job data.

The "sample shortlist" of clinicians on the home page and on `employers.html` (`js/home.js`, `js/employers.js`) is illustrative too. Its "% fit" scores were removed.

## Company claims on the site

Search engines and AI assistants quote these, so only publish what is true.

| Claim | Position |
|---|---|
| "2,500+ clinicians in our talent network" | Owner says the real figure is higher (30 Nov 2026). Kept. Keep evidence for it. |
| "All 50 states" | Confirmed by the owner (30 Nov 2026). Kept. Some states require a staffing-agency licence or registration. |
| Reply "within one business day" | Not always met, so removed. The site says "as soon as possible" or "a real person replies". Do not bring it back. |
| Mutex Match as ranking software | It does not exist: recruiters do the matching. The pages now describe a recruiter-led process. Do not describe it as software, scoring or ranking. |
| Candidates "usually within days", referral bonus, benefits, "pay on every posting", credentialing steps | **Not confirmed.** |
| Privacy policy | **Not confirmed.** Marked in the source as a draft to be reviewed by counsel. |

## Security headers

`vercel.json` (generated) sends a strict content security policy. It allows only the site's own scripts, Google Fonts and same-origin images, and no frames from other sites. If you add a third-party script, font or embed, such as analytics, a chat widget or a map embed, allow it in the `csp` list in `build/build.js`, or browsers will block it.

Photos are protected against casual copying: the right-click menu, dragging and the long-press save menu are turned off on images, and `Cross-Origin-Resource-Policy: same-origin` stops other websites from embedding them. Screenshots cannot be prevented.

## Assets and credits

- Logos: `assets/brand/`. `mutex-logo-original.png` is the original Mutex logo, and the SVGs are traced versions. The logo tile is the teal-green of nurses' scrubs (`#4fcdd0` to `#1d97a3`, `MX.LOGO_GREEN` in `js/logo.js`) with a white cross; the wordmark is Mutex blue; the browser-tab icon is `assets/favicon.svg`.
- City photos: `assets/cities/`, from Wikimedia Commons under free licences, cropped and resized. Each one is listed with author and licence on `photo-credits.html`. **If you add a photo, add its credit to `build/photo-credits.json`.** Cities without a photo get a drawn scene instead.
- Photos of people: `assets/people/`, one per page, named after the page (`travel-nursing.jpg` goes with `travel-nursing.html`). The build puts the photo behind that page's hero automatically: drop in a JPG with the page's name and rebuild. The home page (`index.html`), `employers.html` and `about.html` are hand-written, so their photos are written directly in the HTML. Some photos come from Unsplash (free licence) and many were generated with AI (Z-Image-Turbo, Apache-2.0), including the home page team and the destination explorer's travel nurses (`vibe-*.jpg`). `build/people-photos.json` records the source of each one and feeds the credits page, which says so on each AI-generated photo. (The introduction on that page still wrongly says all the people photos come from Unsplash and Pexels; see Open items.) Keep originals 2,400 px on the long side, sharp and with no blurred background, then run `python build/photo-sizes.py`.
- Fonts: Source Serif 4 (headings) and Plus Jakarta Sans (text), loaded from Google Fonts.

## Open items for whoever takes this over

Do first:
- [ ] **Finish the Microsoft 365 + Vercel form setup** (see Forms) and test all six forms on mutexhealth.com. `MAIL_FROM` must be a real mailbox, e.g. `info@mutexhealth.com`.
- [ ] **Replace the sample jobs with real ones**, or stop showing them (see the job listings section).
- [ ] **Remove the old copies of the site.** On 30 November 2026 mutexhealthcare.vercel.app and mutexhealthcare2.netlify.app were both still online. The Vercel copy also shows `HANDOVER.md` publicly and has the old phone, email and form code. Delete both projects.
- [ ] **Get the unconfirmed claims and the privacy policy reviewed** (see Company claims).

Then:
- [ ] Add the Vercel Firewall rate-limit rule for `/api/send-form` (Forms, step 8).
- [ ] Google Search Console and Bing Webmaster Tools: verify mutexhealth.com and submit `https://mutexhealth.com/sitemap.xml`.
- [ ] Google Business Profile: same name, address and phone as the site.
- [ ] Add official profile links (LinkedIn and others) to the organization data in `build/seo.js` as `sameAs`.
- [ ] Run Lighthouse and Google's Rich Results Test on the live site. Neither has been run.
- [ ] Correct the introduction on the photo credits page (`build/build.js`): many of the people are AI-generated.
- [ ] Finish the code review. Not properly reviewed: `js/home.js`, `js/employers.js`, `js/explore.js`, `js/usmap.js`, `js/city-photos.js`, `js/logo.js`, parts of `js/page.js`, the page copy in `build/`, the hand-written pages and `css/styles.css`.
- [ ] Local preview server (`build/serve.js`): a malformed `%` in an address stops it. Local only.
- [ ] Update stale comments that mention Netlify or "demo forms" / "demo content" (`js/data.js`, `js/site.js`, `build/lib.js`, `index.html`).
- [ ] Delete the old GitHub repositories `MutexCorp1618/MutexHealthcare` and `realme999/mutexhealthcare2` once nobody needs them; this project no longer pushes to them.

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
| `ec6b443` | 30 Nov 2026 | Reply-time promise softened; Mutex Match rewritten as recruiter-led and "% fit" scores removed; email button on failed forms; narrow-phone layout fixes |

See `git log` for the full list.
