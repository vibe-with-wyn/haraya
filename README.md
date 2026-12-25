# Haraya

A disguised, offline-first safety and legal help app for women and crisis survivors in the Philippines.

Live app: https://haraya-eta.vercel.app/  
Setup, environment variables, testing, and deployment: [INSTRUCTIONS.md](./INSTRUCTIONS.md)

## Why I built this

Because if I didn't, I was going to fail the course.

Turns out the threat of repeating a subject is a pretty effective project manager. Most school projects end up as another half-finished CRUD app with fake user data that gets abandoned ten minutes after the defense. Since I had to lose sleep building something anyway, I figured it might as well do something useful if someone actually opens it in a bad situation.

Somewhere between chasing a passing grade, breaking Vite builds at 2 a.m., and realizing how fast a normal web app falls apart when your signal dies or someone looks over your shoulder, Haraya stopped being a minimum-viable requirement and turned into a real privacy-first Progressive Web App built around Philippine laws and emergency services.

## What the app actually does

When installed on a phone, Haraya shows up as a plain **Notes** app (`Quick Notes`). Anyone tapping the icon sees ordinary checklists and personal notes. Behind a secret code typed into the notes search bar sits the actual safety dashboard:

- **One-Tap SOS** sends your live GPS coordinates and a pre-written distress message via SMS, Messenger, Viber, or WhatsApp to trusted contacts, or falls back to dialing 911 if none are saved.
- **Private Evidence Locker** stores screenshots, photos, voice recordings, documents, and incident statements locally on the phone, each tagged with a SHA-256 verification code and exportable as a passcode-encrypted `.haraya` backup.
- **Safety Guide & AI Legal Chat** walks through Philippine legal remedies (RA 9262, RA 9995, RA 10175, RA 11313, RA 10173, RA 7610) with an AI triage chat that drops back to built-in offline crisis rules when there is no signal.
- **Emergency Hotlines & BPO Guide** gives one-tap dialing for 911, PNP-WCPC (177), DSWD (1343), PAO Legal Aid, NBI Cybercrime, and PCW, plus a walkthrough for getting a free 24-hour Barangay Protection Order.
- **Escape & Go-Bag Checklist** tracks IDs, birth certificates, spare keys, cash, and medicine so nothing gets forgotten in a rush.
- **Four Philippine languages** (English, Tagalog, Cebuano/Bisaya, and Ilocano) with instant switching and matching key coverage across all four locale files.

## How it works

### Disguise, lockouts, and quick exit

Installed as a PWA, `manifest.json` launches the app at `/?app=notes`, which loads `NotesCamouflageView`. The search bar works normally for filtering notes, except it also checks inputs against `PinService`:

- Typing the unlock code (default `9262`, named after RA 9262) opens the private dashboard.
- Typing the decoy lockout code (default `9999`) triggers `LockoutScreen`, a fake system-error screen that locks the app for 1 to 24 hours (4 hours by default) in case someone forces you to open it.
- Typing `home`, `exit`, or `haraya` (or triple-tapping the Quick Notes icon) returns to the public landing page.

Inside the dashboard, leaving the screen idle for 60 seconds locks it back to Quick Notes. Hitting **Lock App**, **Quick Exit** (which redirects straight to Google), or triggering auto-lock clears `haraya_triage_chat` from `sessionStorage` so chat messages don't sit around in the tab.

### Offline-first storage and PWA caching

Haraya avoids a central user database on purpose. There are no accounts, logins, or tracking scripts.

- **App shell:** `vite-plugin-pwa` (Workbox) generates `dist/sw.js` at build time and precaches every compiled JS, CSS, HTML, JSON, and icon asset, with `/api/*` excluded from navigation fallback. Once opened online once, the app launches offline.
- **Quick Notes:** Saved in `localStorage` (`haraya_camouflage_notes_v4`), so writing notes offline and reconnecting, or losing internet mid-edit, never overwrites your notes.
- **Evidence Locker:** Saved in `IndexedDB` (`HarayaEvidenceLockerDB`) for larger media files, with automatic fallback to `localStorage` if IndexedDB is unavailable.

### Client-side cryptography and backups

Every saved evidence record gets a SHA-256 hash on the device so you can run a tamper check later. When you export a `.haraya` vault backup (`VaultBackupService` + `CryptoService`), the browser derives a 256-bit AES-GCM key from your passcode via PBKDF2 (100,000 iterations, random 16-byte salt, random 12-byte IV) using the native Web Crypto API. Without the passcode, the downloaded file is unreadable ciphertext.

### AI legal triage and worst-case fallbacks

Before a chat message leaves the device, `PiiSanitizer` strips personal names and phone numbers. Online requests go to the Vercel serverless function in `app/api/chat.js`, which calls Gemini 3.5 Flash (`gemini-3.5-flash`) with an 8-second per-model timeout, falling back through `gemini-3.6-flash`, `gemini-3.8-flash`, and `gemini-flash-latest`. If a free-tier API key hits a `429` quota limit or auth error, it automatically rotates through additional configured keys (`GEMINI_API_KEY_2`, `GEMINI_API_KEY_3`, etc.).

If the user is offline, loses connection mid-request, or types a graphic crisis prompt that trips Gemini's safety filter and comes back empty, Haraya doesn't throw a blank error. Both the server and `AiTriageService` fall back to structured emergency guidance with direct `911`, `177`, `1343`, and `1553` (NCMH) buttons.

## How building this taught me new ways of working

Starting out, I mostly thought in standard "React frontend talks to a database" patterns. Trying to pass this class without building a toy forced me to pick up a few habits I hadn't used before:

- **Thinking offline-first instead of assuming good Wi-Fi.** My first hand-written service worker looked fine until a deploy changed the hashed Vite bundle names and broke offline loads. Switching to Workbox (`vite-plugin-pwa`) taught me how precaching, cache cleanup, and navigation fallbacks actually behave in production.
- **Using browser primitives instead of adding a backend or another npm package.** Implementing AES-256-GCM encryption, PBKDF2 key derivation, and SHA-256 hashing with the native Web Crypto API showed me how much the browser can handle on its own. I also dropped `idb` once I realized raw `IndexedDB` with a `localStorage` fallback was already doing the job.
- **Designing for hostile, worst-case conditions.** Building for a crisis context meant asking uncomfortable questions: what happens if the abuser grabs the phone (decoy lockout screen, Quick Exit, and wiping session chat), what happens if a victim describes a weapon and the LLM safety filter censors its own answer (explicit crisis fallback), and what happens when a free API key hits its quota mid-demo (key rotation plus a local rule engine).
- **Writing tests that actually save time.** Keeping 10 Vitest suites covering crypto round-trips, key rotation, offline-to-online transitions, and 4-language key parity caught real regressions every time I refactored something at the last minute.

## Tech stack

React 18, Vite 5, Lucide React, plain CSS with custom properties, `vite-plugin-pwa` (Workbox), native IndexedDB and Web Crypto API, Vercel serverless functions (`app/api/chat.js`) with Google Gemini, and Vitest + Testing Library for tests.

For setup, local development, environment variables, testing, and deployment instructions, read [INSTRUCTIONS.md](./INSTRUCTIONS.md).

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
