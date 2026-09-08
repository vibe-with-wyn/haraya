import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import LockerView from '../components/EvidenceLocker/LockerView';
import { CryptoService } from '../domain/crypto/crypto.service';

describe('Item 1: Photo / Screenshot Upload in Private Evidence Locker', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('calculates valid SHA-256 digital fingerprint for image files and data', async () => {
    const fakeBase64Image = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const hash = await CryptoService.generateSha256Hash(fakeBase64Image);
    
    expect(hash).toBeDefined();
    expect(typeof hash).toBe('string');
    expect(hash.length).toBe(64); // Standard SHA-256 hex string length
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
  });

  it('uploads a photo, saves metadata, displays security code on card, and verifies authentic file integrity', async () => {
    render(<LockerView onBack={vi.fn()} />);

    // 1. Open the "Add New Evidence" modal
    const openAddModalBtn = screen.getByRole('button', { name: /Add New Evidence/i });
    fireEvent.click(openAddModalBtn);

    // Verify modal header is visible
    expect(screen.getByRole('heading', { name: /Add New Evidence Record/i })).toBeInTheDocument();

    // 2. Select / Upload a Photo file
    const file = new File(['dummy-image-content'], 'harassment_screenshot.png', { type: 'image/png' });
    const fileInput = document.getElementById('evidence-file-input');
    expect(fileInput).toBeInTheDocument();

    // Simulate file selection
    fireEvent.change(fileInput, { target: { files: [file] } });

    // 3. Fill in incident metadata
    const titleInput = screen.getByPlaceholderText(/e\.g\. Threat Messages on Messenger/i);
    fireEvent.change(titleInput, { target: { value: 'Harassment & Blackmail Photos' } });

    const perpInput = screen.getByPlaceholderText(/Name, username, or phone number/i);
    fireEvent.change(perpInput, { target: { value: 'Alex Santos (@alex_santos23)' } });

    const platformInput = screen.getByPlaceholderText(/Facebook Messenger, Viber/i);
    fireEvent.change(platformInput, { target: { value: 'Viber Chat' } });

    const statementInput = screen.getByPlaceholderText(/Describe what happened/i);
    fireEvent.change(statementInput, { target: { value: 'Suspect threatened to circulate edited photos unless 5,000 PHP was sent.' } });

    // 4. Submit and save record to locker
    const saveBtn = screen.getByRole('button', { name: /Save Evidence Record/i });
    fireEvent.click(saveBtn);

    // 5. Verify the new evidence card is displayed in the list with all metadata
    await waitFor(() => {
      expect(screen.getByText('Harassment & Blackmail Photos')).toBeInTheDocument();
    });

    expect(screen.getByText(/Alex Santos \(@alex_santos23\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Viber Chat/i)).toBeInTheDocument();
    expect(screen.getByText(/Suspect threatened to circulate edited photos/i)).toBeInTheDocument();

    // Verify Security Code (SHA-256 fingerprint) is displayed on card
    const securityCodeLabels = screen.getAllByText(/Security Code:/i);
    expect(securityCodeLabels.length).toBeGreaterThan(0);

    // 6. Click the newly created item card to open Inspector Modal
    const newCard = screen.getByText('Harassment & Blackmail Photos');
    fireEvent.click(newCard);

    // Inspector modal should open
    expect(screen.getByText(/Evidence Record Details/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Alex Santos \(@alex_santos23\)/i).length).toBeGreaterThan(0);

    // 7. Verify "Check File Authenticity" button works
    const verifyBtn = screen.getByRole('button', { name: /Check File Authenticity/i });
    expect(verifyBtn).toBeInTheDocument();
    fireEvent.click(verifyBtn);

    // Verify success banner appears
    await waitFor(() => {
      expect(screen.getByText(/✓ Verified Authentic: This record is original and has not been modified\./i)).toBeInTheDocument();
    });
  });
});
