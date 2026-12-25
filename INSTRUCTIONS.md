# Haraya Setup & Development Instructions

This guide covers local setup, environment variables, running tests, building the PWA, and deploying Haraya. For an overview of what the app is and how it works, see [README.md](./README.md).

## Prerequisites

- Node.js 18 or newer
- npm 9 or newer
- A modern browser (Chrome, Brave, Edge, Firefox, or Safari)

## Installation

```bash
git clone https://github.com/vibe-with-wyn/haraya.git
cd haraya/app
npm install
```

You can also run root wrapper scripts (`npm run dev`, `npm run build`, `npm test`, `npm run preview`) from the repository root (`haraya/`), which forward to `app/`.

## Environment variables

Haraya's AI legal chat works offline using built-in rules by default. To enable live Gemini responses:

### Production (Vercel)

Add these in **Vercel -> Project Settings -> Environment Variables**:

- `GEMINI_API_KEY` — primary Google AI Studio API key
- `GEMINI_API_KEY_2`, `GEMINI_API_KEY_3`, `GEMINI_API_KEY_4` (optional) — backup keys rotated automatically if an earlier key returns `429`, `401`, or `403`
- `GEMINI_API_KEYS` (optional) — comma-separated list of keys if you prefer a single variable

### Local development

`npm run dev` runs Vite alone and does not serve the Vercel serverless function at `/api/chat`. You have two options locally:

1. **Direct client fallback (quickest):** Create `app/.env.local` (gitignored) with:
   ```env
   VITE_GEMINI_API_KEY=your_gemini_api_key_here
   ```
   Restart `npm run dev` after saving.
2. **Full serverless `/api/chat` locally:** Run `npx vercel dev` inside `app/` with `GEMINI_API_KEY` in `app/.env.local`.

## Running locally

```bash
# From repo root
npm run dev

# Or inside app/
cd app
npm run dev
```

Open `http://localhost:5173`.

## Default camouflage codes

When testing the Quick Notes disguise (`/?app=notes` or after clicking **Hide in Notes**):

- `9262` — unlocks the private Haraya dashboard when typed into the Quick Notes search bar.
- `9999` — triggers the temporary fake system-error lockout screen (default 4 hours).
- `home`, `exit`, `landing`, or `haraya` (or triple-tapping the Quick Notes icon) — returns to the landing page.

You can customize both codes and the lockout duration (1, 4, 12, or 24 hours) inside the dashboard under **Security**.

## Running tests

```bash
# Run the full Vitest suite once
npm test

# Watch mode (from app/)
cd app
npx vitest

# Run a single test file
npx vitest run src/test/chat-api.test.jsx
```

Current test suites in `app/src/test/`:

- `ai-triage.test.jsx` — PII sanitization and offline legal/crisis rule matching
- `chat-api.test.jsx` — `/api/chat` handler, history passing, key rotation on `429`, and safety-filter fallback
- `triage-wizard.test.jsx` — guide tabs, quick prompt chips, and multi-turn chat UI
- `offline-online-transitions.test.jsx` — Quick Notes persistence and AI fallback switching across offline/online changes
- `notes-camouflage.test.jsx` — Notes disguise creation, editing, and secret code interception
- `evidence-locker-edge-cases.test.jsx` — empty state, localStorage recovery, integrity checks, and search
- `evidence-photo-upload.test.jsx` — attachment upload, SHA-256 hash display, and verification
- `vault-backup-encryption.test.jsx` — AES-256-GCM `.haraya` export, wrong-passcode rejection, and restore
- `sos-multichannel.test.jsx` — multi-contact SMS, Messenger, Viber, WhatsApp, and 911 fallback
- `i18n-localization.test.jsx` — key parity and rendering across `en`, `tl`, `ceb`, and `ilo`

## Building for production

```bash
npm run build
npm run preview
```

Production files are written to `app/dist/`, including the Workbox-generated service worker (`app/dist/sw.js` and `app/dist/workbox-*.js`) configured in `app/vite.config.js`.

## Deploying on Vercel

Push to `main` (if your repository is connected to Vercel) or deploy with the Vercel CLI:

```bash
npm i -g vercel
vercel --prod
```

`vercel.json` builds `app/` into `app/dist` and routes `/api/:path*` to `app/api/` while serving `index.html` for client routes.

### Installing as a PWA

1. Open the deployed site over HTTPS in Chrome (Android) or Safari (iOS).
2. On Android Chrome, open the browser menu and tap **Install app** or **Add to Home screen**.
3. On iOS Safari, tap **Share** -> **Add to Home Screen**.
4. The app installs with a **Notes** icon and opens directly into Quick Notes (`/?app=notes`).

## Project layout

```text
haraya/
├── app/
│   ├── api/
│   │   └── chat.js                 # Vercel serverless Gemini endpoint with key rotation & fallbacks
│   ├── public/                     # Static icons & manifest.json (Notes disguise)
│   ├── src/
│   │   ├── components/
│   │   │   ├── Camouflage/         # NotesCamouflageView, LockoutScreen
│   │   │   ├── Dashboard/          # UserDashboard, DashboardHeader, SecuritySettingsModal
│   │   │   ├── Directory/          # HotlineList & BPO guide
│   │   │   ├── EvidenceLocker/     # LockerView & vault export/restore modals
│   │   │   ├── Landing/            # LandingPage, ToolsCarousel
│   │   │   ├── Layout/             # Header, BottomNav
│   │   │   ├── Onboarding/         # SetupModal
│   │   │   ├── SafetyPlan/         # GoBagChecklist
│   │   │   ├── SmartTriage/        # TriageWizard (guide + AI chat)
│   │   │   ├── SOS/                # SosModal, ContactsModal
│   │   │   └── common/             # CustomSelect, HirayaIcon, LanguageDropdown, QuickEscapeBtn
│   │   ├── data/                   # philippineData.js (hotlines & statutes)
│   │   ├── domain/
│   │   │   ├── ai/                 # ai-triage.service.js
│   │   │   ├── contacts/           # contacts.service.js
│   │   │   ├── crypto/             # crypto.service.js, pin.service.js
│   │   │   ├── evidence/           # evidence-storage.service.js, vault-backup.service.js
│   │   │   ├── i18n/               # language-context.jsx
│   │   │   └── pii/                # client-sanitizer.js
│   │   ├── locales/                # en.json, tl.json, ceb.json, ilo.json
│   │   ├── test/                   # Vitest test suites
│   │   ├── App.jsx
│   │   ├── main.jsx                # Mounts React app & registers /sw.js
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js              # Vite + VitePWA (Workbox) config
├── package.json                    # Root wrapper scripts
├── vercel.json                     # Monorepo Vercel config
├── README.md
└── INSTRUCTIONS.md
```

## Updating translations

All UI copy lives in four files under `app/src/locales/`: `en.json`, `tl.json`, `ceb.json`, and `ilo.json`.

When adding or renaming a key, update all four files so they keep the exact same key structure, then verify with:

```bash
cd app
npx vitest run src/test/i18n-localization.test.jsx
```
