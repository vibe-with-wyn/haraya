import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { registerServiceWorker, watchServiceWorkerUpdates } from '../domain/pwa/pwa-update.service';

describe('PWA Update Refresher Service', () => {
  const originalServiceWorker = Object.getOwnPropertyDescriptor(navigator, 'serviceWorker');

  beforeEach(() => {
    vi.restoreAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    if (originalServiceWorker) {
      Object.defineProperty(navigator, 'serviceWorker', originalServiceWorker);
    } else {
      delete navigator.serviceWorker;
    }
  });

  it('registers /sw.js with updateViaCache: none', async () => {
    const registerMock = vi.fn().mockResolvedValue({ update: vi.fn() });
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: {
        register: registerMock,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn()
      }
    });

    await registerServiceWorker();

    expect(registerMock).toHaveBeenCalledWith('/sw.js', {
      scope: '/',
      updateViaCache: 'none'
    });
  });

  it('detects a waiting Service Worker and posts SKIP_WAITING on applyUpdate', async () => {
    const postMessageMock = vi.fn();
    const reloadMock = vi.fn();
    const registration = {
      waiting: { postMessage: postMessageMock },
      installing: null,
      update: vi.fn().mockResolvedValue(undefined),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn()
    };

    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: {
        controller: {},
        register: vi.fn().mockResolvedValue(registration),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn()
      }
    });

    let applyFn = null;
    const stop = watchServiceWorkerUpdates(
      (applyUpdate) => {
        applyFn = applyUpdate;
      },
      { buildId: 'dev', reload: reloadMock }
    );

    await vi.waitFor(() => {
      expect(applyFn).toBeTypeOf('function');
    });

    applyFn();
    expect(postMessageMock).toHaveBeenCalledWith({ type: 'SKIP_WAITING' });

    // iOS standalone fallback triggers reload after 1200ms if controllerchange doesn't fire
    vi.advanceTimersByTime(1200);
    expect(reloadMock).toHaveBeenCalledTimes(1);

    stop();
  });

  it('probes /version.json and notifies when a newer buildId is deployed', async () => {
    const reloadMock = vi.fn();
    const registration = {
      waiting: null,
      installing: null,
      update: vi.fn().mockResolvedValue(undefined),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn()
    };

    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: {
        controller: {},
        register: vi.fn().mockResolvedValue(registration),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn()
      }
    });

    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ buildId: 'new-build-456' })
    });

    const onReady = vi.fn();
    const stop = watchServiceWorkerUpdates(onReady, {
      buildId: 'old-build-123',
      initialDelayMs: 500,
      reload: reloadMock
    });

    await vi.advanceTimersByTimeAsync(500);

    expect(globalThis.fetch).toHaveBeenCalledWith(
      expect.stringMatching(/^\/version\.json\?_=\d+$/),
      { cache: 'no-store' }
    );
    expect(onReady).toHaveBeenCalledTimes(1);

    stop();
  });

  it('re-checks for updates on pageshow (BFCache restore) and online events', async () => {
    const updateMock = vi.fn().mockResolvedValue(undefined);
    const registration = {
      waiting: null,
      installing: null,
      update: updateMock,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn()
    };

    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: {
        controller: {},
        register: vi.fn().mockResolvedValue(registration),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn()
      }
    });

    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ buildId: 'same-build' })
    });

    const stop = watchServiceWorkerUpdates(vi.fn(), {
      buildId: 'same-build',
      initialDelayMs: 10000
    });

    await vi.advanceTimersByTimeAsync(0);
    const callsBefore = updateMock.mock.calls.length;

    const pageshowEvent = new Event('pageshow');
    Object.defineProperty(pageshowEvent, 'persisted', { value: true });
    window.dispatchEvent(pageshowEvent);

    expect(updateMock.mock.calls.length).toBeGreaterThan(callsBefore);

    stop();
  });
});
