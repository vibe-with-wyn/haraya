import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ContactsService } from '../domain/contacts/contacts.service';
import UserDashboard from '../components/Dashboard/UserDashboard';
import SosModal from '../components/SOS/SosModal';
import ContactsModal from '../components/SOS/ContactsModal';

describe('Comprehensive Emergency SOS & One-Tap Safety Test Suite', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  /* ------------------------------------------------------------------
   * 1. ContactsService Protocol & Deep Link Unit Tests
   * ------------------------------------------------------------------ */
  describe('ContactsService Protocol & URI Builders', () => {
    it('builds Android & desktop standard SMS URI using ?body=', () => {
      Object.defineProperty(window.navigator, 'userAgent', {
        value: 'Mozilla/5.0 (Linux; Android 14; SM-S928B) AppleWebKit/537.36',
        configurable: true,
      });

      const uri = ContactsService.buildSmsUri('0917-123-4567', 'EMERGENCY! Please send help.');
      expect(uri).toBe('sms:09171234567?body=EMERGENCY!%20Please%20send%20help.');
    });

    it('builds Apple iOS SMS URI using &body= parameter for Safari compatibility', () => {
      Object.defineProperty(window.navigator, 'userAgent', {
        value: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15',
        configurable: true,
      });

      const uri = ContactsService.buildSmsUri('09171234567', 'EMERGENCY! Live location attached.');
      expect(uri).toBe('sms:09171234567&body=EMERGENCY!%20Live%20location%20attached.');
    });

    it('builds multi-recipient SMS broadcast URI correctly', () => {
      Object.defineProperty(window.navigator, 'userAgent', {
        value: 'Mozilla/5.0 (Linux; Android 14)',
        configurable: true,
      });

      const list = [
        { name: 'Contact A', phone: '09171112222' },
        { name: 'Contact B', phone: '09183334444' }
      ];
      const uri = ContactsService.buildSmsUri(list, 'Multi broadcast test');
      expect(uri).toBe('sms:09171112222,09183334444?body=Multi%20broadcast%20test');
    });

    it('formats Facebook Messenger URLs with cleanup of @ and full URLs', () => {
      expect(ContactsService.buildMessengerUri('maria.santos.99')).toBe('https://m.me/maria.santos.99');
      expect(ContactsService.buildMessengerUri('@maria.santos.99')).toBe('https://m.me/maria.santos.99');
      expect(ContactsService.buildMessengerUri('https://m.me/maria.santos.99')).toBe('https://m.me/maria.santos.99');
      expect(ContactsService.buildMessengerUri('')).toBeNull();
      expect(ContactsService.buildMessengerUri(null)).toBeNull();
    });

    it('formats WhatsApp deep link with international format & pre-filled text', () => {
      const waUri = ContactsService.buildWhatsAppUri('+63 917 123 4567', 'Need assistance right now');
      expect(waUri).toBe('https://wa.me/639171234567?text=Need%20assistance%20right%20now');
      expect(ContactsService.buildWhatsAppUri('')).toBeNull();
    });

    it('formats Viber deep link with cleaned numeric phone parameter', () => {
      const viberUri = ContactsService.buildViberUri('+63 917 123 4567');
      expect(viberUri).toBe('viber://chat?number=+639171234567');
      expect(ContactsService.buildViberUri('')).toBeNull();
    });

    it('persists and loads contacts from localStorage properly', () => {
      const mockContacts = [
        { id: 'c1', name: 'Ate Maria', phone: '09171234567', relationship: 'Sister' }
      ];
      ContactsService.saveContacts(mockContacts);

      const loaded = ContactsService.getContacts();
      expect(loaded).toHaveLength(1);
      expect(loaded[0].name).toBe('Ate Maria');
      expect(loaded[0].phone).toBe('09171234567');
    });
  });

  /* ------------------------------------------------------------------
   * 2. User Dashboard One-Tap Emergency Banner (Strictly SMS)
   * ------------------------------------------------------------------ */
  describe('UserDashboard One-Tap Emergency Banner', () => {
    it('dispatches silent SMS with live GPS coordinates to primary contact when banner is tapped', () => {
      localStorage.setItem('haraya_trusted_contacts', JSON.stringify([
        { id: '1', name: 'Ate Maria', phone: '09171234567', messengerHandle: 'maria.santos' }
      ]));

      // Mock window.location
      const originalLocation = window.location;
      delete window.location;
      window.location = { href: '' };

      render(
        <UserDashboard
          user={{ name: 'Juanita' }}
          onNavigate={vi.fn()}
          onOpenLocker={vi.fn()}
          onOpenSos={vi.fn()}
          onOpenSafetyPlan={vi.fn()}
          onOpenAssessment={vi.fn()}
          onOpenRights={vi.fn()}
          onOpenMap={vi.fn()}
        />
      );

      // Verify UI copy matches silent SMS requirement
      expect(screen.getByText(/One-Tap Emergency SOS Message/i)).toBeInTheDocument();
      expect(screen.getByText(/Tap to immediately send distress SMS with live GPS to Ate Maria/i)).toBeInTheDocument();
      
      const sendSmsButton = screen.getByText(/Send SMS/i);
      expect(sendSmsButton).toBeInTheDocument();

      // Trigger One-Tap
      fireEvent.click(sendSmsButton);

      // Must be an SMS protocol dispatch, strictly NOT a voice call (tel:)
      expect(window.location.href).toMatch(/^sms:09171234567/);
      expect(window.location.href).not.toMatch(/^tel:/);

      window.location = originalLocation;
    });

    it('falls back to 911 SMS prompt if no trusted contacts are registered', () => {
      localStorage.removeItem('haraya_trusted_contacts');

      const originalLocation = window.location;
      delete window.location;
      window.location = { href: '' };

      render(
        <UserDashboard
          user={{ name: 'Juanita' }}
          onNavigate={vi.fn()}
          onOpenLocker={vi.fn()}
          onOpenSos={vi.fn()}
          onOpenSafetyPlan={vi.fn()}
          onOpenAssessment={vi.fn()}
          onOpenRights={vi.fn()}
          onOpenMap={vi.fn()}
        />
      );

      expect(screen.getByText(/One-Tap Emergency SOS Message/i)).toBeInTheDocument();
      const sendSmsButton = screen.getByText(/Send SMS/i);
      
      fireEvent.click(sendSmsButton);

      // Fallback sends SMS to 911
      expect(window.location.href).toMatch(/^sms:911/);

      window.location = originalLocation;
    });
  });

  /* ------------------------------------------------------------------
   * 3. ContactsModal Management (Add, List, Delete, Badges)
   * ------------------------------------------------------------------ */
  describe('ContactsModal Management', () => {
    it('allows adding a new contact with phone, Messenger, Viber, and WhatsApp handles', async () => {
      const onContactsChange = vi.fn();
      const onClose = vi.fn();

      render(
        <ContactsModal
          isOpen={true}
          onClose={onClose}
          contacts={[]}
          onContactsChange={onContactsChange}
        />
      );

      // Open Add Form
      const addBtn = screen.getByRole('button', { name: /Add New Emergency Contact/i });
      fireEvent.click(addBtn);

      // Fill in Name and Phone
      const nameInput = screen.getByPlaceholderText(/Full Name/i);
      fireEvent.change(nameInput, { target: { value: 'Atty. Sarah Cruz' } });

      const phoneInput = screen.getByPlaceholderText(/09171234567/i);
      fireEvent.change(phoneInput, { target: { value: '09179876543' } });

      // Expand extra platforms
      const morePlatformsBtn = screen.getByRole('button', { name: /\+ Add Viber or WhatsApp numbers/i });
      fireEvent.click(morePlatformsBtn);

      // Fill in Messenger handle
      const messengerInput = screen.getByPlaceholderText(/m\.me\/sarah_cruz/i);
      fireEvent.change(messengerInput, { target: { value: 'sarah.cruz.legal' } });

      // Save Contact
      const saveBtn = screen.getByRole('button', { name: /Save Contact/i });
      fireEvent.click(saveBtn);

      expect(onContactsChange).toHaveBeenCalledTimes(1);
      const savedList = onContactsChange.mock.calls[0][0];
      expect(savedList).toHaveLength(1);
      expect(savedList[0].name).toBe('Atty. Sarah Cruz');
      expect(savedList[0].phone).toBe('09179876543');
      expect(savedList[0].messengerHandle).toBe('sarah.cruz.legal');
    });

    it('allows deleting an existing contact', () => {
      const onContactsChange = vi.fn();
      const existingContacts = [
        { id: 'c1', name: 'Nanay Rose', phone: '09181112233', relationship: 'Family' }
      ];

      render(
        <ContactsModal
          isOpen={true}
          onClose={vi.fn()}
          contacts={existingContacts}
          onContactsChange={onContactsChange}
        />
      );

      expect(screen.getByText('Nanay Rose')).toBeInTheDocument();

      // Click delete button
      const deleteBtn = screen.getByTitle(/Remove contact/i);
      fireEvent.click(deleteBtn);

      expect(onContactsChange).toHaveBeenCalledWith([]);
    });
  });

  /* ------------------------------------------------------------------
   * 4. SosModal Emergency Operations & Multi-Channel Action Cards
   * ------------------------------------------------------------------ */
  describe('SosModal Multi-Channel SOS Operations', () => {
    it('renders multi-channel direct action buttons (SMS, Call, Messenger, Viber, WhatsApp) on contact cards', () => {
      localStorage.setItem('haraya_trusted_contacts', JSON.stringify([
        {
          id: 'c1',
          name: 'Nanay Rose',
          phone: '09181112233',
          messenger: 'nanay.rose',
          viber: '09181112233',
          whatsapp: '+639181112233',
          relationship: 'Family'
        }
      ]));

      render(<SosModal isOpen={true} onClose={vi.fn()} />);

      // Contact card heading
      expect(screen.getByText('Nanay Rose')).toBeInTheDocument();
      expect(screen.getByText('Primary')).toBeInTheDocument();

      // Action links
      const smsLink = screen.getByRole('link', { name: /^SMS$/i });
      expect(smsLink).toHaveAttribute('href');
      expect(smsLink.getAttribute('href')).toMatch(/^sms:09181112233/);

      const callLink = screen.getByRole('link', { name: /^Call$/i });
      expect(callLink).toHaveAttribute('href', 'tel:09181112233');

      const messengerLink = screen.getByRole('link', { name: /^Messenger$/i });
      expect(messengerLink).toHaveAttribute('href', 'https://m.me/nanay.rose');
      expect(messengerLink).toHaveAttribute('target', '_blank');

      const viberLink = screen.getByRole('link', { name: /^Viber$/i });
      expect(viberLink).toHaveAttribute('href', 'viber://chat?number=09181112233');

      const whatsappLink = screen.getByRole('link', { name: /^WhatsApp$/i });
      expect(whatsappLink.getAttribute('href')).toMatch(/^https:\/\/wa\.me\/639181112233/);
    });

    it('allows copying distress text to clipboard for Free Data Messenger pasting', async () => {
      // Mock navigator.clipboard
      const writeTextMock = vi.fn().mockResolvedValue(undefined);
      Object.assign(navigator, {
        clipboard: {
          writeText: writeTextMock,
        },
      });

      render(<SosModal isOpen={true} onClose={vi.fn()} />);

      const copyBtn = screen.getByRole('button', { name: /Copy Text/i });
      fireEvent.click(copyBtn);

      expect(writeTextMock).toHaveBeenCalled();
      await waitFor(() => {
        expect(screen.getByText(/Copied!/i)).toBeInTheDocument();
      });
    });

    it('displays official Philippine 24/7 Hotlines (911, PNP WCPC 177, DSWD 1343, PAO)', () => {
      render(<SosModal isOpen={true} onClose={vi.fn()} />);

      expect(screen.getByText(/National Emergency Hotline \(Alagang 911\)/i)).toBeInTheDocument();
      expect(screen.getByText(/PNP Women & Children Protection Center/i)).toBeInTheDocument();
      expect(screen.getByText(/DSWD Crisis Intervention Hotline/i)).toBeInTheDocument();
      expect(screen.getByText(/Public Attorney's Office \(PAO\)/i)).toBeInTheDocument();

      // Check hotline tel links
      const hotline911 = screen.getAllByRole('link', { name: /911/i });
      expect(hotline911.length).toBeGreaterThan(0);

      const hotline177 = screen.getByRole('link', { name: /PNP Women & Children Protection Center \(WCPC\) PNP Anti-VAWC 177/i });
      expect(hotline177).toHaveAttribute('href', 'tel:177');
    });
  });
});
