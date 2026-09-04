import React, { useState } from 'react';
import { Plus, Check, Trash2, ArrowLeft } from 'lucide-react';

export default function DuressView({ onLockAgain }) {
  const [notes, setNotes] = useState([
    { id: 1, text: 'Buy groceries: Garlic, onions, tomatoes, rice 5kg', done: true },
    { id: 2, text: 'Schedule dentist appointment for Tuesday', done: false },
    { id: 3, text: 'Chicken adobo recipe ingredients (soy sauce, vinegar, bay leaves)', done: false }
  ]);
  const [inputText, setInputText] = useState('');

  const addNote = () => {
    if (!inputText.trim()) return;
    setNotes([...notes, { id: Date.now(), text: inputText.trim(), done: false }]);
    setInputText('');
  };

  const toggleDone = (id) => {
    setNotes(notes.map(n => n.id === id ? { ...n, done: !n.done } : n));
  };

  const deleteNote = (id) => {
    setNotes(notes.filter(n => n.id !== id));
  };

  return (
    <div style={{ maxWidth: '480px', margin: '20px auto', padding: '20px', background: 'var(--bg-primary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-divider)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ fontSize: '18px', fontWeight: 600 }}>My Quick Notes</h2>
        <button className="btn btn-secondary" onClick={onLockAgain} style={{ fontSize: '12px', padding: '6px 12px' }}>
          <ArrowLeft size={14} />
          <span>Lock App</span>
        </button>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <input
          type="text"
          className="google-search-input"
          style={{ border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', padding: '8px 12px' }}
          placeholder="Add a new reminder or note..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addNote()}
        />
        <button className="btn btn-primary" onClick={addNote} style={{ padding: '8px 16px' }}>
          <Plus size={16} />
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {notes.map(note => (
          <div
            key={note.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 14px',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              textDecoration: note.done ? 'line-through' : 'none',
              color: note.done ? 'var(--text-tertiary)' : 'var(--text-primary)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', flex: 1 }} onClick={() => toggleDone(note.id)}>
              <div style={{ width: 20, height: 20, borderRadius: 4, border: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: note.done ? 'var(--google-blue)' : 'transparent' }}>
                {note.done && <Check size={14} color="#ffffff" />}
              </div>
              <span style={{ fontSize: '14px' }}>{note.text}</span>
            </div>
            <button onClick={() => deleteNote(note.id)} style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer', padding: 4 }}>
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
