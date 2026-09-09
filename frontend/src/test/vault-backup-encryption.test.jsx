import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { VaultBackupService } from '../domain/evidence/vault-backup.service';
import { CryptoService } from '../domain/crypto/crypto.service';
import LockerView from '../components/EvidenceLocker/LockerView';

describe('AES-256-GCM Encrypted Vault Backup & Restore System', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  const sampleEvidenceItems = [
    {
      id: 'ev-vault-1',
      title: 'Harassment & Death Threats Screenshot',
      type: 'IMAGE',
      incidentDate: '2026-09-08 08:30',
      timestamp: '2026-09-08 08:35',
      perpetrator: 'Suspect John Doe (@johndoe_ph)',
      platform: 'Viber Chat',
      notes: 'Suspect threatened violence if I report to the authorities.',
      fileData: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      fileName: 'threat_viber_screenshot.png',
      size: '142.5 KB',
      sha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
      verified: true
    },
    {
      id: 'ev-vault-2',
      title: 'Recorded Phone Call Threat',
      type: 'AUDIO',
      incidentDate: '2026-09-08 09:15',
      timestamp: '2026-09-08 09:20',
      perpetrator: 'Suspect John Doe',
      platform: 'Phone Call',
      notes: 'Voice call recorded with suspect demanding money.',
      fileData: 'data:audio/webm;base64,GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKHgQRChYECGFOAZwE=',
      fileName: 'voice_call_recording.webm',
      size: '320.1 KB',
      sha256: '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
      verified: true
    }
  ];

  /* ------------------------------------------------------------------
   * 1. Cryptographic Vault Service Tests
   * ------------------------------------------------------------------ */
  describe('VaultBackupService Core Cryptography', () => {
    it('validates PIN requirements before encrypting', async () => {
      await expect(VaultBackupService.createEncryptedVault(sampleEvidenceItems, ''))
        .rejects.toThrow(/passcode must be at least 4 characters/i);

      await expect(VaultBackupService.createEncryptedVault(sampleEvidenceItems, '123'))
        .rejects.toThrow(/passcode must be at least 4 characters/i);
    });

    it('rejects exporting empty evidence list', async () => {
      await expect(VaultBackupService.createEncryptedVault([], '1234'))
        .rejects.toThrow(/No evidence items to export/i);
    });

    it('creates an encrypted .haraya envelope where plaintext is completely scrambled', async () => {
      const pin = 'safeVaultPin2026';
      const encryptedJson = await VaultBackupService.createEncryptedVault(sampleEvidenceItems, pin);

      expect(typeof encryptedJson).toBe('string');
      const envelope = JSON.parse(encryptedJson);

      expect(envelope.format).toBe('HARAYA_ENCRYPTED_VAULT_V2');
      expect(envelope.algorithm).toBe('AES-256-GCM');
      expect(envelope.salt).toBeDefined();
      expect(envelope.iv).toBeDefined();
      expect(envelope.ciphertext).toBeDefined();
      expect(Array.isArray(envelope.ciphertext)).toBe(true);

      // Verify that sensitive keywords, names, and images DO NOT exist in raw plaintext
      expect(encryptedJson).not.toContain('Suspect John Doe');
      expect(encryptedJson).not.toContain('threat_viber_screenshot.png');
      expect(encryptedJson).not.toContain('threatened violence');
      expect(encryptedJson).not.toContain('data:image/png');
    });

    it('rejects decryption when an incorrect PIN is entered', async () => {
      const correctPin = 'superSecretPin123';
      const wrongPin = 'incorrectPin999';

      const encryptedJson = await VaultBackupService.createEncryptedVault(sampleEvidenceItems, correctPin);

      await expect(VaultBackupService.decryptAndRestoreVault(encryptedJson, wrongPin))
        .rejects.toThrow(/Decryption failed\. Incorrect passcode or corrupted vault file\./i);
    });

    it('successfully decrypts and restores full records, images, and audio with the correct PIN', async () => {
      const secretPin = 'mySafePin2026';
      const encryptedJson = await VaultBackupService.createEncryptedVault(sampleEvidenceItems, secretPin);

      const restoredItems = await VaultBackupService.decryptAndRestoreVault(encryptedJson, secretPin);

      expect(restoredItems.length).toBe(2);

      // Verify item 1 (Image)
      expect(restoredItems[0].title).toBe('Harassment & Death Threats Screenshot');
      expect(restoredItems[0].perpetrator).toBe('Suspect John Doe (@johndoe_ph)');
      expect(restoredItems[0].fileData).toBe(sampleEvidenceItems[0].fileData);
      expect(restoredItems[0].sha256).toBe(sampleEvidenceItems[0].sha256);

      // Verify item 2 (Audio)
      expect(restoredItems[1].title).toBe('Recorded Phone Call Threat');
      expect(restoredItems[1].fileName).toBe('voice_call_recording.webm');
      expect(restoredItems[1].fileData).toBe(sampleEvidenceItems[1].fileData);
      expect(restoredItems[1].sha256).toBe(sampleEvidenceItems[1].sha256);
    });

    it('rejects corrupted or malformed vault files', async () => {
      await expect(VaultBackupService.decryptAndRestoreVault('invalid non-json text', '1234'))
        .rejects.toThrow(/Invalid vault file format/i);

      await expect(VaultBackupService.decryptAndRestoreVault(JSON.stringify({ some: 'data' }), '1234'))
        .rejects.toThrow(/Invalid vault structure/i);
    });
  });

  /* ------------------------------------------------------------------
   * 2. UI Integration in LockerView
   * ------------------------------------------------------------------ */
  describe('LockerView UI Vault Modals', () => {
    it('renders Download Safe Backup and Restore Backup buttons in header', () => {
      render(<LockerView onBack={vi.fn()} />);

      expect(screen.getAllByRole('button', { name: /Download Safe Backup/i }).length).toBeGreaterThanOrEqual(1);
      expect(screen.getByRole('button', { name: /Restore Backup/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Download Evidence Report/i })).toBeInTheDocument();
    });

    it('opens Download Safe Backup modal and handles export with PIN confirmation', async () => {
      localStorage.setItem('haraya_evidence_items_v2', JSON.stringify(sampleEvidenceItems));
      render(<LockerView onBack={vi.fn()} />);

      const backupBtn = screen.getAllByRole('button', { name: /Download Safe Backup/i })[0];
      fireEvent.click(backupBtn);

      // Verify modal opens
      expect(screen.getByRole('heading', { name: /Download Safe Backup/i })).toBeInTheDocument();
      expect(screen.getByText(/Private & Locked with Your Passcode/i)).toBeInTheDocument();

      // Enter PIN and confirmation
      const pinField = screen.getByPlaceholderText(/Enter at least 4 characters/i);
      const confirmPinField = screen.getByPlaceholderText(/Re-enter secret passcode/i);

      fireEvent.change(pinField, { target: { value: '8888' } });
      fireEvent.change(confirmPinField, { target: { value: '8888' } });

      const downloadVaultBtn = screen.getByRole('button', { name: /Download Safe Backup \(\.haraya\)/i });
      fireEvent.click(downloadVaultBtn);

      await waitFor(() => {
        expect(screen.getByText(/Safe Backup Downloaded/i)).toBeInTheDocument();
      });
    });

    it('opens Restore From Backup File modal and decrypts file', async () => {
      render(<LockerView onBack={vi.fn()} />);

      const restoreBtn = screen.getByRole('button', { name: /Restore Backup/i });
      fireEvent.click(restoreBtn);

      // Verify restore modal opens
      expect(screen.getByRole('heading', { name: /Restore From Backup File/i })).toBeInTheDocument();
      expect(screen.getByText(/Select Backup File \(\.haraya\) \*/i)).toBeInTheDocument();

      // Create encrypted vault package to feed into file input
      const pin = 'restoreSecretPin77';
      const encryptedJson = await VaultBackupService.createEncryptedVault(sampleEvidenceItems, pin);
      const file = new File([encryptedJson], 'my_backup.haraya', { type: 'application/octet-stream' });

      // Attach file
      const fileInput = document.getElementById('restore-vault-file-input');
      Object.defineProperty(fileInput, 'files', {
        value: [file],
        configurable: true
      });
      fireEvent.change(fileInput);

      // Enter PIN
      const pinInput = screen.getByPlaceholderText(/Enter secret passcode/i);
      fireEvent.change(pinInput, { target: { value: pin } });

      // Submit restore
      const submitRestoreBtn = screen.getByRole('button', { name: /Unlock & Restore Records/i });
      fireEvent.click(submitRestoreBtn);

      await waitFor(() => {
        expect(screen.getByText(/Backup Restored Successfully/i)).toBeInTheDocument();
      });

      // Dismiss dialog and check restored records in view
      const viewEvidenceBtn = screen.getByRole('button', { name: /View Evidence/i });
      fireEvent.click(viewEvidenceBtn);

      expect(screen.getByText('Harassment & Death Threats Screenshot')).toBeInTheDocument();
      expect(screen.getByText('Recorded Phone Call Threat')).toBeInTheDocument();
    });

    it('allows downloading original file attachment from item inspector', async () => {
      localStorage.setItem('haraya_evidence_items_v2', JSON.stringify(sampleEvidenceItems));
      render(<LockerView onBack={vi.fn()} />);

      const card = screen.getByText('Harassment & Death Threats Screenshot');
      fireEvent.click(card);

      // Verify inspector modal opens
      expect(screen.getByRole('heading', { name: /Evidence Record Details/i })).toBeInTheDocument();

      // Verify "Download Original File" button exists
      const downloadOriginalBtn = screen.getByRole('button', { name: /Download Original File/i });
      expect(downloadOriginalBtn).toBeInTheDocument();
    });
  });
});
