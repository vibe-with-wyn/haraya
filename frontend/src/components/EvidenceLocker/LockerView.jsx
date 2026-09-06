import React, { useState, useEffect } from 'react';
import { Lock, Upload, FileText, CheckCircle2, ShieldCheck, Download, Trash2, Image, Mic, FileSpreadsheet, StickyNote, ArrowLeft } from 'lucide-react';
import { CryptoService } from '../../domain/crypto/crypto.service';
import CustomSelect from '../common/CustomSelect';

const STORAGE_KEY = 'haraya_evidence_items';

const EVIDENCE_CATEGORIES = [
  { value: 'IMAGE', label: 'Screenshot or Photo', subLabel: 'JPG, PNG, WebP image', icon: Image },
  { value: 'AUDIO', label: 'Voice Recording or Call', subLabel: 'Audio voice memo or call', icon: Mic },
  { value: 'DOCUMENT', label: 'Message Export or Receipt', subLabel: 'Chat log, PDF, or receipt', icon: FileSpreadsheet },
  { value: 'NOTE', label: 'Written Incident Note', subLabel: 'Personal statement or timeline', icon: StickyNote }
];

const DEFAULT_ITEMS = [
  {
    id: 'demo-1',
    title: 'Harassment Chat Screenshots (FB Messenger)',
    type: 'IMAGE',
    timestamp: new Date().toLocaleString('en-PH'),
    sha256: 'a3f892b10cd832489e81b67f10b24019a86e75a34d601b447812e9cf3890ab12',
    notes: 'Threats to share private photos unless ₱5,000 is sent.',
    verified: true
  }
];

export default function LockerView({ onBack }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Failed to load saved evidence:', e);
    }
    return DEFAULT_ITEMS;
  });

  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [category, setCategory] = useState('IMAGE');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.error('Failed to persist evidence items:', e);
    }
  }, [items]);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const buffer = await file.arrayBuffer();
      // Generate authenticity fingerprint hash
      const hash = await CryptoService.generateSha256Hash(buffer);

      const newItem = {
        id: 'ev-' + Date.now(),
        title: title.trim() || file.name,
        type: category,
        timestamp: new Date().toLocaleString('en-PH'),
        sha256: hash,
        notes: notes.trim() || 'Uploaded item.',
        fileName: file.name,
        size: (file.size / 1024).toFixed(1) + ' KB',
        verified: true
      };

      setItems([newItem, ...items]);
      setTitle('');
      setNotes('');
    } catch (err) {
      console.error(err);
      alert('Could not save file. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this item from your private locker?')) {
      setItems(items.filter(item => item.id !== id));
    }
  };

  const handleExportDossier = () => {
    const dossierText = `=====================================================
OFFICIAL INCIDENT EVIDENCE REPORT
Generated: ${new Date().toLocaleString('en-PH')}
=====================================================

TOTAL SAVED ITEMS: ${items.length}

${items.map((item, idx) => `
[ITEM #${idx + 1}]
Title: ${item.title}
Type: ${item.type}
Date Logged: ${item.timestamp}
File Fingerprint (Authenticity Code): ${item.sha256}
Incident Notes: ${item.notes}
-----------------------------------------------------`).join('\n')}

This evidence summary is saved locally on the user's phone.
Can be submitted to the PNP Women's Desk (177), NBI Cybercrime Division,
or the local Barangay VAW Desk for protection orders.
`;

    const blob = new Blob([dossierText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Evidence_Report_${Date.now()}.txt`;
    a.click();
  };

  return (
    <div style={{ maxWidth: '780px', margin: '0 auto', padding: 'clamp(14px, 3.5vw, 20px)' }}>
      {/* Back Navigation Button */}
      {onBack && (
        <button
          onClick={onBack}
          className="btn btn-secondary"
          style={{ marginBottom: 16, padding: '6px 14px', fontSize: '13px' }}
        >
          <ArrowLeft size={15} />
          <span>Back to Dashboard</span>
        </button>
      )}

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontSize: 'clamp(19px, 4.5vw, 22px)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8, margin: '0 0 4px 0' }}>
            <Lock size={20} color="var(--google-blue)" />
            <span>Private Evidence Locker</span>
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>
            Save screenshots, photos, and messages safely on your phone.
          </p>
        </div>

        <button className="btn btn-primary" onClick={handleExportDossier} style={{ padding: '8px 16px', fontSize: '13px', minHeight: '36px' }}>
          <Download size={15} />
          <span>Download Summary</span>
        </button>
      </div>

      {/* Upload Box */}
      <div style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: 'clamp(16px, 4vw, 20px)', marginBottom: 20, boxShadow: 'var(--shadow-sm)' }}>
        <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: 12, marginTop: 0 }}>Add New File or Screenshot</h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginBottom: 12 }}>
          <input
            type="text"
            className="google-search-input"
            style={{ border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', padding: '10px 14px', background: 'var(--bg-surface-variant)', color: 'var(--text-primary)' }}
            placeholder="Title (e.g. Threat Messages on Facebook)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <CustomSelect
            options={EVIDENCE_CATEGORIES}
            value={category}
            onChange={setCategory}
            placeholder="Select Evidence Type"
            headerTitle="Select Category"
            fullWidth
            variant="form"
            aria-label="Select Evidence Category"
          />
        </div>

        <textarea
          className="google-search-input"
          style={{ border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', padding: '10px 14px', width: '100%', minHeight: '60px', marginBottom: 14, background: 'var(--bg-surface-variant)', color: 'var(--text-primary)' }}
          placeholder="Notes (name of person, account username, GCash number, or date of threat)..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
            <Upload size={16} />
            <span>{uploading ? 'Saving...' : 'Choose File to Save'}</span>
            <input type="file" onChange={handleFileUpload} style={{ display: 'none' }} disabled={uploading} />
          </label>
          <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
            Files stay private on this phone and are never sent to the internet.
          </span>
        </div>
      </div>

      {/* Items List */}
      <div>
        <h3 style={{ fontSize: '17px', fontWeight: 600, marginBottom: 12 }}>
          Saved Files ({items.length})
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {items.map((item) => (
            <div
              key={item.id}
              style={{
                background: 'var(--bg-primary)',
                border: '1px solid var(--border-divider)',
                borderRadius: 'var(--radius-md)',
                padding: '16px',
                boxShadow: 'var(--shadow-sm)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {item.type === 'IMAGE' ? <Image size={18} color="var(--google-blue)" /> : <FileText size={18} color="var(--google-blue)" />}
                  <span style={{ fontSize: '15px', fontWeight: 600 }}>{item.title}</span>
                </div>
                <button onClick={() => handleDelete(item.id)} style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer' }} aria-label="Delete">
                  <Trash2 size={16} />
                </button>
              </div>

              <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', marginBottom: 8 }}>
                {item.notes}
              </p>

              <div style={{ background: 'var(--bg-surface-variant)', padding: '8px 12px', borderRadius: 'var(--radius-sm)', fontSize: '12px', wordBreak: 'break-all', marginBottom: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--google-green)', fontWeight: 600, marginBottom: 2 }}>
                  <ShieldCheck size={14} />
                  <span>Unique File Fingerprint Code:</span>
                </div>
                <code>{item.sha256}</code>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-tertiary)' }}>
                <span>Date Recorded: {item.timestamp}</span>
                <span style={{ color: 'var(--google-green)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <ShieldCheck size={14} />
                  <span>Protected on Device</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
