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
});
