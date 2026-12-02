---
name: soc-git-guard
description: Security check for this repository before any commit, push, pull request, file sharing or publishing, and when anything secret or personal may have leaked. Use it to stop secrets (keys, tokens, passwords, Microsoft 365 values), private files (.env, logs, exports) and personal data (résumés, applicant details) from entering Git, GitHub, Vercel, artifacts, chat or logs, and to respond correctly if they did.
---

# SOC git guard

This repository is a healthcare staffing website whose GitHub repository may be **public**. Forms carry applicants' names, phone numbers, emails and résumés. Treat a leak of any of these, or of a key, as a security incident.

## Before every commit or push

1. Make sure the automatic guard is on: `git config core.hooksPath` must print `.githooks`. If not, run `git config core.hooksPath .githooks`.
2. Look at exactly what is going in: `git status --short` and `git diff --cached`. Never use `git add -A` or `git add .` without reading that list first.
3. Run `node .githooks/guard.js` (staged changes). For a full audit, `node .githooks/guard.js history`.
4. If it blocks, fix the cause. **Never** use `--no-verify`, never add `guard:allow` to a real secret or real person's data, and never weaken `.githooks/guard.js` to get a commit through. A `guard:allow` needs a stated reason on the same line and is only for made-up test values.
5. Read the diff yourself as well. The guard matches patterns; it cannot see meaning. Check for:
   - real names, phone numbers, emails or résumé text of applicants, clinicians or clients, including in test data, screenshots and copied emails
   - internal notes that should not be public: unconfirmed claims, legal risks, security weaknesses, client names
   - server-side details shipped to the browser (anything outside `api/` is public on the live site)
   - new files that should be in `.gitignore` or `.vercelignore`

## Where secrets live

| Thing | Only here | Never here |
|---|---|---|
| `M365_CLIENT_SECRET`, `M365_REFRESH_TOKEN`, `MAIL_SETUP_KEY` | Vercel environment variables (Production, Sensitive) | Git, `.env.example`, HANDOVER.md, chat, screenshots, logs, code comments |
| Applicant data and résumés | The `contact@` mailbox | Git, test fixtures, screenshots, artifacts, chat |
| Tenant and client IDs | Vercel | Prefer not in Git; not secret alone, but not needed there |

`.env.example` holds **names only**. Code reads values with `process.env`. Logs record error codes, never tokens, Microsoft error descriptions or form contents. API responses to visitors carry no error details.

## Outward-facing actions need the user's yes

Ask before: pushing, publishing an artifact or page, making a repository public, adding a collaborator, sending files or data to any outside service, or rewriting Git history. State what will become visible and to whom.

## If something leaked

Work in this order, and tell the user plainly what happened.

1. **Contain:** stop further pushes or publishes. Do not delete and recommit as if that fixed it: anything pushed to a public repository must be treated as already copied.
2. **Rotate first:** a leaked secret is replaced at its source, then the old one is revoked.
   - Microsoft Entra client secret: create a new one, update Vercel, redeploy, reconnect the mailbox at `/api/connect-mail` (the stored token is encrypted with the secret), then delete the old secret.
   - `M365_REFRESH_TOKEN`: sign the sending mailbox out of all sessions in the Microsoft 365 admin center, then reconnect.
   - `MAIL_SETUP_KEY`: delete it in Vercel and redeploy.
   - GitHub or other tokens: revoke in that service.
3. **Check for misuse:** Microsoft Entra sign-in logs for the app, Exchange message trace for mail from the sending mailbox, Vercel logs for `/api/send-form` and `/api/connect-mail`.
4. **Remove from history only with the user's approval:** rewriting history (`git filter-repo`) changes every commit and needs a force push; explain that before doing anything. Then ask GitHub support to purge cached views if needed.
5. **Personal data:** if applicant data leaked, tell the user it may be a reportable incident and that they should take advice; do not decide that for them.
6. Write down what leaked, when, where it went, and what was done, without repeating the secret.

## Server-side backup

Local hooks can be skipped or not installed on another computer. Recommend that the repository owner turns on GitHub **Secret scanning** and **Push protection** (Settings → Code security), and keeps the repository **private**.
