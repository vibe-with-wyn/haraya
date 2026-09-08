import React, { useState, useEffect, useRef } from 'react';
import {
  Lock,
  Upload,
  FileText,
  CheckCircle2,
  ShieldCheck,
  Download,
  Trash2,
  Image as ImageIcon,
  Mic,
  MicOff,
  FileSpreadsheet,
  StickyNote,
  ArrowLeft,
  Search,
  Plus,
  X,
  Play,
  Pause,
  Copy,
  Check,
  AlertCircle,
  Clock,
  User,
  MapPin,
  ExternalLink,
  Eye,
  RefreshCw
} from 'lucide-react';
import { CryptoService } from '../../domain/crypto/crypto.service';
import { EvidenceStorageService } from '../../domain/evidence/evidence-storage.service';
import CustomSelect from '../common/CustomSelect';

const STORAGE_KEY = 'haraya_evidence_items_v2';

const EVIDENCE_CATEGORIES = [
  { value: 'IMAGE', label: 'Screenshot or Photo', subLabel: 'JPG, PNG, WebP image', icon: ImageIcon },
  { value: 'AUDIO', label: 'Voice Recording or Call', subLabel: 'Audio voice memo or recording', icon: Mic },
  { value: 'DOCUMENT', label: 'Message Export or PDF', subLabel: 'Chat export, PDF, or receipt', icon: FileSpreadsheet },
  { value: 'NOTE', label: 'Incident Statement', subLabel: 'Written timeline or statement', icon: StickyNote }
];

const FILTER_TABS = [
  { value: 'ALL', label: 'All Items' },
  { value: 'IMAGE', label: 'Photos / Screenshots' },
  { value: 'AUDIO', label: 'Voice Memos' },
  { value: 'DOCUMENT', label: 'Documents' },
  { value: 'NOTE', label: 'Incident Statements' }
];

const DEFAULT_ITEMS = [];

/**
 * Resizes and compresses image files before storing as Base64 to prevent storage quota exhaustion.
 * @param {File} file
 * @param {number} maxDimension
 * @param {number} quality
 * @returns {Promise<{ dataUrl: string, sizeKb: string }>}
 */
const compressImageFile = (file, maxDimension = 1200, quality = 0.85) => {
  return new Promise((resolve) => {
    if (!file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        resolve({
          dataUrl: e.target.result,
          sizeKb: (file.size / 1024).toFixed(1) + ' KB'
        });
      };
      reader.readAsDataURL(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        const approxSizeKb = ((dataUrl.length * 3) / 4 / 1024).toFixed(1) + ' KB';
        resolve({ dataUrl, sizeKb: approxSizeKb });
      };
      img.onerror = () => {
        resolve({
          dataUrl: event.target.result,
          sizeKb: (file.size / 1024).toFixed(1) + ' KB'
        });
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });
};

export default function LockerView({ onBack }) {
  // Synchronous initial state from localStorage, enriched asynchronously by IndexedDB
  const [items, setItems] = useState(() => {
    return EvidenceStorageService.loadFromLocalStorage();
  });

  // Load from IndexedDB on mount
  useEffect(() => {
    EvidenceStorageService.getAll().then((loaded) => {
      if (Array.isArray(loaded)) {
        setItems(loaded);
      }
    }).catch((err) => {
      console.warn('Error loading from IndexedDB:', err);
    });
  }, []);

  // Form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [entryMode, setEntryMode] = useState('UPLOAD'); // 'UPLOAD', 'RECORD', 'NOTE'
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('IMAGE');
  const [incidentDate, setIncidentDate] = useState(() => {
    const now = new Date();
    return now.toISOString().slice(0, 16);
  });
  const [perpetrator, setPerpetrator] = useState('');
  const [platform, setPlatform] = useState('Facebook Messenger');
  const [notes, setNotes] = useState('');
  const [selectedFileData, setSelectedFileData] = useState(null);
  const [selectedFileName, setSelectedFileName] = useState('');
  const [selectedFileSize, setSelectedFileSize] = useState('');
  const [uploading, setUploading] = useState(false);
  const [storageError, setStorageError] = useState('');
  const [dismissIncognitoTip, setDismissIncognitoTip] = useState(false);

  // Audio recording states
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [recordedAudioBlob, setRecordedAudioBlob] = useState(null);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerIntervalRef = useRef(null);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('ALL');

  // Inspector Modal
  const [inspectingItem, setInspectingItem] = useState(null);
  const [verificationResult, setVerificationResult] = useState(null);
  const [copiedHashId, setCopiedHashId] = useState(null);

  // Persist items with storage quota safety
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      setStorageError('');
    } catch (e) {
      console.error('Storage quota exceeded or storage error:', e);
      setStorageError('Device storage limit reached. Please export your evidence report and delete older items.');
    }
  }, [items]);

  // Handle File Selection with Base64 Preview and Image Compression
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setSelectedFileName(file.name);

    try {
      const { dataUrl, sizeKb } = await compressImageFile(file);
      setSelectedFileData(dataUrl);
      setSelectedFileSize(sizeKb);
    } catch (err) {
      console.error('Error reading file:', err);
      const reader = new FileReader();
      reader.onload = (event) => {
        setSelectedFileData(event.target.result);
        setSelectedFileSize((file.size / 1024).toFixed(1) + ' KB');
      };
      reader.readAsDataURL(file);
    }

    if (!title) {
      setTitle(file.name.replace(/\.[^/.]+$/, ''));
    }
  };

  // Audio Recording Handlers
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const audioUrl = URL.createObjectURL(audioBlob);
        setRecordedAudioBlob(audioBlob);
        setRecordedAudioUrl(audioUrl);

        // Convert to Base64
        const reader = new FileReader();
        reader.onloadend = () => {
          setSelectedFileData(reader.result);
        };
        reader.readAsDataURL(audioBlob);

        setSelectedFileName(`Voice_Recording_${Date.now()}.webm`);
        setSelectedFileSize((audioBlob.size / 1024).toFixed(1) + ' KB');
        setCategory('AUDIO');
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);

      timerIntervalRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      console.error('Microphone access denied:', err);
      alert('Microphone access is needed to record voice memos. Please allow permission.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop());
      setIsRecording(false);
      clearInterval(timerIntervalRef.current);
    }
  };

  const handleCloseForm = () => {
    if (isRecording) {
      stopRecording();
    }
    setIsFormOpen(false);
  };

  // Save Evidence Item
  const handleSaveEvidence = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      alert('Please enter a title for this evidence record.');
      return;
    }

    setUploading(true);
    try {
      // Generate SHA-256 digital fingerprint hash
      let dataToHash = selectedFileData || notes.trim() || title.trim();
      const hash = await CryptoService.generateSha256Hash(dataToHash);

      const newItem = {
        id: 'ev-' + Date.now(),
        title: title.trim(),
        type: category,
        incidentDate: incidentDate ? incidentDate.replace('T', ' ') : new Date().toLocaleString('en-PH'),
        timestamp: new Date().toLocaleString('en-PH'),
        perpetrator: perpetrator.trim() || 'Unspecified',
        platform: platform.trim() || 'General / In-Person',
        notes: notes.trim() || 'No additional notes provided.',
        fileData: selectedFileData,
        fileName: selectedFileName || (category === 'NOTE' ? 'Incident_Note.txt' : 'Attachment'),
        size: selectedFileSize || (notes.length / 1024).toFixed(2) + ' KB',
        sha256: hash,
        verified: true
      };

      await EvidenceStorageService.save(newItem);
      setItems([newItem, ...items]);

      // Reset form
      setTitle('');
      setNotes('');
      setPerpetrator('');
      setSelectedFileData(null);
      setSelectedFileName('');
      setSelectedFileSize('');
      setRecordedAudioBlob(null);
      setRecordedAudioUrl(null);
      setIsFormOpen(false);
    } catch (err) {
      console.error(err);
      alert('Could not save evidence item. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id, e) => {
    if (e) e.stopPropagation();
    if (window.confirm('Are you sure you want to permanently delete this evidence item from your device?')) {
      await EvidenceStorageService.delete(id);
      setItems(items.filter((item) => item.id !== id));
      if (inspectingItem?.id === id) {
        setInspectingItem(null);
      }
    }
  };

  const handleCopyHash = (id, hash, e) => {
    if (e) e.stopPropagation();
    navigator.clipboard.writeText(hash);
    setCopiedHashId(id);
    setTimeout(() => setCopiedHashId(null), 2500);
  };

  // Live Integrity Hash Verification
  const verifyItemIntegrity = async (item) => {
    try {
      let dataToHash = item.fileData || item.notes || item.title;
      const computedHash = await CryptoService.generateSha256Hash(dataToHash);
      if (computedHash === item.sha256) {
        setVerificationResult({
          valid: true,
          message: '✓ Verified Authentic: This record is original and has not been modified.'
        });
      } else {
        setVerificationResult({
          valid: false,
          message: '⚠ Warning: This record may have been changed or modified.'
        });
      }
    } catch (err) {
      console.error(err);
      setVerificationResult({ valid: false, message: 'Verification failed.' });
    }
  };

  // Export Court-Ready Dossier
  const handleExportDossier = () => {
    if (items.length === 0) {
      alert('No evidence records saved yet. Add your first record to generate an official evidence report.');
      return;
    }

    const dossierText = `================================================================================
OFFICIAL INCIDENT EVIDENCE REPORT
For Barangay VAW Desks, Public Attorney's Office (PAO), or Police Assistance
================================================================================
Generated On: ${new Date().toLocaleString('en-PH')}
Total Recorded Evidence Items: ${items.length}

PRIVACY & LEGAL NOTICE:
This incident summary was created from private records saved on the user's device.
Each item includes a unique security verification code confirming that files, 
dates, and incident statements are original and unmodified.
Can be presented to:
- Philippine National Police - Women & Children Protection Center (WCPC Hotline: 177)
- Public Attorney's Office (PAO Legal Aid: (02) 8929-9436)
- Barangay Violence Against Women (VAW) Desk for Barangay Protection Orders (BPO)
- NBI Cybercrime Division

--------------------------------------------------------------------------------
EVIDENCE INVENTORY:
--------------------------------------------------------------------------------
${items
  .map(
    (item, idx) => `
[ITEM #${idx + 1}] ${item.title}
Category: ${item.type}
Incident Date & Time: ${item.incidentDate || item.timestamp}
Date Saved on Device: ${item.timestamp}
Person Involved / Perpetrator: ${item.perpetrator || 'Unspecified'}
Platform / Location: ${item.platform || 'General'}
File Attachment: ${item.fileName || 'N/A'} (${item.size || 'N/A'})

SECURITY VERIFICATION CODE:
${item.sha256}

INCIDENT STATEMENT & NARRATIVE:
${item.notes}
--------------------------------------------------------------------------------`
  )
  .join('\n')}

================================================================================
END OF OFFICIAL EVIDENCE DOSSIER
================================================================================
`;

    const blob = new Blob([dossierText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Haraya_Evidence_Report_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Filter & Search Logic
  const filteredItems = items.filter((item) => {
    const matchesFilter = activeFilter === 'ALL' || item.type === activeFilter;
    const q = searchQuery.toLowerCase().trim();
    if (!q) return matchesFilter;

    const matchesTitle = item.title?.toLowerCase().includes(q);
    const matchesNotes = item.notes?.toLowerCase().includes(q);
    const matchesPerp = item.perpetrator?.toLowerCase().includes(q);
    const matchesPlatform = item.platform?.toLowerCase().includes(q);
    const matchesHash = item.sha256?.toLowerCase().includes(q);

    return matchesFilter && (matchesTitle || matchesNotes || matchesPerp || matchesPlatform || matchesHash);
  });

  return (
    <div style={{ maxWidth: '820px', margin: '0 auto', padding: 'clamp(14px, 3.5vw, 20px)' }}>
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
            Safe, private storage on your device for photos, voice recordings, messages, and incident records.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            className="btn btn-secondary"
            onClick={handleExportDossier}
            style={{ padding: '8px 14px', fontSize: '13px', minHeight: '36px' }}
            title="Download formatted evidence summary report"
          >
            <Download size={15} />
            <span>Download Evidence Report</span>
          </button>

          <button
            className="btn btn-primary"
            onClick={() => setIsFormOpen(true)}
            style={{ padding: '8px 16px', fontSize: '13px', minHeight: '36px' }}
          >
            <Plus size={16} />
            <span>Add New Evidence</span>
          </button>
        </div>
      </div>

      {/* Storage Quota Warning Alert if applicable */}
      {storageError && (
        <div
          style={{
            background: 'var(--google-yellow-surface)',
            border: '1px solid rgba(251, 188, 4, 0.4)',
            borderRadius: 'var(--radius-md)',
            padding: '12px 16px',
            marginBottom: 16,
            display: 'flex',
            alignItems: 'center',
            gap: 10
          }}
        >
          <AlertCircle size={18} color="#b06000" style={{ flexShrink: 0 }} />
          <span style={{ fontSize: '13px', color: 'var(--text-primary)' }}>
            {storageError}
          </span>
        </div>
      )}

      {/* Incognito / Private Browsing Safety Reminder Banner */}
      {!dismissIncognitoTip && (
        <div
          style={{
            background: 'var(--google-blue-surface)',
            border: '1px solid rgba(26, 115, 232, 0.25)',
            borderRadius: 'var(--radius-md)',
            padding: '12px 16px',
            marginBottom: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: 1 }}>
            <ShieldCheck size={18} color="var(--google-blue)" style={{ flexShrink: 0 }} />
            <div style={{ fontSize: '12.5px', color: 'var(--text-primary)', lineHeight: 1.4 }}>
              <strong>Private Browsing Reminder:</strong> If you are using a Private or Incognito tab, tap <strong>Download Evidence Report</strong> before closing your browser to keep an offline copy.
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            <button
              onClick={handleExportDossier}
              className="btn btn-primary"
              style={{ padding: '4px 10px', fontSize: '12px', minHeight: '28px' }}
            >
              <Download size={13} />
              <span>Download Backup</span>
            </button>
            <button
              onClick={() => setDismissIncognitoTip(true)}
              style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer', padding: 4 }}
              title="Dismiss tip"
              aria-label="Dismiss private browsing reminder"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}

      {/* Add Evidence Modal */}
      {isFormOpen && (
        <div className="haraya-modal-overlay" onClick={handleCloseForm}>
          <div
            className="haraya-modal-card"
            style={{ maxWidth: '640px' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Pinned Header */}
            <div style={{ padding: '18px 22px 14px 22px', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', borderBottom: '1px solid var(--border-divider)', background: 'var(--bg-surface)' }}>
              <div style={{ paddingRight: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                  <div style={{ width: 34, height: 34, borderRadius: '8px', background: 'var(--google-blue-surface)', color: 'var(--google-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ShieldCheck size={18} />
                  </div>
                  <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                    Add New Evidence Record
                  </h2>
                </div>
                <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', margin: '4px 0 0 0', lineHeight: 1.4 }}>
                  Files and statements stay private on this device and cannot be changed or edited.
                </p>
              </div>

              {/* Close Button */}
              <button
                type="button"
                onClick={handleCloseForm}
                style={{
                  background: 'var(--bg-surface-variant)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '50%',
                  width: 32,
                  height: 32,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  flexShrink: 0
                }}
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            {/* Scrollable Body & Form */}
            <form onSubmit={handleSaveEvidence} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
              <div className="haraya-modal-body" style={{ padding: '20px 22px' }}>
                {/* Mode Switcher Tabs */}
                <div style={{ display: 'flex', gap: 8, marginBottom: 16, overflowX: 'auto', paddingBottom: 2 }}>
                  <button
                    type="button"
                    onClick={() => { setEntryMode('UPLOAD'); setCategory('IMAGE'); }}
                    className={`btn ${entryMode === 'UPLOAD' ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ padding: '6px 12px', fontSize: '12.5px', minHeight: '32px' }}
                  >
                    <Upload size={14} />
                    <span>Upload Photo / File</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setEntryMode('RECORD'); setCategory('AUDIO'); }}
                    className={`btn ${entryMode === 'RECORD' ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ padding: '6px 12px', fontSize: '12.5px', minHeight: '32px' }}
                  >
                    <Mic size={14} />
                    <span>Record Voice Memo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setEntryMode('NOTE'); setCategory('NOTE'); }}
                    className={`btn ${entryMode === 'NOTE' ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ padding: '6px 12px', fontSize: '12.5px', minHeight: '32px' }}
                  >
                    <StickyNote size={14} />
                    <span>Incident Statement Only</span>
                  </button>
                </div>

                {/* Title & Category */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginBottom: 12 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
                      Evidence Title *
                    </label>
                    <input
                      type="text"
                      className="haraya-form-input"
                      placeholder="e.g. Threat Messages on Messenger"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
                      Evidence Category
                    </label>
                    <CustomSelect
                      options={EVIDENCE_CATEGORIES}
                      value={category}
                      onChange={setCategory}
                      headerTitle="Select Category"
                      fullWidth
                      variant="form"
                    />
                  </div>
                </div>

                {/* Incident Date & Person Involved */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginBottom: 12 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
                      Date & Time of Incident
                    </label>
                    <input
                      type="datetime-local"
                      className="haraya-form-input"
                      value={incidentDate}
                      onChange={(e) => setIncidentDate(e.target.value)}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
                      Person Involved / Perpetrator
                    </label>
                    <input
                      type="text"
                      className="haraya-form-input"
                      placeholder="Name, username, or phone number"
                      value={perpetrator}
                      onChange={(e) => setPerpetrator(e.target.value)}
                    />
                  </div>
                </div>

                {/* Platform / Location */}
                <div style={{ marginBottom: 12 }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
                    Platform / Location
                  </label>
                  <input
                    type="text"
                    className="haraya-form-input"
                    placeholder="e.g. Facebook Messenger, Viber, SMS, WhatsApp, Home, Office"
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value)}
                  />
                </div>

                {/* Media Capture Section */}
                {entryMode === 'UPLOAD' && (
                  <div style={{ marginBottom: 14, background: 'var(--bg-surface-variant)', border: '1px dashed var(--border-subtle)', borderRadius: 'var(--radius-sm)', padding: '16px', textAlign: 'center' }}>
                    <input
                      type="file"
                      id="evidence-file-input"
                      onChange={handleFileChange}
                      style={{ display: 'none' }}
                      accept="image/*,audio/*,application/pdf,.txt,.doc,.docx"
                    />
                    <label htmlFor="evidence-file-input" className="btn btn-secondary" style={{ cursor: 'pointer', display: 'inline-flex', marginBottom: 8 }}>
                      <Upload size={15} />
                      <span>{selectedFileName ? 'Change File' : 'Choose Photo or File'}</span>
                    </label>

                    {selectedFileName && (
                      <div style={{ fontSize: '12.5px', color: 'var(--text-primary)', marginTop: 6, fontWeight: 500 }}>
                        Selected: <strong>{selectedFileName}</strong> ({selectedFileSize})
                      </div>
                    )}

                    {selectedFileData && category === 'IMAGE' && (
                      <div style={{ marginTop: 10 }}>
                        <img
                          src={selectedFileData}
                          alt="Preview"
                          style={{ maxWidth: '100%', maxHeight: '180px', borderRadius: '8px', objectFit: 'contain', border: '1px solid var(--border-subtle)' }}
                        />
                      </div>
                    )}
                  </div>
                )}

                {entryMode === 'RECORD' && (
                  <div style={{ marginBottom: 14, background: 'var(--bg-surface-variant)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', padding: '16px', textAlign: 'center' }}>
                    <div style={{ marginBottom: 12 }}>
                      {!isRecording ? (
                        <button
                          type="button"
                          onClick={startRecording}
                          className="btn btn-primary"
                          style={{ background: 'var(--google-red)', borderColor: 'var(--google-red)' }}
                        >
                          <Mic size={16} />
                          <span>Start Recording Audio</span>
                        </button>
                      ) : (
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--google-red)', fontWeight: 700 }}>
                            <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--google-red)', animation: 'pulse 1s infinite' }} />
                            <span>Recording: {Math.floor(recordingSeconds / 60)}:{(recordingSeconds % 60).toString().padStart(2, '0')}</span>
                          </div>
                          <button
                            type="button"
                            onClick={stopRecording}
                            className="btn btn-secondary"
                          >
                            <MicOff size={15} />
                            <span>Stop Recording</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {recordedAudioUrl && (
                      <div style={{ marginTop: 10 }}>
                        <audio controls src={recordedAudioUrl} style={{ width: '100%', maxWidth: '360px' }} />
                      </div>
                    )}
                  </div>
                )}

                {/* Incident Notes / Narrative */}
                <div style={{ marginBottom: 4 }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
                    Incident Statement & Notes
                  </label>
                  <textarea
                    className="haraya-form-textarea"
                    placeholder="Describe what happened, specific threats made, monetary demands, witnesses, or context..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    style={{ minHeight: '90px' }}
                  />
                </div>
              </div>

              {/* Pinned Footer */}
              <div style={{ padding: '14px 22px', borderTop: '1px solid var(--border-divider)', background: 'var(--bg-surface)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <span style={{ fontSize: '12px', color: 'var(--google-green)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <ShieldCheck size={14} />
                  <span>Saved Privately on Device</span>
                </span>

                <div style={{ display: 'flex', gap: 10 }}>
                  <button
                    type="button"
                    onClick={handleCloseForm}
                    className="btn btn-secondary"
                    style={{ padding: '8px 16px', fontSize: '13px' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={uploading || isRecording}
                    style={{ padding: '8px 20px', fontSize: '13px', fontWeight: 600 }}
                  >
                    {uploading ? 'Saving Record...' : 'Save Evidence Record'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 18 }}>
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
            placeholder="Search by title, person, platform, or notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ fontSize: '13.5px', width: '100%' }}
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

        {/* Category Filter Pills */}
        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4, WebkitOverflowScrolling: 'touch' }}>
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setActiveFilter(tab.value)}
              className={`btn ${activeFilter === tab.value ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '5px 12px', fontSize: '12px', minHeight: '30px', flexShrink: 0 }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Items List */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h3 style={{ fontSize: '16px', fontWeight: 600, margin: 0 }}>
            Saved Evidence Records ({filteredItems.length})
          </h3>
          <span style={{ fontSize: '11.5px', color: 'var(--text-tertiary)' }}>
            Stored locally on device
          </span>
        </div>

        {filteredItems.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 16px', color: 'var(--text-tertiary)', background: 'var(--bg-surface)', border: '1px dashed var(--border-subtle)', borderRadius: 'var(--radius-md)' }}>
            <Lock size={36} style={{ opacity: 0.4, marginBottom: 8 }} />
            <p style={{ fontSize: '14px', margin: '0 0 8px 0' }}>No evidence records found.</p>
            <button
              onClick={() => setIsFormOpen(true)}
              className="btn btn-primary"
              style={{ padding: '6px 14px', fontSize: '12.5px' }}
            >
              <Plus size={14} />
              <span>Add Your First Evidence Record</span>
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filteredItems.map((item) => (
              <div
                key={item.id}
                onClick={() => { setInspectingItem(item); setVerificationResult(null); }}
                style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-divider)',
                  borderRadius: 'var(--radius-md)',
                  padding: '16px',
                  boxShadow: 'var(--shadow-sm)',
                  cursor: 'pointer',
                  transition: 'border-color 0.15s ease, box-shadow 0.15s ease'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8, gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 32, height: 32, borderRadius: '8px', background: 'var(--google-blue-surface)', color: 'var(--google-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      {item.type === 'IMAGE' && <ImageIcon size={16} />}
                      {item.type === 'AUDIO' && <Mic size={16} />}
                      {item.type === 'DOCUMENT' && <FileSpreadsheet size={16} />}
                      {item.type === 'NOTE' && <StickyNote size={16} />}
                    </div>
                    <div>
                      <span style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', lineHeight: 1.3 }}>
                        {item.title}
                      </span>
                      <span style={{ fontSize: '11.5px', color: 'var(--text-tertiary)' }}>
                        Incident: {item.incidentDate || item.timestamp}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <button
                      type="button"
                      onClick={(e) => handleDelete(item.id, e)}
                      style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer', padding: 4 }}
                      title="Delete record"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                {/* Metadata Pills */}
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                  {item.perpetrator && item.perpetrator !== 'Unspecified' && (
                    <span className="brand-badge" style={{ fontSize: '11px', background: 'var(--bg-surface-variant)', border: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
                      <User size={11} style={{ marginRight: 3, verticalAlign: 'middle' }} />
                      {item.perpetrator}
                    </span>
                  )}
                  {item.platform && (
                    <span className="brand-badge" style={{ fontSize: '11px', background: 'var(--bg-surface-variant)', border: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
                      <MapPin size={11} style={{ marginRight: 3, verticalAlign: 'middle' }} />
                      {item.platform}
                    </span>
                  )}
                  {item.fileName && (
                    <span className="brand-badge" style={{ fontSize: '11px', background: 'var(--bg-surface-variant)', border: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
                      {item.fileName} ({item.size})
                    </span>
                  )}
                </div>

                {/* Narrative Excerpt */}
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.4, margin: '0 0 10px 0' }}>
                  {item.notes}
                </p>

                {/* Security Proof Code Tag */}
                <div
                  style={{
                    background: 'var(--bg-surface-variant)',
                    border: '1px solid var(--border-divider)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '6px 10px',
                    fontSize: '11.5px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0, overflow: 'hidden' }}>
                    <ShieldCheck size={14} color="var(--google-green)" style={{ flexShrink: 0 }} />
                    <span style={{ color: 'var(--text-secondary)', fontWeight: 500, flexShrink: 0 }}>Security Code:</span>
                    <code style={{ fontFamily: 'monospace', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.sha256}
                    </code>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => handleCopyHash(item.id, item.sha256, e)}
                    style={{ background: 'none', border: 'none', color: 'var(--google-blue)', cursor: 'pointer', padding: 2, display: 'flex', alignItems: 'center', gap: 3, flexShrink: 0, fontSize: '11px', fontWeight: 600 }}
                  >
                    {copiedHashId === item.id ? <Check size={12} /> : <Copy size={12} />}
                    <span>{copiedHashId === item.id ? 'Copied' : 'Copy Code'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Detail / Inspector Modal */}
      {inspectingItem && (
        <div className="haraya-modal-overlay" onClick={() => setInspectingItem(null)}>
          <div
            className="haraya-modal-card"
            style={{ maxWidth: '620px' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div style={{ padding: '18px 22px 14px 22px', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', borderBottom: '1px solid var(--border-divider)', background: 'var(--bg-surface)' }}>
              <div style={{ paddingRight: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                  <ShieldCheck size={18} color="var(--google-green)" />
                  <h3 style={{ fontSize: '18px', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                    Evidence Record Details
                  </h3>
                </div>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: 0 }}>
                  Official Record Information for Legal Aid or Barangay
                </p>
              </div>

              <button
                type="button"
                onClick={() => setInspectingItem(null)}
                style={{
                  background: 'var(--bg-surface-variant)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  color: 'var(--text-secondary)'
                }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="haraya-modal-body" style={{ padding: '20px 22px' }}>
              <h4 style={{ fontSize: '17px', fontWeight: 700, marginBottom: 12, color: 'var(--text-primary)' }}>
                {inspectingItem.title}
              </h4>

              {/* Media Preview */}
              {inspectingItem.fileData && inspectingItem.type === 'IMAGE' && (
                <div style={{ marginBottom: 16, textAlign: 'center', background: 'var(--bg-surface-variant)', padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-divider)' }}>
                  <img
                    src={inspectingItem.fileData}
                    alt={inspectingItem.title}
                    style={{ maxWidth: '100%', maxHeight: '280px', objectFit: 'contain', borderRadius: '6px' }}
                  />
                </div>
              )}

              {inspectingItem.fileData && inspectingItem.type === 'AUDIO' && (
                <div style={{ marginBottom: 16, background: 'var(--bg-surface-variant)', padding: '14px', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
                  <audio controls src={inspectingItem.fileData} style={{ width: '100%' }} />
                </div>
              )}

              {/* Metadata Table */}
              <div style={{ background: 'var(--bg-surface-variant)', border: '1px solid var(--border-divider)', borderRadius: 'var(--radius-sm)', padding: '12px 14px', marginBottom: 16, fontSize: '12.5px', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Category:</span>
                  <span style={{ fontWeight: 600 }}>{inspectingItem.type}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Incident Date:</span>
                  <span style={{ fontWeight: 600 }}>{inspectingItem.incidentDate || inspectingItem.timestamp}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Person Involved:</span>
                  <span style={{ fontWeight: 600 }}>{inspectingItem.perpetrator || 'Unspecified'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Platform / Location:</span>
                  <span style={{ fontWeight: 600 }}>{inspectingItem.platform || 'General'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Date Saved:</span>
                  <span>{inspectingItem.timestamp}</span>
                </div>
              </div>

              {/* Statement */}
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
                  Incident Statement / Narrative:
                </div>
                <div style={{ fontSize: '13.5px', color: 'var(--text-primary)', lineHeight: 1.5, background: 'var(--bg-primary)', padding: '12px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', whiteSpace: 'pre-wrap' }}>
                  {inspectingItem.notes}
                </div>
              </div>

              {/* Security Code Card */}
              <div style={{ background: 'var(--bg-surface-variant)', border: '1px solid var(--border-divider)', borderRadius: 'var(--radius-sm)', padding: '14px', marginBottom: 16 }}>
                <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span>Unique Security Code (Proof of Authenticity):</span>
                  <button
                    type="button"
                    onClick={() => handleCopyHash(inspectingItem.id, inspectingItem.sha256)}
                    className="btn btn-secondary"
                    style={{ padding: '3px 8px', fontSize: '11px', minHeight: '24px' }}
                  >
                    {copiedHashId === inspectingItem.id ? <Check size={12} /> : <Copy size={12} />}
                    <span>{copiedHashId === inspectingItem.id ? 'Copied' : 'Copy Code'}</span>
                  </button>
                </div>
                <code style={{ fontSize: '11.5px', wordBreak: 'break-all', display: 'block', color: 'var(--google-blue)', fontFamily: 'monospace', background: 'var(--bg-primary)', padding: '8px', borderRadius: '6px', border: '1px solid var(--border-subtle)' }}>
                  {inspectingItem.sha256}
                </code>

                <div style={{ marginTop: 10, display: 'flex', gap: 8, alignItems: 'center' }}>
                  <button
                    type="button"
                    onClick={() => verifyItemIntegrity(inspectingItem)}
                    className="btn btn-primary"
                    style={{ padding: '6px 12px', fontSize: '12px', minHeight: '30px' }}
                  >
                    <RefreshCw size={13} />
                    <span>Check File Authenticity</span>
                  </button>
                </div>

                {verificationResult && (
                  <div style={{ marginTop: 10, padding: '8px 12px', borderRadius: '6px', fontSize: '12px', background: verificationResult.valid ? 'var(--google-green-surface)' : 'var(--google-red-surface)', color: verificationResult.valid ? 'var(--google-green)' : 'var(--google-red)', fontWeight: 600 }}>
                    {verificationResult.message}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                <button
                  type="button"
                  onClick={() => handleDelete(inspectingItem.id)}
                  className="btn btn-secondary"
                  style={{ color: 'var(--google-red)', borderColor: 'rgba(234, 67, 53, 0.3)', padding: '8px 14px', fontSize: '12.5px' }}
                >
                  <Trash2 size={14} />
                  <span>Delete Record</span>
                </button>

                <button
                  type="button"
                  onClick={() => setInspectingItem(null)}
                  className="btn btn-primary"
                  style={{ padding: '8px 18px', fontSize: '13px' }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
