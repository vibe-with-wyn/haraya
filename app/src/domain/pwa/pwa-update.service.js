// PWA Service Worker Registration & Dual-Signal Update Watcher
// Combines SW lifecycle detection (waiting/installing/updatefound/controllerchange)
// with a /version.json probe so updates are detected reliably on desktop, Android, and iOS PWAs.

const getCurrentBuildId = () => {
  if (typeof __HARAYA_APP_BUILD_ID__ !== 'undefined') {
    return __HARAYA_APP_BUILD_ID__;
  }
  return 'dev';
};

export async function registerServiceWorker() {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }
  try {
    // updateViaCache: 'none' ensures browsers always fetch a fresh sw.js on update checks
    return await navigator.serviceWorker.register('/sw.js', {
      scope: '/',
      updateViaCache: 'none'
    });
  } catch (error) {
    console.warn('Haraya PWA ServiceWorker registration failed:', error);
    return null;
  }
}

export function watchServiceWorkerUpdates(onUpdateReady, options = {}) {
  if (typeof window === 'undefined') return () => {};

  const currentBuildId = options.buildId ?? getCurrentBuildId();
  const reloadFn = options.reload ?? (() => window.location.reload());
  const checkIntervalMs = options.checkIntervalMs ?? 2 * 1000;
  const periodicCheckMs = options.periodicCheckMs ?? 5 * 60 * 1000;
  const initialDelayMs = options.initialDelayMs ?? 1500;

  let reloading = false;
  let notified = false;
  let lastCheckAt = 0;
  let registration = null;
  let active = true;

  const triggerReloadOnce = () => {
    if (reloading) return;
    reloading = true;
    reloadFn();
  };

  const applyPendingUpdate = () => {
    const waiting = registration?.waiting;
    if (waiting) {
      waiting.postMessage({ type: 'SKIP_WAITING' });
      // Fallback for iOS standalone WebKit if controllerchange is delayed or missed
      window.setTimeout(triggerReloadOnce, 1200);
      return;
    }

    // No waiting SW (e.g. detected via /version.json on iOS or non-SW context): clear caches and reload
    if ('caches' in window && window.caches) {
      void window.caches
        .keys()
        .then((keys) =>
          Promise.all(
            keys
              .filter((k) => k.startsWith('workbox-precache') || k.startsWith('haraya-pwa'))
              .map((k) => window.caches.delete(k))
          )
        )
        .catch(() => {})
        .finally(triggerReloadOnce);
    } else {
      triggerReloadOnce();
    }
  };

  const notifyOnce = () => {
    if (!active || notified) return;
    notified = true;
    onUpdateReady(applyPendingUpdate);
  };

  const watchInstallingWorker = (worker) => {
    if (!worker) return;
    worker.addEventListener('statechange', () => {
      if (worker.state === 'installed' && navigator.serviceWorker?.controller) {
        notifyOnce();
      }
    });
  };

  const handleUpdateFound = () => {
    watchInstallingWorker(registration?.installing);
  };

  const probeVersionManifest = async () => {
    if (!active || notified || !navigator.onLine || currentBuildId === 'dev') return;
    try {
      const res = await fetch(`/version.json?_=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json().catch(() => null);
      if (data?.buildId && data.buildId !== currentBuildId) {
        // Kick SW update in background and notify immediately (works even when iOS throttles sw.js checks)
        void registration?.update?.().catch(() => {});
        notifyOnce();
      }
    } catch {
      // Offline or transient network glitch: ignore quietly
    }
  };

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('controllerchange', triggerReloadOnce);

    void registerServiceWorker().then((reg) => {
      if (!active || !reg) return;
      registration = reg;

      // Catch already-waiting OR already-installing workers
      if (reg.waiting && navigator.serviceWorker.controller) {
        notifyOnce();
      }
      if (reg.installing) {
        watchInstallingWorker(reg.installing);
      }

      reg.addEventListener?.('updatefound', handleUpdateFound);
      void reg.update?.().catch(() => {});
    });
  }

  const checkForUpdate = (force = false) => {
    if (!active || notified || document.visibilityState === 'hidden') return;
    const now = Date.now();
    if (!force && now - lastCheckAt < checkIntervalMs) return;
    lastCheckAt = now;
    if (registration) {
      void registration.update?.().catch(() => {});
    }
    void probeVersionManifest();
  };

  const handleVisibilityChange = () => checkForUpdate();
  const handleFocus = () => checkForUpdate();
  const handleOnline = () => checkForUpdate();
  const handlePageShow = (event) => {
    // Always re-check when iOS Safari/PWA restores a page from BFCache (persisted === true)
    checkForUpdate(event.persisted === true);
  };

  // Initial /version.json check shortly after boot (deferred so it never competes with LCP)
  const initialTimer = window.setTimeout(() => {
    if (lastCheckAt === 0) {
      checkForUpdate(true);
    }
  }, initialDelayMs);

  const periodicTimer = window.setInterval(() => {
    if (document.visibilityState === 'visible' && navigator.onLine) {
      checkForUpdate();
    }
  }, periodicCheckMs);

  // Cover all resume events across iOS Home Screen PWA (pageshow/focus), Android PWA, and Desktop
  document.addEventListener('visibilitychange', handleVisibilityChange);
  window.addEventListener('focus', handleFocus);
  window.addEventListener('pageshow', handlePageShow);
  window.addEventListener('online', handleOnline);

  return () => {
    active = false;
    window.clearTimeout(initialTimer);
    window.clearInterval(periodicTimer);
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.removeEventListener('controllerchange', triggerReloadOnce);
    }
    registration?.removeEventListener?.('updatefound', handleUpdateFound);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    window.removeEventListener('focus', handleFocus);
    window.removeEventListener('pageshow', handlePageShow);
    window.removeEventListener('online', handleOnline);
  };
}
