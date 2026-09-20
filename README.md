# 🛡️ Haraya

> **A private, secure safety app for survivors of violence, blackmail, and abuse in the Philippines**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-18.3.1-61DAFB?logo=react)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4.2-646CFF?logo=vite)](https://vitejs.dev/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

Haraya is a privacy-first Progressive Web App (PWA) designed to help survivors of violence against women and children (VAWC), online sexual exploitation, blackmail, and domestic abuse in the Philippines. The app provides critical safety tools, legal resources, and emergency features—all disguised as a simple notes app to protect user privacy.

---

## 📋 Table of Contents

- [Features](#-features)
- [Screenshots](#-screenshots)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Development](#development)
  - [Testing](#testing)
  - [Building for Production](#building-for-production)
- [Project Structure](#-project-structure)
- [Key Components](#-key-components)
- [Internationalization](#-internationalization)
- [Privacy & Security](#-privacy--security)
- [Deployment](#-deployment)
- [Contributing](#-contributing)
- [License](#-license)
- [Contact & Support](#-contact--support)

---

## ✨ Features

### 🚨 Emergency Tools
- **One-Tap SOS**: Instantly send GPS location and distress messages via SMS, Viber, Messenger, or WhatsApp to trusted contacts
- **911 Quick Call**: Direct emergency hotline access to PNP, DSWD, Women's Crisis Hotline
- **Quick Escape Button**: Immediate redirect to Google.com for safety
- **Multi-Channel Alerts**: Support for cellular, Viber, WhatsApp, Facebook Messenger

### 🔒 Privacy & Camouflage
- **Notes Disguise Mode**: App appears as a simple notes/checklist app when opened as PWA
- **PIN Protection**: Secure authentication with 6-digit PIN
- **Failed Attempt Lockout**: Automatic 30-second lockout after 3 failed PIN attempts
- **Stealth Navigation**: No revealing URL parameters or browser history trails
- **Private Evidence Storage**: Encrypted local storage using IndexedDB with Web Crypto API

### 📱 Core Safety Features
- **Smart Triage Wizard**: AI-powered guidance for different abuse scenarios (domestic violence, online blackmail, stalking)
- **Evidence Locker**: Secure storage for screenshots, photos, audio, messages with timestamps and metadata
- **Emergency Go-Bag Checklist**: Customizable checklist of essential items for emergency evacuation
- **Philippine Legal Directory**: Comprehensive database of VAWC laws, RA 9262, Anti-Photo/Video Voyeurism Act
- **24/7 Hotline Directory**: Complete list of Philippine emergency hotlines with one-tap calling

### 🌏 Localization
- **Multi-language Support**: English, Tagalog (Filipino), Cebuano (Bisaya), Ilocano
- **Dynamic Translation**: Real-time language switching with full UI coverage
- **Cultural Context**: Content tailored for Philippine legal system and cultural norms

### 📊 Advanced Features
- **Offline-First**: Full functionality without internet connection
- **PWA Capabilities**: Installable on mobile and desktop, works offline
- **Responsive Design**: Optimized for mobile devices (320px - 2560px)
- **Dark Mode Support**: Automatic theme switching with user preference persistence
- **Export & Backup**: Encrypted vault backup with password protection

---

## 📸 Screenshots

> *Note: Add screenshots in a `/docs/screenshots` folder*

| Landing Page | Dashboard | Evidence Locker | SOS Emergency |
|:---:|:---:|:---:|:---:|
| ![Landing](docs/screenshots/landing.png) | ![Dashboard](docs/screenshots/dashboard.png) | ![Locker](docs/screenshots/locker.png) | ![SOS](docs/screenshots/sos.png) |

---

## 🛠️ Tech Stack

### Frontend
- **React 18.3.1** - UI library
- **Vite 5.4.2** - Build tool and dev server
- **Lucide React** - Icon library (Material Design-inspired)
- **Vanilla CSS** - Custom CSS with CSS variables for theming

### Storage & Crypto
- **IndexedDB (via idb)** - Client-side encrypted database
- **Web Crypto API** - PBKDF2 key derivation, AES-GCM encryption
- **localStorage/sessionStorage** - Settings and session management

### Testing
- **Vitest** - Unit and integration testing
- **Testing Library** - React component testing
- **jsdom** - DOM environment for Node.js

### Deployment
- **Vercel** - Serverless deployment platform
- **Service Workers** - Offline caching and PWA functionality

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** >= 18.0.0
- **npm** >= 9.0.0 (or **yarn** >= 1.22.0)
- Modern web browser (Chrome, Firefox, Safari, Edge)

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/haraya.git
cd haraya

# Install dependencies (monorepo structure)
npm install
cd app && npm install
```

### Development

```bash
# Start development server (from project root)
npm run dev

# Or from app directory
cd app
npm run dev
```

The app will be available at `http://localhost:5173`

**Development Features:**
- ⚡ Hot Module Replacement (HMR)
- 🔄 Auto-reload on file changes
- 🐛 Source maps enabled
- 📱 Mobile device testing via local network

### Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
cd app
npm run test -- --watch

# Run tests with coverage
npm run test -- --coverage
```

**Test Coverage Areas:**
- ✅ AI Triage decision logic
- ✅ Evidence Locker encryption/decryption
- ✅ Multi-language translation system
- ✅ SOS multi-channel messaging
- ✅ PIN authentication & lockout
- ✅ Notes camouflage mode
- ✅ Vault backup/restore

### Building for Production

```bash
# Build optimized production bundle
npm run build

# Preview production build locally
npm run preview
```

**Build Output:**
- Minified and tree-shaken JavaScript
- Optimized CSS with vendor prefixes
- Service worker for offline support
- PWA manifest for installability
- Output directory: `app/dist/`

---

## 📁 Project Structure

```
haraya/
├── app/                          # Main application directory
│   ├── public/                   # Static assets
│   │   ├── icon-192.png         # PWA icon (192x192)
│   │   ├── icon-512.png         # PWA icon (512x512)
│   │   ├── manifest.json        # PWA manifest
│   │   └── sw.js                # Service Worker
│   ├── src/
│   │   ├── components/          # React components
│   │   │   ├── Camouflage/     # Notes disguise mode
│   │   │   │   ├── NotesCamouflageView.jsx
│   │   │   │   └── LockoutScreen.jsx
│   │   │   ├── common/         # Reusable UI components
│   │   │   │   ├── CustomSelect.jsx
│   │   │   │   ├── HirayaIcon.jsx
│   │   │   │   ├── LanguageDropdown.jsx
│   │   │   │   └── QuickEscapeBtn.jsx
│   │   │   ├── Dashboard/      # Main dashboard
│   │   │   │   ├── UserDashboard.jsx
│   │   │   │   ├── DashboardHeader.jsx
│   │   │   │   └── SecuritySettingsModal.jsx
│   │   │   ├── Directory/      # Hotline directory
│   │   │   │   └── HotlineList.jsx
│   │   │   ├── EvidenceLocker/ # Secure evidence storage
│   │   │   │   └── LockerView.jsx
│   │   │   ├── Landing/        # Public landing page
│   │   │   │   ├── LandingPage.jsx
│   │   │   │   └── ToolsCarousel.jsx
│   │   │   ├── Layout/         # App layout components
│   │   │   │   ├── Header.jsx
│   │   │   │   └── BottomNav.jsx
│   │   │   ├── Onboarding/     # First-time setup
│   │   │   │   └── SetupModal.jsx
│   │   │   ├── SafetyPlan/     # Go-bag checklist
│   │   │   │   └── GoBagChecklist.jsx
│   │   │   ├── SmartTriage/    # AI-guided help
│   │   │   │   └── TriageWizard.jsx
│   │   │   └── SOS/            # Emergency SOS
│   │   │       ├── SosModal.jsx
│   │   │       └── ContactsModal.jsx
│   │   ├── domain/             # Business logic
│   │   │   ├── ai/            # AI triage logic
│   │   │   │   └── ai-triage.service.js
│   │   │   ├── contacts/      # Contact management
│   │   │   │   └── contacts.service.js
│   │   │   ├── crypto/        # Encryption services
│   │   │   │   ├── crypto.service.js
│   │   │   │   └── pin.service.js
│   │   │   ├── evidence/      # Evidence storage
│   │   │   │   ├── evidence-storage.service.js
│   │   │   │   └── vault-backup.service.js
│   │   │   ├── i18n/          # Internationalization
│   │   │   │   └── language-context.jsx
│   │   │   ├── pii/           # PII sanitization
│   │   │   │   └── client-sanitizer.js
│   │   │   └── sos/           # SOS logic
│   │   ├── data/              # Static data
│   │   │   └── philippineData.js
│   │   ├── locales/           # Translation files
│   │   │   ├── en.json        # English
│   │   │   ├── tl.json        # Tagalog
│   │   │   ├── ceb.json       # Cebuano
│   │   │   └── ilo.json       # Ilocano
│   │   ├── test/              # Test files
│   │   │   ├── setup.js
│   │   │   ├── ai-triage.test.jsx
│   │   │   ├── evidence-locker-edge-cases.test.jsx
│   │   │   ├── i18n-localization.test.jsx
│   │   │   └── sos-multichannel.test.jsx
│   │   ├── App.jsx            # Root component
│   │   ├── main.jsx           # App entry point
│   │   └── index.css          # Global styles
│   ├── index.html             # HTML template
│   ├── package.json           # App dependencies
│   ├── vite.config.js         # Vite configuration
│   └── vercel.json            # Vercel config
├── api/                       # Serverless API functions (future)
├── package.json               # Monorepo root
├── vercel.json                # Vercel deployment config
└── README.md                  # This file
```

---

## 🧩 Key Components

### Authentication & Security

#### `PinService` (`src/domain/crypto/pin.service.js`)
Manages PIN-based authentication with PBKDF2 key derivation.

```javascript
// Set up new PIN
await PinService.setPin('123456');

// Verify PIN
const isValid = await PinService.verifyPin('123456');

// Check lockout status
const isLocked = PinService.isLockedOut();
```

#### `CryptoService` (`src/domain/crypto/crypto.service.js`)
Handles AES-GCM encryption for evidence storage.

```javascript
// Encrypt data
const encrypted = await CryptoService.encrypt(data, password);

// Decrypt data
const decrypted = await CryptoService.decrypt(encryptedData, password);
```

### Evidence Management

#### `EvidenceStorageService` (`src/domain/evidence/evidence-storage.service.js`)
IndexedDB-based encrypted evidence storage.

```javascript
// Save evidence
await EvidenceStorageService.saveEvidence({
  title: 'Threatening message',
  type: 'image',
  file: imageBlob,
  notes: 'Received on WhatsApp'
});

// Retrieve all evidence
const items = await EvidenceStorageService.getAllEvidence();
```

### Internationalization

#### `LanguageContext` (`src/domain/i18n/language-context.jsx`)
React context for multi-language support.

```javascript
const { t, language, setLanguage } = useTranslation();

// Translate text
const text = t('tools.sos.title', 'One-Tap Emergency SOS');

// With parameters
const text = t('tools.sos.progress', '{packed} of {total} items prepared', 
  { packed: 5, total: 10 }
);
```

### SOS Emergency

#### `ContactsService` (`src/domain/contacts/contacts.service.js`)
Multi-channel emergency contact management.

```javascript
// Build SMS URI for multiple recipients
const smsUri = ContactsService.buildSmsUri(contacts, message);

// Build messenger deep link
const messengerUri = ContactsService.buildMessengerUri(messengerHandle);
```

---

## 🌐 Internationalization

### Supported Languages

| Language | Code | Native Name | Coverage |
|----------|------|-------------|----------|
| English | `en` | English | 100% |
| Tagalog | `tl` | Filipino | 100% |
| Cebuano | `ceb` | Bisaya | 100% |
| Ilocano | `ilo` | Ilokano | 100% |

### Translation Files

All translations are stored in `src/locales/*.json` with nested keys:

```json
{
  "landing": {
    "heroTitle": "A Quiet, Private Helper on Your Phone...",
    "heroSubtitle": "If someone is threatening..."
  },
  "tools": {
    "sos": {
      "title": "One-Tap Emergency SOS",
      "sendSmsToAll": "Send SOS SMS to All Contacts ({count})"
    }
  }
}
```

### Adding New Translations

1. Add key to `src/locales/en.json` (source of truth)
2. Translate to `tl.json`, `ceb.json`, `ilo.json`
3. Use in components: `t('your.key.path', 'Fallback text')`

---

## 🔐 Privacy & Security

### Security Features

- ✅ **Client-Side Encryption**: All sensitive data encrypted using AES-GCM with Web Crypto API
- ✅ **PBKDF2 Key Derivation**: 100,000 iterations for PIN-to-key conversion
- ✅ **No Server Storage**: Evidence never leaves the device
- ✅ **No Analytics Tracking**: Zero third-party tracking scripts
- ✅ **No User Accounts**: No registration, email, or phone number required
- ✅ **Stealth Mode**: Disguised as notes app to prevent suspicion
- ✅ **Quick Escape**: Emergency exit to Google.com

### Privacy Considerations

**What is stored locally:**
- PIN hash (PBKDF2-derived, salted)
- Encrypted evidence (photos, audio, notes)
- Emergency contacts (encrypted)
- User preferences (language, theme)
- Safety checklist items

**What is NOT collected:**
- ❌ Personal identifying information
- ❌ Location history
- ❌ Usage analytics
- ❌ Crash reports
- ❌ Device identifiers

### Recommended Security Practices

1. **Enable PIN Protection** during first-time setup
2. **Use Strong PIN**: Avoid sequential numbers (123456)
3. **Regular Backups**: Export vault backup to secure cloud storage
4. **Clear Browser History** after each session
5. **Install as PWA**: Use "Add to Home Screen" for camouflage
6. **Delete Evidence** after reporting to authorities

---

## 🚢 Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy to production
vercel --prod
```

**Environment Setup:**
- No environment variables required
- Automatic HTTPS
- Global CDN distribution
- Serverless function support (for future API endpoints)

### Manual Deployment

```bash
# Build production bundle
npm run build

# Deploy dist/ folder to:
# - Netlify
# - GitHub Pages
# - Firebase Hosting
# - AWS S3 + CloudFront
```

### PWA Installation

Users can install Haraya as a Progressive Web App:

1. Open app in Chrome/Edge/Safari
2. Tap browser menu → "Add to Home Screen"
3. App appears as standalone icon
4. Opens as "Notes" app for privacy

---

## 🤝 Contributing

We welcome contributions from developers, translators, and domain experts!

### How to Contribute

1. **Fork the repository**
2. **Create a feature branch** (`git checkout -b feature/amazing-feature`)
3. **Commit your changes** (`git commit -m 'Add amazing feature'`)
4. **Push to the branch** (`git push origin feature/amazing-feature`)
5. **Open a Pull Request**

### Development Guidelines

- **Code Style**: Follow existing React/JSX conventions
- **Testing**: Add tests for new features (`*.test.jsx`)
- **Translation**: Update all 4 language files for UI changes
- **Accessibility**: Ensure WCAG 2.1 AA compliance
- **Mobile-First**: Test on mobile devices (320px viewport minimum)
- **Privacy**: Never add tracking or external API calls

### Areas for Contribution

- 🌍 **Translation**: Additional languages (Hiligaynon, Waray, Kapampangan)
- ♿ **Accessibility**: Screen reader support, keyboard navigation
- 🎨 **Design**: UI/UX improvements, iconography
- 🧪 **Testing**: Increase test coverage, E2E tests
- 📚 **Documentation**: User guides, video tutorials
- 🔒 **Security**: Security audits, vulnerability reports
- ⚖️ **Legal Content**: Updated Philippine laws and hotlines

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

```
MIT License

Copyright (c) 2024 Haraya Contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction...
```

---

## 📞 Contact & Support

### For Users (Survivors)

**🚨 Emergency Philippines Hotlines:**
- **PNP Emergency**: 911
- **PNP Women's Desk**: 177
- **DSWD Crisis Hotline**: 1-343 (DSWD)
- **Women's Crisis Hotline**: (02) 8734-4444

**Legal Resources:**
- [Philippine Commission on Women](https://pcw.gov.ph/)
- [DSWD VAWC Resources](https://www.dswd.gov.ph/)

### For Developers

**Project Links:**
- 🌐 Website: [haraya.app](https://haraya.app) *(if applicable)*
- 💬 GitHub Issues: [github.com/your-org/haraya/issues](https://github.com/your-org/haraya/issues)
- 📧 Email: dev@haraya.app *(if applicable)*
- 📖 Documentation: [docs.haraya.app](https://docs.haraya.app) *(if applicable)*

### Acknowledgments

Built with 💜 for survivors of violence in the Philippines.

**Special Thanks:**
- Philippine Commission on Women (PCW)
- Department of Social Welfare and Development (DSWD)
- Philippine National Police Women and Children Protection Center
- All open-source contributors and translators

---

## 🛣️ Roadmap

### Current Version (v1.0.0)
- ✅ Core safety tools (SOS, Evidence Locker, Triage)
- ✅ Multi-language support (4 languages)
- ✅ PWA with offline support
- ✅ PIN authentication
- ✅ Stealth/camouflage mode

### Upcoming Features (v1.1.0)
- 🔄 Cloud backup sync (encrypted, user-controlled)
- 🗣️ Voice-to-text evidence recording
- 📊 Timeline view for evidence
- 🤖 Enhanced AI triage with more scenarios
- 🔗 Direct integration with PNP e-report system

### Future Considerations (v2.0.0)
- 🌏 Regional language expansion (Hiligaynon, Waray, Bicolano)
- 🎥 Video evidence support with face blurring
- 🗂️ PDF export of evidence for legal proceedings
- 👥 Trusted contact verification via OTP
- 📱 Native mobile apps (iOS/Android) with biometric unlock

---

<div align="center">

**Remember: You are not alone. Help is available. Your safety matters.**

Made with ❤️ in the Philippines | [Report a Bug](https://github.com/your-org/haraya/issues) | [Request a Feature](https://github.com/your-org/haraya/issues)

</div>
