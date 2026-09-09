import React, { useState, useEffect } from 'react';
import { Search, Plus, Trash2, CheckSquare, Square, StickyNote, Tag, X, Edit3, Check, Filter, ShoppingCart, ListTodo, FileText } from 'lucide-react';
import { PinService } from '../../domain/crypto/pin.service';

const STORAGE_KEY = 'haraya_camouflage_notes_v3';

const INITIAL_NOTES = [
  {
    id: 'note-1',
    title: 'Grocery & Palengke List',
    category: 'Groceries',
    items: [
      { text: 'Bigas (5 kg / 10 kg)', checked: true },
      { text: 'Bawang, sibuyas, kamatis, luya', checked: true },
      { text: 'Itlog (1 tray / 30 pcs)', checked: false },
      { text: 'Cooking oil, toyo, at suka', checked: false },
      { text: 'Kape, gatas, at asukal', checked: true },
      { text: 'Sabon panlaba & dishwashing liquid', checked: false }
    ],
    updatedAt: 'Today, 9:15 AM'
  },
  {
    id: 'note-2',
    title: 'Household Tasks & Reminders',
    category: 'Tasks',
    items: [
      { text: 'Labada (Puting damit & bedsheets)', checked: true },
      { text: 'Palit ng punda at kurtina', checked: false },
      { text: 'Linis ng electric fan at ref', checked: false },
      { text: 'Tapon ng basura bago mag-kolekta', checked: true },
      { text: 'Mag-check ng pantry supplies', checked: false }
    ],
    updatedAt: 'Yesterday, 4:30 PM'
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
  const [newCategory, setNewCategory] = useState('Groceries');
  const [logoClicks, setLogoClicks] = useState(0);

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
    setNotes(notes.filter((n) => n.id !== id));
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
      <main style={{ maxWidth: '820px', margin: '0 auto', padding: '16px', width: '100%', flex: 1 }}>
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
            <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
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
              gap: 14
            }}
          >
            {filteredNotes.map((note) => (
              <div
                key={note.id}
                style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  padding: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                  boxShadow: 'var(--shadow-sm)',
                  position: 'relative',
                  transition: 'box-shadow 0.15s ease'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12, gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {getNoteIcon(note.category, !!note.items)}
                    <span style={{ fontSize: '14.5px', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.3 }}>
                      {note.title}
                    </span>
                  </div>
                  <button
                    onClick={() => handleDeleteNote(note.id)}
                    style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer', padding: 2, flexShrink: 0 }}
                    title="Delete Note"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                {/* Checklist items */}
                {note.items && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
                    {note.items.map((item, idx) => (
                      <div
                        key={idx}
                        onClick={() => handleToggleItem(note.id, idx)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 9,
                          cursor: 'pointer',
                          fontSize: '13px',
                          color: item.checked ? 'var(--text-tertiary)' : 'var(--text-primary)',
                          textDecoration: item.checked ? 'line-through' : 'none',
                          userSelect: 'none'
                        }}
                      >
                        {item.checked ? (
                          <CheckSquare size={16} color="var(--google-blue)" style={{ flexShrink: 0 }} />
                        ) : (
                          <Square size={16} color="var(--text-secondary)" style={{ flexShrink: 0 }} />
                        )}
                        <span style={{ lineHeight: 1.35 }}>{item.text}</span>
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
                      whiteSpace: 'pre-line'
                    }}
                  >
                    {note.content}
                  </p>
                )}

                {/* Card Footer */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: 10, borderTop: '1px solid var(--border-divider)', fontSize: '11px', color: 'var(--text-tertiary)' }}>
                  <span className="brand-badge" style={{ fontSize: '10px', padding: '2px 8px', background: 'var(--bg-surface-variant)', border: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
                    {note.category}
                  </span>
                  <span>{note.updatedAt}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
