import React, { useState, useEffect } from 'react';
import { Search, Plus, Trash2, CheckSquare, Square, StickyNote, Tag, X, Edit3, Check, Filter, ShoppingCart, ListTodo, FileText } from 'lucide-react';
import { PinService } from '../../domain/crypto/pin.service';

const STORAGE_KEY = 'haraya_camouflage_notes_v4';

const INITIAL_NOTES = [
  {
    id: 'note-1',
    title: 'Daily Reminders & Checklist',
    category: 'Tasks',
    items: [
      { text: 'Check daily schedule & reminders', checked: true },
      { text: 'Buy pantry essentials & groceries', checked: true },
      { text: 'Review household bills & expenses', checked: false },
      { text: 'Reply to pending messages & calls', checked: false }
    ],
    updatedAt: 'Today, 9:15 AM'
  }
];

const CATEGORIES = ['All', 'Groceries', 'Tasks', 'Personal'];

const getNoteIcon = (category, hasItems) => {
  if (category === 'Groceries') return <ShoppingCart size={16} color="var(--google-blue)" style={{ flexShrink: 0 }} />;
  if (category === 'Tasks') return <ListTodo size={16} color="var(--google-green)" style={{ flexShrink: 0 }} />;
  if (hasItems) return <CheckSquare size={16} color="var(--google-blue)" style={{ flexShrink: 0 }} />;
  return <FileText size={16} color="var(--google-yellow)" style={{ flexShrink: 0 }} />;
};

export default function NotesCamouflageView({ onUnlockMaster, onTriggerLockout, onExitToLanding }) {
  const [notes, setNotes] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Failed to load camouflage notes:', e);
    }
    return INITIAL_NOTES;
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [isCreating, setIsCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [isChecklistMode, setIsChecklistMode] = useState(true);
  const [newCategory, setNewCategory] = useState('Tasks');
  const [logoClicks, setLogoClicks] = useState(0);

  // Edit Note State
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editIsChecklistMode, setEditIsChecklistMode] = useState(true);
  const [editCategory, setEditCategory] = useState('Tasks');

  // Save notes to local storage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    } catch (e) {
      console.error('Failed to persist camouflage notes:', e);
    }
  }, [notes]);

  const handleLogoSecretClick = () => {
    const next = logoClicks + 1;
    setLogoClicks(next);
    if (next >= 3) {
      if (onExitToLanding) onExitToLanding();
      setLogoClicks(0);
    }
  };

  // Handle Search & Secret Code Interception
  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);

    const lower = val.trim().toLowerCase();
    if (lower === 'home' || lower === 'exit' || lower === 'landing' || lower === 'haraya') {
      setSearchQuery('');
      if (onExitToLanding) onExitToLanding();
      return;
    }

    // Verify secret code match
    const result = PinService.verifyPin(val);
    if (result === 'master') {
      setSearchQuery('');
      if (onUnlockMaster) onUnlockMaster();
    } else if (result === 'lockout') {
      setSearchQuery('');
      if (onTriggerLockout) onTriggerLockout();
    }
  };

  const handleToggleItem = (noteId, itemIdx) => {
    setNotes(notes.map((n) => {
      if (n.id === noteId && n.items) {
        const updatedItems = n.items.map((item, idx) =>
          idx === itemIdx ? { ...item, checked: !item.checked } : item
        );
        return { ...n, items: updatedItems };
      }
      return n;
    }));
  };

  const handleDeleteNote = (id) => {
    if (editingNoteId === id) {
      setEditingNoteId(null);
    }
    setNotes(notes.filter((n) => n.id !== id));
  };

  const handleStartEdit = (note) => {
    setEditingNoteId(note.id);
    setEditTitle(note.title);
    if (note.items && note.items.length > 0) {
      setEditIsChecklistMode(true);
      setEditContent(note.items.map((i) => i.text).join('\n'));
    } else {
      setEditIsChecklistMode(false);
      setEditContent(note.content || '');
    }
    setEditCategory(note.category || 'Tasks');
  };

  const handleCancelEdit = () => {
    setEditingNoteId(null);
    setEditTitle('');
    setEditContent('');
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editTitle.trim()) return;

    const currentNote = notes.find((n) => n.id === editingNoteId);
    const existingStatusMap = new Map();
    if (currentNote?.items) {
      currentNote.items.forEach((item) => {
        existingStatusMap.set(item.text.trim().toLowerCase(), item.checked);
      });
    }

    let items = null;
    let content = null;

    if (editIsChecklistMode) {
      items = editContent
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line.length > 0)
        .map((text) => ({
          text,
          checked: existingStatusMap.get(text.toLowerCase()) || false
        }));

      if (items.length === 0) {
        items = [{ text: editTitle.trim(), checked: false }];
      }
    } else {
      content = editContent.trim();
    }

    setNotes(notes.map((n) => {
      if (n.id === editingNoteId) {
        return {
          ...n,
          title: editTitle.trim(),
          category: editCategory,
          items,
          content,
          updatedAt: 'Just now'
        };
      }
      return n;
    }));

    setEditingNoteId(null);
    setEditTitle('');
    setEditContent('');
  };

  const handleCreateNote = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    let items = null;
    let content = null;

    if (isChecklistMode) {
      // Split lines into checkbox items
      items = newContent
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line.length > 0)
        .map((text) => ({ text, checked: false }));

      if (items.length === 0) {
        items = [{ text: newTitle.trim(), checked: false }];
      }
    } else {
      content = newContent.trim();
    }

    const newNote = {
      id: 'note-' + Date.now(),
      title: newTitle.trim(),
      category: newCategory,
      items: items,
      content: content,
      updatedAt: 'Just now'
    };

    setNotes([newNote, ...notes]);
    setNewTitle('');
    setNewContent('');
    setIsCreating(false);
  };

  // Filter notes by category & regular search query
  const filteredNotes = notes.filter((n) => {
    const matchesCategory = activeCategory === 'All' || n.category === activeCategory;
    const query = searchQuery.toLowerCase().trim();
    if (!query) return matchesCategory;

    const matchesTitle = n.title.toLowerCase().includes(query);
    const matchesContent = n.content?.toLowerCase().includes(query);
    const matchesItems = n.items?.some((i) => i.text.toLowerCase().includes(query));

    return matchesCategory && (matchesTitle || matchesContent || matchesItems);
  });

  return (
    <div
      style={{
        minHeight: '100vh',
        width: '100%',
        background: 'var(--bg-primary)',
        color: 'var(--text-primary)',
        fontFamily: 'var(--font-family)',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {/* Top App Header & Search Bar */}
      <header
        style={{
          borderBottom: '1px solid var(--border-subtle)',
          background: 'var(--bg-surface)',
          padding: '12px 16px',
          position: 'sticky',
          top: 0,
          zIndex: 100
        }}
      >
        <div style={{ maxWidth: '820px', margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, marginBottom: 12 }}>
            <div
              onClick={handleLogoSecretClick}
              style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', userSelect: 'none', flexShrink: 0 }}
              title="Quick Notes"
            >
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '8px',
                  background: 'var(--google-yellow-surface)',
                  color: 'var(--google-yellow)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <StickyNote size={18} />
              </div>
              <span className="quick-notes-brand-text" style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
                Quick Notes
              </span>
            </div>

            <button
              onClick={() => setIsCreating(true)}
              className="btn btn-primary quick-notes-new-btn"
              style={{ padding: '6px 14px', fontSize: '12.5px', minHeight: '34px', flexShrink: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
              title="Create New Note"
              aria-label="New Note"
            >
              <Plus size={16} />
              <span className="quick-notes-btn-text">New Note</span>
            </button>
          </div>

          {/* Search Bar with Secret Code Interceptor */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              background: 'var(--bg-surface-variant)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-pill)',
              padding: '6px 14px',
              gap: 8
            }}
          >
            <Search size={16} color="var(--text-secondary)" style={{ flexShrink: 0 }} />
            <input
              type="text"
              className="google-search-input"
              placeholder="Search notes, checklists..."
              value={searchQuery}
              onChange={handleSearchChange}
              style={{ fontSize: '14px', width: '100%' }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer', padding: 2 }}
              >
                <X size={15} />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main style={{ maxWidth: '820px', margin: '0 auto', padding: '16px', width: '100%', minWidth: 0, boxSizing: 'border-box', flex: 1 }}>
        {/* Category Pills */}
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 6, marginBottom: 16, WebkitOverflowScrolling: 'touch' }}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`btn ${activeCategory === cat ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '5px 14px', fontSize: '12px', minHeight: '30px', flexShrink: 0 }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Create Note Inline Form */}
        {isCreating && (
          <form
            onSubmit={handleCreateNote}
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: '16px',
              marginBottom: 18,
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span style={{ fontSize: '14px', fontWeight: 600 }}>Create New Note</span>
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer' }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Note Type Mode Toggle */}
            <div style={{ display: 'flex', gap: 6, marginBottom: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setIsChecklistMode(true)}
                className={`btn ${isChecklistMode ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '4px 10px', fontSize: '11.5px', minHeight: '28px' }}
              >
                <CheckSquare size={13} />
                <span>Checklist (with checkboxes)</span>
              </button>
              <button
                type="button"
                onClick={() => setIsChecklistMode(false)}
                className={`btn ${!isChecklistMode ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '4px 10px', fontSize: '11.5px', minHeight: '28px' }}
              >
                <FileText size={13} />
                <span>Plain Text</span>
              </button>
            </div>

            <input
              type="text"
              className="haraya-form-input"
              placeholder="Title..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              style={{ marginBottom: 10 }}
              required
              autoFocus
            />

            <textarea
              className="haraya-form-textarea"
              placeholder={isChecklistMode ? "Enter checklist items (one per line)...\nExample:\nBuy eggs\nLaundry\nWater plants" : "Write your note here..."}
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              style={{ minHeight: '90px', marginBottom: 12 }}
            />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Category:</span>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  style={{
                    background: 'var(--bg-surface-variant)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '4px 8px',
                    fontSize: '12px',
                    color: 'var(--text-primary)'
                  }}
                >
                  {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="btn btn-secondary"
                  style={{ padding: '6px 14px', fontSize: '12.5px', minHeight: '32px' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ padding: '6px 16px', fontSize: '12.5px', minHeight: '32px' }}
                >
                  Save
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Notes Grid */}
        {filteredNotes.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 16px', color: 'var(--text-tertiary)' }}>
            <StickyNote size={36} style={{ opacity: 0.4, marginBottom: 8 }} />
            <p style={{ fontSize: '14px', margin: 0 }}>No notes found in this category.</p>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 340px), 1fr))',
              gap: 14,
              width: '100%',
              minWidth: 0
            }}
          >
            {filteredNotes.map((note) => {
              const isEditing = editingNoteId === note.id;

              return (
                <div
                  key={note.id}
                  style={{
                    background: 'var(--bg-surface)',
                    border: isEditing ? '1px solid var(--google-blue)' : '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    padding: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    minWidth: 0,
                    width: '100%',
                    maxWidth: '100%',
                    boxSizing: 'border-box',
                    overflow: 'hidden',
                    boxShadow: isEditing ? '0 0 0 2px var(--google-blue-surface)' : 'var(--shadow-sm)',
                    position: 'relative',
                    transition: 'all 0.15s ease'
                  }}
                >
                  {isEditing ? (
                    <form onSubmit={handleSaveEdit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>Edit Note</span>
                        <button
                          type="button"
                          onClick={handleCancelEdit}
                          style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer', padding: 2 }}
                          title="Cancel"
                          aria-label="Cancel edit"
                        >
                          <X size={15} />
                        </button>
                      </div>

                      {/* Format toggle: Checklist vs Plain Text */}
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          onClick={() => setEditIsChecklistMode(true)}
                          className={`btn ${editIsChecklistMode ? 'btn-primary' : 'btn-secondary'}`}
                          style={{ padding: '3px 8px', fontSize: '11px', minHeight: '26px' }}
                        >
                          <CheckSquare size={12} />
                          <span>Checklist</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditIsChecklistMode(false)}
                          className={`btn ${!editIsChecklistMode ? 'btn-primary' : 'btn-secondary'}`}
                          style={{ padding: '3px 8px', fontSize: '11px', minHeight: '26px' }}
                        >
                          <FileText size={12} />
                          <span>Plain Text</span>
                        </button>
                      </div>

                      <input
                        type="text"
                        className="haraya-form-input"
                        placeholder="Title..."
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        style={{ fontSize: '13px', padding: '6px 10px' }}
                        required
                        autoFocus
                      />

                      <textarea
                        className="haraya-form-textarea"
                        placeholder={editIsChecklistMode ? "Checklist items (one per line)..." : "Write your note here..."}
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        style={{ minHeight: '90px', fontSize: '12.5px', padding: '6px 10px' }}
                      />

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Category:</span>
                          <select
                            value={editCategory}
                            onChange={(e) => setEditCategory(e.target.value)}
                            style={{
                              background: 'var(--bg-surface-variant)',
                              border: '1px solid var(--border-subtle)',
                              borderRadius: 'var(--radius-sm)',
                              padding: '3px 6px',
                              fontSize: '11px',
                              color: 'var(--text-primary)'
                            }}
                          >
                            {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                              <option key={c} value={c}>{c}</option>
                            ))}
                          </select>
                        </div>

                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            type="button"
                            onClick={handleCancelEdit}
                            className="btn btn-secondary"
                            style={{ padding: '4px 10px', fontSize: '11.5px', minHeight: '28px' }}
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="btn btn-primary"
                            style={{ padding: '4px 12px', fontSize: '11.5px', minHeight: '28px', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                          >
                            <Check size={13} />
                            <span>Save</span>
                          </button>
                        </div>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12, gap: 8, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, minWidth: 0, flex: 1 }}>
                          <span style={{ marginTop: 2, display: 'inline-flex', flexShrink: 0 }}>
                            {getNoteIcon(note.category, !!note.items)}
                          </span>
                          <span
                            style={{
                              fontSize: '14.5px',
                              fontWeight: 600,
                              color: 'var(--text-primary)',
                              lineHeight: 1.3,
                              minWidth: 0,
                              overflowWrap: 'anywhere',
                              wordBreak: 'break-word'
                            }}
                          >
                            {note.title}
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                          <button
                            type="button"
                            onClick={() => handleStartEdit(note)}
                            style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer', padding: 2 }}
                            title="Edit Note"
                            aria-label="Edit Note"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteNote(note.id)}
                            style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer', padding: 2 }}
                            title="Delete Note"
                            aria-label="Delete Note"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      {/* Checklist items */}
                      {note.items && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12, minWidth: 0 }}>
                          {note.items.map((item, idx) => (
                            <div
                              key={idx}
                              onClick={() => handleToggleItem(note.id, idx)}
                              style={{
                                display: 'flex',
                                alignItems: 'flex-start',
                                gap: 9,
                                cursor: 'pointer',
                                fontSize: '13px',
                                color: item.checked ? 'var(--text-tertiary)' : 'var(--text-primary)',
                                textDecoration: item.checked ? 'line-through' : 'none',
                                userSelect: 'none',
                                minWidth: 0
                              }}
                            >
                              {item.checked ? (
                                <CheckSquare size={16} color="var(--google-blue)" style={{ flexShrink: 0, marginTop: 2 }} />
                              ) : (
                                <Square size={16} color="var(--text-secondary)" style={{ flexShrink: 0, marginTop: 2 }} />
                              )}
                              <span
                                style={{
                                  lineHeight: 1.35,
                                  minWidth: 0,
                                  flex: 1,
                                  overflowWrap: 'anywhere',
                                  wordBreak: 'break-word'
                                }}
                              >
                                {item.text}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Plain text content */}
                      {note.content && (
                        <p
                          style={{
                            fontSize: '13px',
                            color: 'var(--text-secondary)',
                            lineHeight: 1.45,
                            margin: '0 0 12px 0',
                            whiteSpace: 'pre-line',
                            maxWidth: '100%',
                            overflowWrap: 'anywhere',
                            wordBreak: 'break-word'
                          }}
                        >
                          {note.content}
                        </p>
                      )}

                      {/* Card Footer */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginTop: 'auto', paddingTop: 10, borderTop: '1px solid var(--border-divider)', fontSize: '11px', color: 'var(--text-tertiary)' }}>
                        <span className="brand-badge" style={{ fontSize: '10px', padding: '2px 8px', background: 'var(--bg-surface-variant)', border: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
                          {note.category}
                        </span>
                        <span>{note.updatedAt}</span>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
