# Contributing to Haraya

Thanks for wanting to help improve Haraya. Because this app is built for people who may be in unsafe situations, every change needs to respect user privacy, offline reliability, and clear language.

For local setup, environment variables, and project layout, see [INSTRUCTIONS.md](./INSTRUCTIONS.md).

## Before you start

- Check existing issues and pull requests so you do not duplicate work.
- For larger features or architectural changes, open an issue first to discuss the approach.
- Keep pull requests focused on one fix or feature at a time.

## Development workflow

1. Fork the repository and create a branch from `main`:
   ```bash
   git checkout -b fix/short-description
   ```
2. Install dependencies inside `app/`:
   ```bash
   cd app
   npm install
   ```
3. Make your changes and run the full test suite and production build:
   ```bash
   npm test
   npm run build
   ```
4. Open a pull request against `main` with a clear summary of what changed and how you tested it.

## Project rules

- **Privacy first:** Never add analytics, third-party trackers, remote logging, or unencrypted cloud storage for user data. Notes, trusted contacts, and evidence stay local on the device.
- **No secrets in code:** Never commit API keys or `.env.local` files. Server keys belong in Vercel environment variables (`GEMINI_API_KEY`, `GEMINI_API_KEY_2..N`).
- **Keep offline mode working:** Core safety tools (One-Tap SOS, Quick Notes, Evidence Locker, Hotlines, Go-Bag Checklist, and offline triage rules) must still work when `navigator.onLine` is `false`.
- **Keep SOS fail-safe:** Changes to `SosModal`, `ContactsModal`, or `contacts.service.js` must preserve the `911` fallback when no trusted contacts are saved, handle denied/unavailable GPS gracefully, and pass `npx vitest run src/test/sos-multichannel.test.jsx`.
- **Protect stealth mode:** Anything shown inside `NotesCamouflageView` or `LockoutScreen` (including update prompts) must stay neutral and never reveal Haraya.
- **Keep all 4 locales in sync:** If you add or rename a key in `app/src/locales/en.json`, update `tl.json`, `ceb.json`, and `ilo.json` too, then verify with:
  ```bash
  cd app
  npx vitest run src/test/i18n-localization.test.jsx
  ```
- **Mobile-first UI:** Test layouts down to 320px width and verify long text wraps cleanly inside cards.
- **Verify Philippine legal & hotline info:** If you edit hotline numbers or Philippine legal steps (RA 9262, RA 9995, RA 10175, RA 11313, RA 10173, RA 7610), cite the official source in your PR description.

## Good areas to help with

- Testing and improving **One-Tap SOS** multi-channel links (SMS, Messenger, Viber, WhatsApp) and GPS handling across Android and iOS browsers.
- Reviewing or improving Tagalog, Cebuano (Bisaya), and Ilocano translations, or adding other Philippine languages.
- Accessibility improvements (keyboard navigation, screen-reader labels, contrast).
- Adding Vitest tests for edge cases and offline/online transitions.
- Verifying emergency hotlines and barangay/legal procedures against current Philippine guidelines.

## Reporting bugs and security issues

- For general bugs, open a GitHub issue with steps to reproduce, browser/device info, and whether you were online or offline.
- If you find a privacy or security issue (such as a camouflage leak, crypto flaw, or PII exposure), do not post exploit details publicly—contact the repository maintainer directly.
