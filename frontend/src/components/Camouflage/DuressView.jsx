import React, { useState } from 'react';
import { Search, Plus, Check, Trash2, Calculator, Grid, List, Clock } from 'lucide-react';

export default function DuressView({ onLockAgain }) {
  const [activeTag, setActiveTag] = useState('All');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [searchQuery, setSearchQuery] = useState('');
  const [isComposing, setIsComposing] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');

  const [notes, setNotes] = useState([
    {
      id: 1,
      title: 'Buy Groceries',
      tag: 'Lists',
      updated: '2 hours ago',
      pinned: true,
      items: [
        { text: 'Garlic', done: true },
        { text: 'Onions', done: true },
        { text: 'Tomatoes', done: false },
        { text: 'Rice 5kg', done: false }
      ]
    },
    {
      id: 2,
      title: 'Dentist Appointment',
      tag: 'Schedule',
      updated: 'Yesterday',
      pinned: true,
      content: 'Schedule dentist appointment for Tuesday at 2:30 PM. Check clinic confirmation beforehand.'
    },
    {
      id: 3,
      title: 'Chicken Adobo Recipe',
      tag: 'Recipes',
      updated: 'Sep 2',
      pinned: false,
      items: [
        { text: 'Soy sauce', done: true },
        { text: 'Vinegar', done: true },
        { text: 'Bay leaves', done: true },
        { text: 'Garlic cloves & peppercorns', done: false }
      ]
    }
  ]);

  const toggleItem = (noteId, itemIdx) => {
    setNotes(notes.map(n => {
      if (n.id === noteId && n.items) {
        const nextItems = [...n.items];
        nextItems[itemIdx].done = !nextItems[itemIdx].done;
        return { ...n, items: nextItems };
      }
      return n;
    }));
  };

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!newTitle.trim() && !newContent.trim()) return;
    const newNote = {
      id: Date.now(),
      title: newTitle.trim() || 'Untitled Note',
      tag: activeTag === 'All' ? 'General' : activeTag,
      updated: 'Just now',
      pinned: false,
      content: newContent.trim()
    };
    setNotes([newNote, ...notes]);
    setNewTitle('');
    setNewContent('');
    setIsComposing(false);
  };

  const handleDelete = (id, e) => {
    e.stopPropagation();
    setNotes(notes.filter(n => n.id !== id));
  };

  const filteredNotes = notes.filter(n => {
    const matchesTag = activeTag === 'All' || n.tag === activeTag;
    const q = searchQuery.toLowerCase();
    const matchesQuery = !q ||
      n.title.toLowerCase().includes(q) ||
      (n.content && n.content.toLowerCase().includes(q)) ||
      (n.items && n.items.some(i => i.text.toLowerCase().includes(q)));
    return matchesTag && matchesQuery;
  });

  const tags = ['All', 'Lists', 'Schedule', 'Recipes'];

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#fbfbfb',
      color: '#1c1c1e',
      fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Inter", sans-serif',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Sleek Minimal Header */}
      <header style={{
        position: 'sticky',
        top: 0,
        zIndex: 20,
        backgroundColor: 'rgba(251, 251, 251, 0.92)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderBottom: '1px solid #f0f0f2',
        padding: '14px 24px'
      }}>
        <div style={{
          maxWidth: '860px',
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h1 style={{
              fontSize: '20px',
              fontWeight: 700,
              letterSpacing: '-0.02em',
              margin: 0,
              color: '#111827'
            }}>
              Notes
            </h1>
            <span style={{
              fontSize: '12px',
              fontWeight: 600,
              color: '#9ca3af',
              backgroundColor: '#f3f4f6',
              padding: '2px 8px',
              borderRadius: '12px'
            }}>
              {notes.length}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {/* View Mode Toggle */}
            <button
              type="button"
              onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#6b7280',
                padding: '6px',
                borderRadius: '8px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              title={viewMode === 'grid' ? 'List View' : 'Grid View'}
              aria-label="Toggle view layout"
            >
              {viewMode === 'grid' ? <List size={18} /> : <Grid size={18} />}
            </button>

            {/* Switch to Calculator Decoy */}
            <button
              type="button"
              onClick={onLockAgain}
              style={{
                background: '#f3f4f6',
                border: '1px solid #e5e7eb',
                color: '#374151',
                padding: '6px 12px',
                borderRadius: '10px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '13px',
                fontWeight: 500,
                transition: 'all 0.15s ease'
              }}
              title="Switch to Calculator"
              aria-label="Switch to Calculator"
            >
              <Calculator size={16} />
              <span>Calculator</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main style={{
        flex: 1,
        maxWidth: '860px',
        width: '100%',
        margin: '0 auto',
        padding: '24px 20px 80px 20px'
      }}>
        {/* Search & Action Bar */}
        <div style={{
          display: 'flex',
          gap: '12px',
          alignItems: 'center',
          marginBottom: '20px'
        }}>
          <div style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            backgroundColor: '#ffffff',
            border: '1px solid #e5e7eb',
            borderRadius: '12px',
            padding: '9px 14px',
            boxShadow: '0 1px 2px rgba(0,0,0,0.03)'
          }}>
            <Search size={16} color="#9ca3af" />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                border: 'none',
                outline: 'none',
                background: 'transparent',
                fontSize: '14px',
                color: '#111827',
                fontFamily: 'inherit'
              }}
            />
          </div>

          <button
            type="button"
            onClick={() => setIsComposing(!isComposing)}
            style={{
              backgroundColor: '#111827',
              color: '#ffffff',
              border: 'none',
              borderRadius: '12px',
              padding: '9px 16px',
              fontSize: '13.5px',
              fontWeight: 500,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
              boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
              transition: 'background-color 0.15s ease'
            }}
          >
            <Plus size={16} />
            <span>New</span>
          </button>
        </div>

        {/* Tag Filter Pills */}
        <div style={{
          display: 'flex',
          gap: '8px',
          marginBottom: '24px',
          overflowX: 'auto',
          paddingBottom: '4px'
        }}>
          {tags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setActiveTag(tag)}
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                border: activeTag === tag ? '1px solid #111827' : '1px solid #e5e7eb',
                backgroundColor: activeTag === tag ? '#111827' : '#ffffff',
                color: activeTag === tag ? '#ffffff' : '#4b5563',
                fontSize: '12.5px',
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Quick Compose Box */}
        {isComposing && (
          <form
            onSubmit={handleAddNote}
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              border: '1px solid #e5e7eb',
              padding: '18px',
              marginBottom: '24px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
            }}
          >
            <input
              type="text"
              placeholder="Title"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              style={{
                width: '100%',
                border: 'none',
                outline: 'none',
                fontSize: '15.5px',
                fontWeight: 600,
                color: '#111827',
                marginBottom: '10px',
                fontFamily: 'inherit'
              }}
              autoFocus
            />
            <textarea
              placeholder="Write a note..."
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              rows={3}
              style={{
                width: '100%',
                border: 'none',
                outline: 'none',
                fontSize: '14px',
                color: '#374151',
                lineHeight: 1.5,
                resize: 'none',
                marginBottom: '14px',
                fontFamily: 'inherit'
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setIsComposing(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#6b7280',
                  fontSize: '13px',
                  padding: '6px 12px',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                style={{
                  backgroundColor: '#111827',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '6px 16px',
                  fontSize: '13px',
                  fontWeight: 500,
                  cursor: 'pointer'
                }}
              >
                Save
              </button>
            </div>
          </form>
        )}

        {/* Notes Grid / List */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: viewMode === 'grid' ? 'repeat(auto-fill, minmax(250px, 1fr))' : '1fr',
          gap: '16px'
        }}>
          {filteredNotes.map((note) => (
            <article
              key={note.id}
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '16px',
                border: '1px solid #f0f0f2',
                padding: '20px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'transform 0.15s ease, box-shadow 0.15s ease'
              }}
            >
              <div>
                {/* Card Top */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '12px'
                }}>
                  <span style={{
                    fontSize: '11px',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    color: '#6b7280',
                    backgroundColor: '#f3f4f6',
                    padding: '3px 8px',
                    borderRadius: '6px'
                  }}>
                    {note.tag}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => handleDelete(note.id, e)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#9ca3af',
                      cursor: 'pointer',
                      padding: '4px',
                      borderRadius: '4px'
                    }}
                    aria-label="Delete note"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                {/* Title */}
                <h2 style={{
                  fontSize: '16px',
                  fontWeight: 600,
                  color: '#111827',
                  margin: '0 0 10px 0',
                  letterSpacing: '-0.01em'
                }}>
                  {note.title}
                </h2>

                {/* Checklist Items */}
                {note.items && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', margin: '10px 0 14px 0' }}>
                    {note.items.map((item, idx) => (
                      <div
                        key={idx}
                        onClick={() => toggleItem(note.id, idx)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '9px',
                          cursor: 'pointer',
                          userSelect: 'none'
                        }}
                      >
                        <div style={{
                          width: 16,
                          height: 16,
                          borderRadius: '4px',
                          border: item.done ? '1px solid #111827' : '1px solid #d1d5db',
                          backgroundColor: item.done ? '#111827' : 'transparent',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          transition: 'all 0.12s ease'
                        }}>
                          {item.done && <Check size={11} color="#ffffff" strokeWidth={3} />}
                        </div>
                        <span style={{
                          fontSize: '13.5px',
                          color: item.done ? '#9ca3af' : '#374151',
                          textDecoration: item.done ? 'line-through' : 'none',
                          lineHeight: 1.4
                        }}>
                          {item.text}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Paragraph Content */}
                {note.content && (
                  <p style={{
                    fontSize: '13.5px',
                    color: '#4b5563',
                    lineHeight: 1.55,
                    margin: '0 0 14px 0',
                    whiteSpace: 'pre-line'
                  }}>
                    {note.content}
                  </p>
                )}
              </div>

              {/* Timestamp Footer */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '11.5px',
                color: '#9ca3af',
                paddingTop: '10px',
                borderTop: '1px solid #f3f4f6'
              }}>
                <Clock size={12} />
                <span>{note.updated}</span>
              </div>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
