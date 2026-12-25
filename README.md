# Haraya

A disguised, offline-first safety and legal help PWA for anyone in the Philippines. Anyone can end up dealing with blackmail, harassment, or abuse, whether it happens to you or someone close to you.

Live app: https://haraya-eta.vercel.app/  
Setup, env vars, testing, and deployment: [INSTRUCTIONS.md](./INSTRUCTIONS.md)

## Why I built this

Because if I didn't, I was going to fail the course.

Nothing focuses the mind like trying not to repeat a subject. Most school projects turn into another half-finished CRUD app with fake seed data that dies ten minutes after the defense. Since I had to lose sleep building something anyway, I built a privacy-first safety app for everyone. Nobody gets to assume they will never need it, so it is grounded in Philippine laws and built to hold up when signal drops or someone looks over your shoulder.

## What it does

Installed on a phone, Haraya shows up as a plain **Notes** app (`Quick Notes`). Behind a secret code typed into the notes search bar sits the real dashboard:

- **One-Tap SOS:** Sends live GPS coordinates and a pre-written distress message via SMS, Messenger, Viber, or WhatsApp to trusted contacts, or falls back to dialing `911`.
- **Private Evidence Locker:** Saves screenshots, photos, voice memos, documents, and incident notes locally with SHA-256 tamper-check codes and passcode-encrypted `.haraya` vault backups.
- **Safety Guide & AI Legal Chat:** Covers Philippine legal remedies (RA 9262, RA 9995, RA 10175, RA 11313, RA 10173, RA 7610) with an AI chat that falls back to built-in offline crisis rules.
- **Hotlines & BPO Guide:** One-tap dialing for 911, PNP-WCPC (177), DSWD (1343), PAO, NBI Cybercrime, and PCW, plus a walkthrough for a free 24-hour Barangay Protection Order.
- **Escape & Go-Bag Checklist:** Tracks IDs, birth certificates, cash, spare keys, and medicine.
- **Four Philippine languages:** English, Tagalog, Cebuano (Bisaya), and Ilocano with full key parity across all four locales.

## How it works

Installed as a PWA, `manifest.json` launches at `/?app=notes` (`NotesCamouflageView`). The notes search bar filters notes normally while intercepting secret codes via `PinService`:

- Type `9262` (default unlock code, named after RA 9262) to open the dashboard.
- Type `9999` (default decoy code) to trigger `LockoutScreen`, a fake system-error screen lasting 1 to 24 hours (4 hours by default) in case someone forces you to open the app.
- Type `home`, `exit`, or `haraya` (or triple-tap the Quick Notes icon) to return to the landing page.

Inside the dashboard, 60 seconds of inactivity locks the app back to Quick Notes. Hitting **Lock App**, **Quick Exit** (which redirects straight to Google), or triggering auto-lock wipes `haraya_triage_chat` from `sessionStorage` so chat history never lingers in the tab.

## AI integration and architecture choices

### AI triage pipeline and fail-safes

Every chat message runs through client-side `PiiSanitizer` first to strip personal names and phone numbers before anything leaves the phone.

Online requests hit the Vercel serverless function in `app/api/chat.js`, which calls `gemini-3.5-flash` with an 8-second per-model timeout and falls back through `gemini-3.6-flash`, `gemini-3.8-flash`, and `gemini-flash-latest`. If a free-tier key hits a `429` quota cap or auth error, it automatically rotates across backup keys (`GEMINI_API_KEY_2`, `GEMINI_API_KEY_3`, etc.).

Because an AI chatbot cannot fail silently during an emergency, both the server and `AiTriageService` drop straight to structured Philippine legal and crisis templates (with direct `911`, `177`, `1343`, and `1553` NCMH buttons) whenever the device is offline, signal drops mid-request, or Gemini's safety filter blocks a graphic prompt and returns empty parts.

### Offline-first PWA with Workbox

A hand-written service worker worked fine locally until production redeploys changed Vite's hashed bundle names and broke offline reloads. Switching to `vite-plugin-pwa` (Workbox) generates `dist/sw.js` at build time, precaches every compiled JS, CSS, HTML, JSON, and icon asset, cleans stale caches automatically, and excludes `/api/*` from navigation fallback.

### Zero-backend storage and native browser crypto

Haraya intentionally has no user accounts, cloud database, or analytics. Quick Notes lives in `localStorage` (`haraya_camouflage_notes_v4`), so editing offline and reconnecting, or losing internet mid-session, never overwrites data. Evidence records live in native `IndexedDB` (`HarayaEvidenceLockerDB`) with a `localStorage` fallback if IndexedDB is blocked (I dropped `idb` once raw IndexedDB already covered it cleanly).

Each evidence item gets a `SHA-256` hash on the device for tamper checks. Exporting a `.haraya` backup uses the native Web Crypto API (`PBKDF2` at 100,000 iterations, 16-byte salt, 12-byte IV, `AES-256-GCM`) so the file is unreadable ciphertext without the passcode.

### Test coverage

Ten Vitest suites verify the failure-prone paths: AES-256-GCM encryption/decryption, API key rotation, safety-filter crisis fallbacks, offline-to-online transitions, Notes camouflage, multi-channel SOS, and 4-language i18n key parity.

## Tech stack

React 18, Vite 5, Lucide React, plain CSS, `vite-plugin-pwa` (Workbox), native IndexedDB and Web Crypto API, Vercel serverless functions (`app/api/chat.js`) with Google Gemini, and Vitest + Testing Library.

See [INSTRUCTIONS.md](./INSTRUCTIONS.md) for local setup, environment variables, tests, and deployment.

## Philippine emergency hotlines

| Agency | Number |
| --- | --- |
| National Emergency Hotline | 911 |
| PNP Women & Children Protection Center (WCPC) | 177 / 0919-777-7377 |
| DSWD Crisis Intervention Hotline | 1343 / (02) 8931-8101 |
| National Center for Mental Health (NCMH) Crisis Hotline | 1553 / 0917-899-8727 |
| Public Attorney's Office (PAO) Legal Aid | (02) 8929-9436 / (02) 8929-9010 |
| NBI Cybercrime Division (NBI-CCD) | (02) 8523-8231 / 0917-840-0624 |
| Philippine Commission on Women (PCW) | 0917-867-1907 |

## License

MIT.
