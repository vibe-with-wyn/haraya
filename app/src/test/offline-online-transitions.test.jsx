import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import NotesCamouflageView from '../components/Camouflage/NotesCamouflageView';
import { AiTriageService } from '../domain/ai/ai-triage.service';

describe('Offline <-> Online Transitions & Worst-Case Scenarios', () => {
  const originalOnLineDescriptor = Object.getOwnPropertyDescriptor(Navigator.prototype, 'onLine');

  const setOnlineState = (isOnline) => {
    Object.defineProperty(window.navigator, 'onLine', {
      configurable: true,
      get: () => isOnline
    });
    window.dispatchEvent(new Event(isOnline ? 'online' : 'offline'));
  };

  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    setOnlineState(true);
  });

  afterEach(() => {
    cleanup();
    if (originalOnLineDescriptor) {
      Object.defineProperty(Navigator.prototype, 'onLine', originalOnLineDescriptor);
    }
  });

  it('Quick Notes: note created while offline persists after reconnecting online', () => {
    setOnlineState(false);

    const { unmount } = render(<NotesCamouflageView />);

    fireEvent.click(screen.getByRole('button', { name: /New Note/i }));
    fireEvent.click(screen.getByRole('button', { name: /Plain Text/i }));
    fireEvent.change(screen.getByPlaceholderText('Title...'), {
      target: { value: 'Offline Emergency Note' }
    });
    fireEvent.change(screen.getByPlaceholderText('Write your note here...'), {
      target: { value: 'Saved while completely offline.' }
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(screen.getByText('Offline Emergency Note')).toBeInTheDocument();

    // Reconnect online and remount app
    setOnlineState(true);
    unmount();
    render(<NotesCamouflageView />);

    expect(screen.getByText('Offline Emergency Note')).toBeInTheDocument();
    expect(screen.getByText('Saved while completely offline.')).toBeInTheDocument();
  });

  it('Quick Notes: note created while online remains intact when internet is lost', () => {
    setOnlineState(true);

    const { unmount } = render(<NotesCamouflageView />);

    fireEvent.click(screen.getByRole('button', { name: /New Note/i }));
    fireEvent.click(screen.getByRole('button', { name: /Plain Text/i }));
    fireEvent.change(screen.getByPlaceholderText('Title...'), {
      target: { value: 'Online Note Before Drop' }
    });
    fireEvent.change(screen.getByPlaceholderText('Write your note here...'), {
      target: { value: 'Created online, still here offline.' }
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    // Lose internet mid-session and remount offline
    setOnlineState(false);
    unmount();
    render(<NotesCamouflageView />);

    expect(screen.getByText('Online Note Before Drop')).toBeInTheDocument();
    expect(screen.getByText('Created online, still here offline.')).toBeInTheDocument();
  });

  it('AI Chatbot: uses offline fallback when offline, then switches back to Gemini online on reconnect', async () => {
    setOnlineState(false);
    const fetchSpy = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        reply: 'Online Gemini response after reconnection.',
        actions: [{ label: 'Save Proof to Locker', tab: 'evidence' }],
        source: 'gemini-online'
      })
    });
    globalThis.fetch = fetchSpy;

    const offlineRes = await AiTriageService.askLegalAssistant('Someone is threatening to leak my photo', 'en');
    expect(offlineRes.isOffline).toBe(true);
    expect(offlineRes.source).toBe('local-offline-rules');
    expect(fetchSpy).not.toHaveBeenCalled();

    // Reconnect
    setOnlineState(true);
    const onlineRes = await AiTriageService.askLegalAssistant('Someone is threatening to leak my photo', 'en');
    expect(onlineRes.isOffline).toBe(false);
    expect(onlineRes.source).toBe('gemini-online');
    expect(onlineRes.reply).toBe('Online Gemini response after reconnection.');
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it('AI Chatbot: recovers cleanly to offline fallback if internet drops mid-request while online', async () => {
    setOnlineState(true);
    globalThis.fetch = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));

    const res = await AiTriageService.askLegalAssistant('He has a knife outside my door', 'en');
    expect(res.isOffline).toBe(true);
    expect(res.source).toBe('local-offline-rules');
    expect(res.reply).toContain('911');
  });
});
