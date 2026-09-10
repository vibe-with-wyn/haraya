import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import TriageWizard from '../components/SmartTriage/TriageWizard';

// Mock AiTriageService to avoid real network call
vi.mock('../domain/ai/ai-triage.service', () => ({
  AiTriageService: {
    askLegalAssistant: vi.fn().mockResolvedValue({
      reply: 'Sample legal advice under RA 9262',
      actions: [
        { label: 'Save Proof to Locker', tab: 'evidence', variant: 'primary' }
      ],
      source: 'local-offline-rules',
      isOffline: true,
      lawBadge: 'RA 9262'
    })
  }
}));

describe('TriageWizard Component', () => {
  it('renders Step-by-Step Guide tab without crashing', () => {
    render(<TriageWizard language="en" onBack={() => {}} onNavigate={() => {}} />);
    expect(screen.getByText(/Step-by-Step Guide/i)).toBeInTheDocument();
    expect(screen.getByText(/Threats to Post Private Photos or Blackmail/i)).toBeInTheDocument();
  });

  it('switches to Ask Questions tab and displays quick prompt chips', async () => {
    render(<TriageWizard language="en" onBack={() => {}} onNavigate={() => {}} />);
    
    // Switch to Ask Questions tab
    const chatTabBtn = screen.getByRole('button', { name: /Ask Questions/i });
    fireEvent.click(chatTabBtn);

    // Verify chips render without ReferenceError
    expect(screen.getByText(/Common Questions/i)).toBeInTheDocument();
    expect(screen.getByText(/Sextortion \/ Leaked Photos/i)).toBeInTheDocument();
    expect(screen.getByText(/BPO Protection Order/i)).toBeInTheDocument();
    expect(screen.getByText(/Child Support \/ Sustento/i)).toBeInTheDocument();
    expect(screen.getByText(/Online Harassment \/ Doxxing/i)).toBeInTheDocument();
  });

  it('clicking a quick prompt chip triggers message send', async () => {
    render(<TriageWizard language="en" onBack={() => {}} onNavigate={() => {}} />);
    
    // Switch to chat tab
    fireEvent.click(screen.getByRole('button', { name: /Ask Questions/i }));

    // Click Sextortion chip
    const chipBtn = screen.getByText(/Sextortion \/ Leaked Photos/i);
    fireEvent.click(chipBtn);

    await waitFor(() => {
      expect(screen.getByText(/Sample legal advice under RA 9262/i)).toBeInTheDocument();
    });
  });

  it('sends follow-up questions with conversation history context', async () => {
    const { AiTriageService } = await import('../domain/ai/ai-triage.service');
    const askSpy = vi.spyOn(AiTriageService, 'askLegalAssistant');
    askSpy.mockResolvedValueOnce({
      reply: 'First reply: You are safe here.',
      actions: [{ label: 'Call PNP Emergency (177)', href: 'tel:177' }]
    }).mockResolvedValueOnce({
      reply: 'Second reply: For threats, immediately call 911 or get a BPO under RA 9262.',
      actions: [{ label: 'Save Proof to Locker', tab: 'evidence' }]
    });

    render(<TriageWizard language="en" onBack={() => {}} onNavigate={() => {}} />);

    // Switch to chat tab
    fireEvent.click(screen.getByRole('button', { name: /Ask Questions/i }));

    const input = screen.getByPlaceholderText(/Ask a question/i);
    const sendBtn = screen.getByRole('button', { name: /Send message/i });

    // Turn 1: "help"
    fireEvent.change(input, { target: { value: 'help' } });
    fireEvent.click(sendBtn);

    await waitFor(() => {
      expect(screen.getByText(/First reply: You are safe here/i)).toBeInTheDocument();
    });

    // Turn 2: "what should i do im being threatened"
    fireEvent.change(input, { target: { value: 'what should i do im being threatened' } });
    fireEvent.click(sendBtn);

    await waitFor(() => {
      expect(screen.getByText(/Second reply: For threats, immediately call 911/i)).toBeInTheDocument();
    });

    // Verify askLegalAssistant was called twice, and second call received the prior history
    expect(askSpy).toHaveBeenCalledTimes(2);
    const secondCallArgs = askSpy.mock.calls[1];
    expect(secondCallArgs[0]).toBe('what should i do im being threatened');
    expect(secondCallArgs[2]).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ role: 'user', text: 'help' }),
        expect.objectContaining({ role: 'model', text: 'First reply: You are safe here.' })
      ])
    );
  });
});
