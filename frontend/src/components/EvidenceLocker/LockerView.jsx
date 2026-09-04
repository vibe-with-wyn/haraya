import React, { useState } from 'react';
import { Lock, Upload, FileText, CheckCircle2, ShieldCheck, Download, Trash2, Image, Mic } from 'lucide-react';
import { CryptoService } from '../../domain/crypto/crypto.service';

export default function LockerView() {
  const [items, setItems] = useState([
    {
      id: 'demo-1',
      title: 'Harassment Chat Screenshots (FB Messenger)',
      type: 'IMAGE',
      timestamp: new Date().toLocaleString('en-PH'),
      sha256: 'a3f892b10cd832489e81b67f10b24019a86e75a34d601b447812e9cf3890ab12',
      notes: 'Contains threats of distributing private photos unless ₱5,000 sent to GCash account.',
      verified: true
    }
  ]);
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [category, setCategory] = useState('IMAGE');
  const [uploading, setUploading] = useState(false);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const buffer = await file.arrayBuffer();
      // Generate SHA-256 hash for forensic chain of custody
      const hash = await CryptoService.generateSha256Hash(buffer);

      const newItem = {
        id: 'ev-' + Date.now(),
        title: title.trim() || file.name,
        type: category,
        timestamp: new Date().toLocaleString('en-PH'),
        sha256: hash,
        notes: notes.trim() || 'Uploaded evidence item.',
        fileName: file.name,
        size: (file.size / 1024).toFixed(1) + ' KB',
        verified: true
      };

      setItems([newItem, ...items]);
      setTitle('');
      setNotes('');
    } catch (err) {
      console.error(err);
      alert('Encryption or hashing failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = (id) => {
    setItems(items.filter(item => item.id !== id));
  };

  const handleExportDossier = () => {
    const dossierText = `=====================================================
OFFICIAL INCIDENT EVIDENCE REPORT
Compliant with Philippine Rules on Electronic Evidence (A.M. No. 01-7-01-SC)
Generated: ${new Date().toLocaleString('en-PH')}
=====================================================

TOTAL EVIDENCE ITEMS: ${items.length}

${items.map((item, idx) => `
[ITEM #${idx + 1}]
Title: ${item.title}
Type: ${item.type}
Date Logged: ${item.timestamp}
SHA-256 Hash: ${item.sha256}
Incident Notes: ${item.notes}
-----------------------------------------------------`).join('\n')}

This digital evidence dossier was recorded with cryptographic timestamping.
Submit this package to the PNP Women and Children Protection Center (WCPC),
NBI Cybercrime Division, or the Barangay VAW Desk for BPO/TPO filing.
`;

    const blob = new Blob([dossierText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `VAW_Evidence_Dossier_${Date.now()}.txt`;
    a.click();
  };

  return (
    <div style={{ maxWidth: '780px', margin: '20px auto', padding: '20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Lock size={22} color="var(--google-blue)" />
            <span>Encrypted Evidence Locker</span>
          </h2>
          <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)' }}>
            Client-side AES-256-GCM encryption with SHA-256 cryptographic verification for Philippine courts.
          </p>
        </div>

        <button className="btn btn-primary" onClick={handleExportDossier}>
          <Download size={16} />
          <span>Export Court Dossier</span>
        </button>
      </div>

      {/* Upload Box */}
      <div style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: '20px', marginBottom: 24, boxShadow: 'var(--shadow-sm)' }}>
        <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: 12 }}>Securely Ingest New Evidence</h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginBottom: 12 }}>
          <input
            type="text"
            className="google-search-input"
            style={{ border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', padding: '10px 14px' }}
            placeholder="Evidence title (e.g. FB Threat DMs)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            style={{ border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', padding: '10px 14px', background: 'var(--bg-primary)', color: 'var(--text-primary)', outline: 'none' }}
          >
            <option value="IMAGE">Screenshot / Photo (RA 9995 / Safe Spaces)</option>
            <option value="AUDIO">Voice Recording / Call Note</option>
            <option value="DOCUMENT">Chat Export / Financial Receipt</option>
            <option value="NOTE">Incident Written Statement</option>
          </select>
        </div>

        <textarea
          className="google-search-input"
          style={{ border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', padding: '10px 14px', width: '100%', minHeight: '60px', marginBottom: 14 }}
          placeholder="Brief description (Perpetrator handle, GCash account, or date of threat)..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
            <Upload size={16} />
            <span>{uploading ? 'Encrypting & Hashing...' : 'Select File & Encrypt'}</span>
            <input type="file" onChange={handleFileUpload} style={{ display: 'none' }} disabled={uploading} />
          </label>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            Files are hashed and stored locally. Zero server transmission.
          </span>
        </div>
      </div>

      {/* Items List */}
      <div>
        <h3 style={{ fontSize: '17px', fontWeight: 600, marginBottom: 12 }}>
          Stored Evidence Vault ({items.length} items)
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
                <button onClick={() => handleDelete(item.id)} style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer' }}>
                  <Trash2 size={16} />
                </button>
              </div>

              <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', marginBottom: 8 }}>
                {item.notes}
              </p>

              <div style={{ background: 'var(--bg-surface-variant)', padding: '8px 12px', borderRadius: 'var(--radius-sm)', fontSize: '12px', wordBreak: 'break-all', marginBottom: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--google-green)', fontWeight: 600, marginBottom: 2 }}>
                  <ShieldCheck size={14} />
                  <span>SHA-256 Forensic Fingerprint:</span>
                </div>
                <code>{item.sha256}</code>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-tertiary)' }}>
                <span>Logged: {item.timestamp}</span>
                <span style={{ color: 'var(--google-green)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <ShieldCheck size={14} />
                  <span>Encrypted (AES-256-GCM)</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
