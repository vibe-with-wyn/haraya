import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import LockerView from '../components/EvidenceLocker/LockerView';
import { CryptoService } from '../domain/crypto/crypto.service';

describe('Private Evidence Locker Production & Edge-Case Test Suite', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  /* ------------------------------------------------------------------
   * 1. Empty State & Clean Startup
   * ------------------------------------------------------------------ */
  describe('Initial Clean State (Zero Mock/Sample Data)', () => {
    it('renders clean empty state with 0 items and Add Record CTA on first launch', () => {
      render(<LockerView onBack={vi.fn()} />);

      expect(screen.getByText('Private Evidence Locker')).toBeInTheDocument();
      expect(screen.getByText('Saved Evidence Records (0)')).toBeInTheDocument();
      expect(screen.getByText('No evidence records found.')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Add Your First Evidence Record/i })).toBeInTheDocument();
      
      // Ensure no mock/sample data appears
      expect(screen.queryByText(/Harassment & Threat Messages \(FB Messenger\)/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/Mark Reyes/i)).not.toBeInTheDocument();
    });

    it('gracefully recovers if localStorage contains corrupted/invalid JSON', () => {
      localStorage.setItem('haraya_evidence_items_v2', 'INVALID_JSON_CORRUPTED{{{');
      
      render(<LockerView onBack={vi.fn()} />);
      
      // Should not throw and render safely with 0 records
      expect(screen.getByText('Saved Evidence Records (0)')).toBeInTheDocument();
      expect(screen.getByText('No evidence records found.')).toBeInTheDocument();
    });
  });

  /* ------------------------------------------------------------------
   * 2. Evidence Creation (Written Statement & Photo Upload)
   * ------------------------------------------------------------------ */
  describe('Evidence Record Creation & Cryptographic Hashing', () => {
    it('creates an Incident Statement Record, calculates SHA-256 fingerprint, and persists item', async () => {
      render(<LockerView onBack={vi.fn()} />);

      // Open Add Modal
      const addBtn = screen.getByRole('button', { name: /Add New Evidence/i });
      fireEvent.click(addBtn);

      // Switch to Statement Only Mode
      const noteModeBtn = screen.getByRole('button', { name: /Incident Statement Only/i });
      fireEvent.click(noteModeBtn);

      // Fill Form
      const titleInput = screen.getByPlaceholderText(/e\.g\. Threat Messages on Messenger/i);
      fireEvent.change(titleInput, { target: { value: 'Verbal Threat in Barangay Hall' } });

      const perpInput = screen.getByPlaceholderText(/Name, username, or phone number/i);
      fireEvent.change(perpInput, { target: { value: 'John Doe' } });

      const statementInput = screen.getByPlaceholderText(/Describe what happened/i);
      fireEvent.change(statementInput, { target: { value: 'Perpetrator confronted victim and threatened violence in front of witnesses.' } });

      // Submit
      const saveBtn = screen.getByRole('button', { name: /Save Evidence Record/i });
      fireEvent.click(saveBtn);

      // Verify item rendered on dashboard
      await waitFor(() => {
        expect(screen.getByText('Verbal Threat in Barangay Hall')).toBeInTheDocument();
      });

      expect(screen.getByText('Saved Evidence Records (1)')).toBeInTheDocument();
      expect(screen.getByText(/John Doe/i)).toBeInTheDocument();

      // Check localStorage persistence
      const savedInStorage = JSON.parse(localStorage.getItem('haraya_evidence_items_v2'));
      expect(savedInStorage).toHaveLength(1);
      expect(savedInStorage[0].sha256).toMatch(/^[a-f0-9]{64}$/);
    });

    it('uploads a photo screenshot with file data and metadata', async () => {
      render(<LockerView onBack={vi.fn()} />);

      const addBtn = screen.getByRole('button', { name: /Add New Evidence/i });
      fireEvent.click(addBtn);

      const file = new File(['fake-image-bytes'], 'screenshot.png', { type: 'image/png' });
      const fileInput = document.getElementById('evidence-file-input');
      fireEvent.change(fileInput, { target: { files: [file] } });

      const titleInput = screen.getByPlaceholderText(/e\.g\. Threat Messages on Messenger/i);
      fireEvent.change(titleInput, { target: { value: 'Blackmail Screenshot' } });

      const saveBtn = screen.getByRole('button', { name: /Save Evidence Record/i });
      fireEvent.click(saveBtn);

      await waitFor(() => {
        expect(screen.getByText('Blackmail Screenshot')).toBeInTheDocument();
      });
    });
  });

  /* ------------------------------------------------------------------
   * 3. Tamper Detection & Authenticity Verification
   * ------------------------------------------------------------------ */
  describe('Tamper Detection & Integrity Verification', () => {
    it('verifies untampered authentic record successfully', async () => {
      const statement = 'Original unaltered testimony statement.';
      const hash = await CryptoService.generateSha256Hash(statement);

      localStorage.setItem('haraya_evidence_items_v2', JSON.stringify([
        {
          id: 'ev-test-1',
          title: 'Court Testimony Note',
          type: 'NOTE',
          incidentDate: '2026-09-08 10:00',
          timestamp: '2026-09-08 10:05',
          perpetrator: 'Suspect A',
          platform: 'Personal Notes',
          notes: statement,
          sha256: hash,
          verified: true
        }
      ]));

      render(<LockerView onBack={vi.fn()} />);

      // Click card to open inspector
      fireEvent.click(screen.getByText('Court Testimony Note'));

      // Click Verify Authenticity
      const verifyBtn = screen.getByRole('button', { name: /Check File Authenticity/i });
      fireEvent.click(verifyBtn);

      await waitFor(() => {
        expect(screen.getByText(/Verified Authentic: This record is original and has not been modified/i)).toBeInTheDocument();
      });
    });

    it('detects tampered/altered records and displays warning', async () => {
      // Intentionally mismatched hash simulating tampered content
      const tamperedStatement = 'Tampered content that was edited after sealing.';
      const forgedHash = '0000000000000000000000000000000000000000000000000000000000000000';

      localStorage.setItem('haraya_evidence_items_v2', JSON.stringify([
        {
          id: 'ev-tampered-1',
          title: 'Altered Document Record',
          type: 'NOTE',
          incidentDate: '2026-09-08 10:00',
          timestamp: '2026-09-08 10:05',
          perpetrator: 'Suspect B',
          platform: 'Personal Notes',
          notes: tamperedStatement,
          sha256: forgedHash,
          verified: true
        }
      ]));

      render(<LockerView onBack={vi.fn()} />);

      fireEvent.click(screen.getByText('Altered Document Record'));

      const verifyBtn = screen.getByRole('button', { name: /Check File Authenticity/i });
      fireEvent.click(verifyBtn);

      await waitFor(() => {
        expect(screen.getByText(/Warning: Digital integrity mismatch\. This record may have been altered or modified\./i)).toBeInTheDocument();
      });
    });
  });

  /* ------------------------------------------------------------------
   * 4. Search & Category Filters
   * ------------------------------------------------------------------ */
  describe('Search & Filter Capabilities', () => {
    beforeEach(() => {
      localStorage.setItem('haraya_evidence_items_v2', JSON.stringify([
        { id: '1', title: 'Cyberstalking on Viber', type: 'IMAGE', perpetrator: 'Alex', platform: 'Viber', notes: 'threats on chat', sha256: 'a1b2c3d4' },
        { id: '2', title: 'Audio Call Threat', type: 'AUDIO', perpetrator: 'Carlos', platform: 'Phone Call', notes: 'recorded call', sha256: 'e5f6g7h8' },
        { id: '3', title: 'Signed Sworn Affidavit', type: 'NOTE', perpetrator: 'Barangay Captain', platform: 'Barangay Hall', notes: 'sworn statement', sha256: 'i9j0k1l2' }
      ]));
    });

    it('filters records by search query keyword', () => {
      render(<LockerView onBack={vi.fn()} />);

      const searchInput = screen.getByPlaceholderText(/Search by title, person, platform, or notes/i);
      fireEvent.change(searchInput, { target: { value: 'Carlos' } });

      expect(screen.getByText('Audio Call Threat')).toBeInTheDocument();
      expect(screen.queryByText('Cyberstalking on Viber')).not.toBeInTheDocument();
      expect(screen.queryByText('Signed Sworn Affidavit')).not.toBeInTheDocument();
    });

    it('filters records by category tabs', () => {
      render(<LockerView onBack={vi.fn()} />);

      // Filter by Voice Memos
      const voiceFilterTab = screen.getByRole('button', { name: /Voice Memos/i });
      fireEvent.click(voiceFilterTab);

      expect(screen.getByText('Audio Call Threat')).toBeInTheDocument();
      expect(screen.queryByText('Cyberstalking on Viber')).not.toBeInTheDocument();
      expect(screen.queryByText('Signed Sworn Affidavit')).not.toBeInTheDocument();

      // Filter by Incident Statements
      const noteFilterTab = screen.getByRole('button', { name: /Incident Statements/i });
      fireEvent.click(noteFilterTab);

      expect(screen.getByText('Signed Sworn Affidavit')).toBeInTheDocument();
      expect(screen.queryByText('Audio Call Threat')).not.toBeInTheDocument();
    });
  });

  /* ------------------------------------------------------------------
   * 5. Record Deletion & Dossier Export
   * ------------------------------------------------------------------ */
  describe('Record Deletion & Official Report Export', () => {
    it('opens confirmation modal and deletes evidence item when confirmed', async () => {
      localStorage.setItem('haraya_evidence_items_v2', JSON.stringify([
        { id: 'ev-del-1', title: 'Item To Delete', type: 'NOTE', notes: 'delete me', sha256: '123' }
      ]));

      render(<LockerView onBack={vi.fn()} />);
      expect(screen.getByText('Item To Delete')).toBeInTheDocument();

      // Click delete trash icon
      const deleteBtn = screen.getByTitle('Delete record');
      fireEvent.click(deleteBtn);

      // Verify custom confirmation dialog appears
      expect(screen.getByText(/Permanently Delete Record\?/i)).toBeInTheDocument();
      expect(screen.getByText(/This record and its digital verification code will be permanently removed/i)).toBeInTheDocument();

      // Click confirm delete button
      const confirmDeleteBtn = screen.getByRole('button', { name: /Delete Permanently/i });
      fireEvent.click(confirmDeleteBtn);

      await waitFor(() => {
        expect(screen.queryByText('Item To Delete')).not.toBeInTheDocument();
      });
      expect(screen.getByText('Saved Evidence Records (0)')).toBeInTheDocument();
    });

    it('displays custom info modal when attempting to export with 0 records', () => {
      render(<LockerView onBack={vi.fn()} />);

      const exportBtn = screen.getByRole('button', { name: /Download Evidence Report/i });
      fireEvent.click(exportBtn);

      // Verify custom info modal appears
      expect(screen.getByRole('heading', { name: /No Evidence Records Saved Yet/i })).toBeInTheDocument();
      expect(screen.getByText(/No evidence records saved yet\. Add your first record to generate an official evidence report\./i)).toBeInTheDocument();
      expect(screen.getAllByRole('button', { name: /Add New Evidence/i }).length).toBeGreaterThanOrEqual(2);
    });
  });
});
