import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import NotesCamouflageView from '../components/Camouflage/NotesCamouflageView';

describe('NotesCamouflageView Component', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('renders exactly one generalized default note on initial launch', () => {
    render(<NotesCamouflageView onUnlockMaster={() => {}} onTriggerLockout={() => {}} onExitToLanding={() => {}} />);

    // Exactly 1 default note
    expect(screen.getByText('Daily Reminders & Checklist')).toBeInTheDocument();
    expect(screen.queryByText('Grocery & Palengke List')).not.toBeInTheDocument();
    expect(screen.queryByText('Household Tasks & Reminders')).not.toBeInTheDocument();

    // Default checklist items are generalized
    expect(screen.getByText('Check daily schedule & reminders')).toBeInTheDocument();
    expect(screen.getByText('Buy pantry essentials & groceries')).toBeInTheDocument();
  });

  it('allows editing an existing note and saving updates', () => {
    render(<NotesCamouflageView onUnlockMaster={() => {}} onTriggerLockout={() => {}} onExitToLanding={() => {}} />);

    // Click Edit button on the note
    const editBtn = screen.getByLabelText('Edit Note');
    fireEvent.click(editBtn);

    // Verify edit form appears
    expect(screen.getByText('Edit Note')).toBeInTheDocument();
    const titleInput = screen.getByPlaceholderText('Title...');
    expect(titleInput.value).toBe('Daily Reminders & Checklist');

    // Change title
    fireEvent.change(titleInput, { target: { value: 'My Updated Reminders' } });

    // Save changes
    const saveBtn = screen.getByRole('button', { name: /^Save$/i });
    fireEvent.click(saveBtn);

    // Verify updated note is displayed
    expect(screen.getByText('My Updated Reminders')).toBeInTheDocument();
    expect(screen.queryByText('Daily Reminders & Checklist')).not.toBeInTheDocument();
  });

  it('allows canceling note edit without altering the original note', () => {
    render(<NotesCamouflageView onUnlockMaster={() => {}} onTriggerLockout={() => {}} onExitToLanding={() => {}} />);

    // Click Edit button
    fireEvent.click(screen.getByLabelText('Edit Note'));

    const titleInput = screen.getByPlaceholderText('Title...');
    fireEvent.change(titleInput, { target: { value: 'Temporary Title' } });

    // Click Cancel button
    const cancelBtn = screen.getByRole('button', { name: /^Cancel$/i });
    fireEvent.click(cancelBtn);

    // Verify original note persists unchanged
    expect(screen.getByText('Daily Reminders & Checklist')).toBeInTheDocument();
    expect(screen.queryByText('Temporary Title')).not.toBeInTheDocument();
  });
});
