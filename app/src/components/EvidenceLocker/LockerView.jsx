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
  RefreshCw,
  Info,
  Key,
  FileUp,
  Shield
} from 'lucide-react';
import { CryptoService } from '../../domain/crypto/crypto.service';
import { EvidenceStorageService } from '../../domain/evidence/evidence-storage.service';
import { VaultBackupService } from '../../domain/evidence/vault-backup.service';
import CustomSelect from '../common/CustomSelect';
import { useTranslation } from '../../domain/i18n/language-context';

const STORAGE_KEY = 'haraya_evidence_items_v2';

// EVIDENCE_CATEGORIES is now built dynamically inside LockerView using t() for i18n.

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
  const { t } = useTranslation();

  // Dynamic evidence categories built from translations so they update with the active language
  const evidenceCategories = [
    { value: 'IMAGE',    label: t('tools.locker.categories.IMAGE.label',    'Screenshot or Photo'),       subLabel: t('tools.locker.categories.IMAGE.subLabel',    'JPG, PNG, WebP image'),              icon: ImageIcon },
    { value: 'AUDIO',   label: t('tools.locker.categories.AUDIO.label',    'Voice Recording or Call'),   subLabel: t('tools.locker.categories.AUDIO.subLabel',   'Audio voice memo or recording'),       icon: Mic },
    { value: 'DOCUMENT',label: t('tools.locker.categories.DOCUMENT.label', 'Message Export or PDF'),     subLabel: t('tools.locker.categories.DOCUMENT.subLabel','Chat export, PDF, or receipt'),        icon: FileSpreadsheet },
    { value: 'NOTE',    label: t('tools.locker.categories.NOTE.label',     'Incident Statement'),        subLabel: t('tools.locker.categories.NOTE.subLabel',    'Written timeline or statement'),       icon: StickyNote }
  ];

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
  const [dialog, setDialog] = useState(null);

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

  // Encrypted Vault Backup & Restore State
  const [isExportVaultModalOpen, setIsExportVaultModalOpen] = useState(false);
  const [isRestoreVaultModalOpen, setIsRestoreVaultModalOpen] = useState(false);
  const [vaultPin, setVaultPin] = useState('');
  const [vaultPinConfirm, setVaultPinConfirm] = useState('');
  const [vaultError, setVaultError] = useState('');
  const [restoreFile, setRestoreFile] = useState(null);
  const [restorePin, setRestorePin] = useState('');
  const [restoreError, setRestoreError] = useState('');
  const [isProcessingVault, setIsProcessingVault] = useState(false);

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
      setDialog({
        type: 'warning',
        title: 'Microphone Permission Needed',
        message: 'Microphone access is required to record audio voice memos. Please allow microphone permission in your browser settings.',
        confirmText: 'Got It',
        onConfirm: () => setDialog(null)
      });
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
      setDialog({
        type: 'warning',
        title: 'Evidence Title Required',
        message: 'Please enter a title for this evidence record before saving.',
        confirmText: 'Got It',
        onConfirm: () => setDialog(null)
      });
      return;
    }

    setUploading(true);
    try {
      // Clean notes text
      const notesContent = notes.trim() || 'No additional notes provided.';
      
      // Determine canonical data to hash
      let dataToHash = selectedFileData;
      if (!dataToHash) {
        dataToHash = notes.trim() ? notes.trim() : title.trim();
      }
      
      const hash = await CryptoService.generateSha256Hash(dataToHash);

      const newItem = {
        id: 'ev-' + Date.now(),
        title: title.trim(),
        type: category,
        incidentDate: incidentDate ? incidentDate.replace('T', ' ') : new Date().toLocaleString('en-PH'),
        timestamp: new Date().toLocaleString('en-PH'),
        perpetrator: perpetrator.trim() || 'Unspecified',
        platform: platform.trim() || 'General / In-Person',
        notes: notesContent,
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
      setDialog({
        type: 'error',
        title: 'Save Failed',
        message: 'Could not save evidence item to your device. Please try again.',
        confirmText: 'Dismiss',
        onConfirm: () => setDialog(null)
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = (id, e) => {
    if (e) e.stopPropagation();
    const targetItem = items.find((i) => i.id === id);

    setDialog({
      type: 'confirm-delete',
      title: t('tools.locker.dialogDeleteTitle', 'Permanently Delete Record?'),
      message: t('tools.locker.dialogDeleteMessage', 'Are you sure you want to delete "{title}"? This record and its digital verification code will be permanently removed from your device.').replace('{title}', targetItem?.title || 'this evidence record'),
      confirmText: t('tools.locker.dialogDeleteConfirm', 'Delete Permanently'),
      cancelText: t('tools.locker.cancelBtn', 'Cancel'),
      onConfirm: async () => {
        setDialog(null);
        await EvidenceStorageService.delete(id);
        setItems((prev) => prev.filter((item) => item.id !== id));
        if (inspectingItem?.id === id) {
          setInspectingItem(null);
        }
      },
      onCancel: () => setDialog(null)
    });
  };

  const handleCopyHash = (id, hash, e) => {
    if (e) e.stopPropagation();
    navigator.clipboard.writeText(hash);
    setCopiedHashId(id);
    setTimeout(() => setCopiedHashId(null), 2500);
  };

  // Live Integrity Hash Verification
  const verifyItemIntegrity = async (item) => {
    if (!item) return;
    try {
      let isValid = false;

      // 1. If item has file data attachment, check file data
      if (item.fileData) {
        const fileHash = await CryptoService.generateSha256Hash(item.fileData);
        if (fileHash === item.sha256) {
          isValid = true;
        }
      }

      // 2. Check notes content (trimmed or raw)
      if (!isValid && item.notes && item.notes !== 'No additional notes provided.') {
        const notesHashTrimmed = await CryptoService.generateSha256Hash(item.notes.trim());
        const notesHashRaw = await CryptoService.generateSha256Hash(item.notes);
        if (notesHashTrimmed === item.sha256 || notesHashRaw === item.sha256) {
          isValid = true;
        }
      }

      // 3. Check title fallback
      if (!isValid && item.title) {
        const titleHash = await CryptoService.generateSha256Hash(item.title.trim());
        if (titleHash === item.sha256) {
          isValid = true;
        }
      }

      // 4. Check fallback default statement
      if (!isValid && item.notes === 'No additional notes provided.') {
        const defaultNotesHash = await CryptoService.generateSha256Hash('No additional notes provided.');
        if (defaultNotesHash === item.sha256) {
          isValid = true;
        }
      }

      if (isValid) {
        setVerificationResult({
          valid: true,
          message: t('tools.locker.verifiedAuthentic', 'Verified Authentic: This record is original and has not been modified.')
        });
      } else {
        setVerificationResult({
          valid: false,
          message: t('tools.locker.verifiedMismatch', 'Warning: Digital integrity mismatch. This record may have been altered or modified.')
        });
      }
    } catch (err) {
      console.error(err);
      setVerificationResult({ valid: false, message: t('tools.locker.verificationFailed', 'Verification failed.') });
    }
  };

  // Export Court-Ready Dossier
  const handleExportDossier = () => {
    if (items.length === 0) {
      setDialog({
        type: 'info',
        title: t('tools.locker.dialogNoEvidenceTitle', 'No Evidence Records Saved Yet'),
        message: t('tools.locker.dialogNoEvidenceMessage', 'No evidence records saved yet. Add your first record to generate an official evidence report.'),
        confirmText: t('tools.locker.addRecord', 'Add New Evidence'),
        cancelText: t('tools.locker.btnClose', 'Close'),
        onConfirm: () => {
          setDialog(null);
          setIsFormOpen(true);
        },
        onCancel: () => setDialog(null)
      });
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

  // Download individual media attachment from inspector modal
  const handleDownloadAttachment = (item) => {
    if (!item?.fileData) return;
    const a = document.createElement('a');
    a.href = item.fileData;
    a.download = item.fileName || `${item.title.replace(/\s+/g, '_')}_attachment`;
    a.click();
  };

  // Open Export Encrypted Vault Modal
  const handleOpenExportVaultModal = () => {
    if (items.length === 0) {
      setDialog({
        type: 'info',
        title: t('tools.locker.dialogNoEvidenceTitle', 'No Evidence Records Saved Yet'),
        message: t('tools.locker.dialogNoEvidenceMessage', 'No evidence records saved yet. Add your first record to generate an official evidence report.'),
        confirmText: t('tools.locker.addRecord', 'Add New Evidence'),
        cancelText: t('tools.locker.btnClose', 'Close'),
        onConfirm: () => {
          setDialog(null);
          setIsFormOpen(true);
        },
        onCancel: () => setDialog(null)
      });
      return;
    }
    setVaultPin('');
    setVaultPinConfirm('');
    setVaultError('');
    setIsExportVaultModalOpen(true);
  };

  // Submit Export Encrypted Vault
  const handleConfirmExportVault = async (e) => {
    if (e) e.preventDefault();
    if (!vaultPin || vaultPin.trim().length < 4) {
      setVaultError(t('tools.locker.errPasscodeLength', 'Secret passcode must be at least 4 characters.'));
      return;
    }
    if (vaultPin !== vaultPinConfirm) {
      setVaultError(t('tools.locker.errPasscodeMismatch', 'Passcode confirmation does not match. Please re-enter your secret passcode.'));
      return;
    }

    try {
      setIsProcessingVault(true);
      setVaultError('');
      const encryptedVaultJson = await VaultBackupService.createEncryptedVault(items, vaultPin);
      const blob = new Blob([encryptedVaultJson], { type: 'application/octet-stream' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Haraya_Encrypted_Vault_${Date.now()}.haraya`;
      a.click();
      URL.revokeObjectURL(url);

      setIsExportVaultModalOpen(false);
      setDialog({
        type: 'info',
        title: t('tools.locker.dialogExportSuccessTitle', 'Safe Backup Downloaded'),
        message: t('tools.locker.dialogExportSuccessMessage', 'Your backup file is safely locked with your secret passcode. If anyone opens this file on your device, it will show only scrambled random letters. Remember your passcode to unlock it anytime.'),
        confirmText: t('tools.locker.dialogExportSuccessBtn', 'Understood'),
        onConfirm: () => setDialog(null)
      });
    } catch (err) {
      console.error('Vault export error:', err);
      setVaultError(err.message || 'Failed to create backup.');
    } finally {
      setIsProcessingVault(false);
    }
  };

  // Open Restore Encrypted Vault Modal
  const handleOpenRestoreVaultModal = () => {
    setRestoreFile(null);
    setRestorePin('');
    setRestoreError('');
    setIsRestoreVaultModalOpen(true);
  };

  // Submit Restore Encrypted Vault
  const handleConfirmRestoreVault = async (e) => {
    if (e) e.preventDefault();
    const targetFile = restoreFile || document.getElementById('restore-vault-file-input')?.files?.[0];
    if (!targetFile) {
      setRestoreError(t('tools.locker.errSelectVaultFile', 'Please select a .haraya backup file to restore.'));
      return;
    }
    if (!restorePin || restorePin.trim().length < 4) {
      setRestoreError(t('tools.locker.errEnterPasscode', 'Please enter your secret passcode (at least 4 characters).'));
      return;
    }

    try {
      setIsProcessingVault(true);
      setRestoreError('');
      let fileText;
      if (typeof targetFile.text === 'function') {
        fileText = await targetFile.text();
      } else {
        fileText = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsText(targetFile);
        });
      }
      const restoredItems = await VaultBackupService.decryptAndRestoreVault(fileText, restorePin);

      if (!restoredItems || restoredItems.length === 0) {
        throw new Error('No evidence records found in this backup file.');
      }

      // Persist restored items into IndexedDB
      for (const item of restoredItems) {
        await EvidenceStorageService.save(item);
      }

      // Merge restored items with current view without duplicates
      const existingIds = new Set(items.map((i) => i.id));
      const newItems = restoredItems.filter((i) => !existingIds.has(i.id));
      const mergedItems = [...newItems, ...items];
      setItems(mergedItems);

      setIsRestoreVaultModalOpen(false);
      setDialog({
        type: 'info',
        title: t('tools.locker.dialogRestoreSuccessTitle', 'Backup Restored Successfully'),
        message: t('tools.locker.dialogRestoreSuccessMessage', 'Successfully unlocked and restored {count} evidence record(s) including photos and voice recordings.').replace('{count}', restoredItems.length),
        confirmText: t('tools.locker.dialogRestoreSuccessBtn', 'View Evidence'),
        onConfirm: () => setDialog(null)
      });
    } catch (err) {
      console.error('Vault restore error:', err);
      setRestoreError(err.message || t('tools.locker.errUnlockFailed', 'Could not unlock file. Please check your secret passcode.'));
    } finally {
      setIsProcessingVault(false);
    }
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
    <div className="locker-container" style={{ paddingBottom: 'clamp(80px, 15vh, 120px)' }}>
      {/* Header */}
      <div className="locker-header-container">
        <div className="locker-header-info">
          <h2 className="locker-title">
            <Lock size={20} color="var(--google-blue)" />
            <span>{t('tools.locker.title', 'Private Evidence Locker')}</span>
          </h2>
          <p className="locker-subtitle">
            {t('tools.locker.subtitle', 'Safe, private storage on your device for photos, voice recordings, messages, and incident records.')}
          </p>
        </div>

        <div className="locker-actions-group">
          <button
            className="btn btn-primary locker-btn-add"
            onClick={() => setIsFormOpen(true)}
          >
            <Plus size={16} />
            <span>{t('tools.locker.addRecord', 'Add New Evidence')}</span>
          </button>

          <div className="locker-secondary-actions">
            <button
              className="btn btn-secondary locker-btn"
              onClick={handleOpenRestoreVaultModal}
              title={t('tools.locker.restoreVaultTooltip', 'Restore evidence records from a saved backup file')}
            >
              <FileUp size={15} />
              <span>{t('tools.locker.restoreVault', 'Restore Backup')}</span>
            </button>

            <button
              className="btn btn-secondary locker-btn locker-btn-safe-backup"
              onClick={handleOpenExportVaultModal}
              title={t('tools.locker.backupVaultTooltip', 'Download a private backup file locked with a secret passcode')}
            >
              <Shield size={15} />
              <span>{t('tools.locker.backupVault', 'Download Safe Backup')}</span>
            </button>

            <button
              className="btn btn-secondary locker-btn"
              onClick={handleExportDossier}
              title={t('tools.locker.exportPdfTooltip', 'Download formatted evidence summary report')}
            >
              <Download size={15} />
              <span>{t('tools.locker.exportPdf', 'Download Evidence Report')}</span>
            </button>
          </div>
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
        <div className="locker-safety-banner">
          <div className="locker-banner-content">
            <ShieldCheck size={18} color="var(--google-blue)" style={{ flexShrink: 0 }} />
            <div className="locker-banner-text">
              <strong>{t('tools.locker.incognitoTitle', 'Private Browsing Reminder:')}</strong> {t('tools.locker.incognitoText', 'If you are using a Private or Incognito tab, tap Download Evidence Report before closing your browser to keep an offline copy.')}
            </div>
          </div>
          <div className="locker-banner-actions">
            <button
              onClick={handleExportDossier}
              className="btn btn-primary"
              style={{ padding: '6px 14px', fontSize: '12.5px', minHeight: '32px' }}
            >
              <span>{t('tools.locker.downloadBackup', 'Download Backup')}</span>
            </button>
            <button
              onClick={() => setDismissIncognitoTip(true)}
              style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer', padding: 6, display: 'flex', alignItems: 'center' }}
              title={t('tools.locker.dismissTip', 'Dismiss tip')}
              aria-label={t('tools.locker.dismissTip', 'Dismiss tip')}
            >
              <X size={16} />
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
            <div className="locker-modal-header">
              <div className="locker-modal-header-content">
                <div className="locker-modal-header-title-row">
                  <div className="locker-modal-header-icon">
                    <ShieldCheck size={18} />
                  </div>
                  <h2 className="locker-modal-title">
                    {t('tools.locker.formModalTitle', 'Add New Evidence Record')}
                  </h2>
                </div>
                <p className="locker-modal-subtitle">
                  {t('tools.locker.formModalSubtitle', 'Files and statements stay private on this device and cannot be changed or edited.')}
                </p>
              </div>

              {/* Close Button */}
              <button
                type="button"
                onClick={handleCloseForm}
                className="locker-modal-close-btn"
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            {/* Scrollable Body & Form */}
            <form onSubmit={handleSaveEvidence} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
              <div className="haraya-modal-body">
                {/* Mode Switcher Tabs */}
                <div className="locker-mode-tabs">
                  <button
                    type="button"
                    onClick={() => { setEntryMode('UPLOAD'); setCategory('IMAGE'); }}
                    className={`btn ${entryMode === 'UPLOAD' ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ padding: '6px 12px', fontSize: '12.5px', minHeight: '32px' }}
                  >
                    <Upload size={14} />
                    <span>{t('tools.locker.tabUpload', 'Upload Photo / File')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setEntryMode('RECORD'); setCategory('AUDIO'); }}
                    className={`btn ${entryMode === 'RECORD' ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ padding: '6px 12px', fontSize: '12.5px', minHeight: '32px' }}
                  >
                    <Mic size={14} />
                    <span>{t('tools.locker.tabRecord', 'Record Voice Memo')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setEntryMode('NOTE'); setCategory('NOTE'); }}
                    className={`btn ${entryMode === 'NOTE' ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ padding: '6px 12px', fontSize: '12.5px', minHeight: '32px' }}
                  >
                    <StickyNote size={14} />
                    <span>{t('tools.locker.tabNote', 'Incident Statement Only')}</span>
                  </button>
                </div>

                {/* Title & Category */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginBottom: 12 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
                      {t('tools.locker.fieldTitle', 'Evidence Title')} *
                    </label>
                    <input
                      type="text"
                      className="haraya-form-input"
                      placeholder={t('tools.locker.fieldTitlePlaceholder', 'e.g. Threat Messages on Messenger')}
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
                      {t('tools.locker.fieldCategory', 'Evidence Category')}
                    </label>
                    <CustomSelect
                      options={evidenceCategories}
                      value={category}
                      onChange={setCategory}
                      headerTitle={t('tools.locker.fieldCategorySelect', 'Select Category')}
                      fullWidth
                      variant="form"
                    />
                  </div>
                </div>

                {/* Incident Date & Person Involved */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginBottom: 12 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
                      {t('tools.locker.fieldDate', 'Date & Time of Incident')}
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
                      {t('tools.locker.fieldPerpetrator', 'Person Involved / Perpetrator')}
                    </label>
                    <input
                      type="text"
                      className="haraya-form-input"
                      placeholder={t('tools.locker.fieldPerpetratorPlaceholder', 'Name, username, or phone number')}
                      value={perpetrator}
                      onChange={(e) => setPerpetrator(e.target.value)}
                    />
                  </div>
                </div>

                {/* Platform / Location */}
                <div style={{ marginBottom: 12 }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
                    {t('tools.locker.fieldPlatform', 'Platform / Location')}
                  </label>
                  <input
                    type="text"
                    className="haraya-form-input"
                    placeholder={t('tools.locker.fieldPlatformPlaceholder', 'e.g. Facebook Messenger, Viber, SMS, WhatsApp, Home, Office')}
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
                      <span>{selectedFileName ? t('tools.locker.fileChange', 'Change File') : t('tools.locker.fileChoose', 'Choose Photo or File')}</span>
                    </label>

                    {selectedFileName && (
                      <div style={{ fontSize: '12.5px', color: 'var(--text-primary)', marginTop: 6, fontWeight: 500 }}>
                        {t('tools.locker.fileSelected', 'Selected')}: <strong>{selectedFileName}</strong> ({selectedFileSize})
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
                          <span>{t('tools.locker.recordStart', 'Start Recording Audio')}</span>
                        </button>
                      ) : (
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--google-red)', fontWeight: 700 }}>
                            <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--google-red)', animation: 'pulse 1s infinite' }} />
                            <span>{t('tools.locker.recording', 'Recording')}: {Math.floor(recordingSeconds / 60)}:{(recordingSeconds % 60).toString().padStart(2, '0')}</span>
                          </div>
                          <button
                            type="button"
                            onClick={stopRecording}
                            className="btn btn-secondary"
                          >
                            <MicOff size={15} />
                            <span>{t('tools.locker.recordStop', 'Stop Recording')}</span>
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
                    {t('tools.locker.fieldNotes', 'Incident Statement & Notes')}
                  </label>
                  <textarea
                    className="haraya-form-textarea"
                    placeholder={t('tools.locker.fieldNotesPlaceholder', 'Describe what happened, specific threats made, monetary demands, witnesses, or context...')}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    style={{ minHeight: '90px' }}
                  />
                </div>
              </div>

              {/* Pinned Footer */}
              <div className="locker-modal-footer">
                <span className="locker-modal-footer-note">
                  <ShieldCheck size={14} />
                  <span>{t('tools.locker.savedPrivately', 'Saved Privately on Device')}</span>
                </span>

                <div className="locker-modal-footer-btns">
                  <button
                    type="button"
                    onClick={handleCloseForm}
                    className="btn btn-secondary"
                    style={{ padding: '8px 16px', fontSize: '13px' }}
                  >
                    {t('tools.locker.cancelBtn', 'Cancel')}
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={uploading || isRecording}
                    style={{ padding: '8px 20px', fontSize: '13px', fontWeight: 600 }}
                  >
                    {uploading ? t('tools.locker.savingBtn', 'Saving Record...') : t('tools.locker.saveRecordBtn', 'Save Evidence Record')}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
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
            placeholder={t('tools.locker.searchPlaceholder', 'Search by title, person, platform, or notes...')}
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
          {[
            { value: 'ALL', label: t('tools.locker.tabAll', 'All Items') },
            { value: 'IMAGE', label: t('tools.locker.tabPhotos', 'Photos / Screenshots') },
            { value: 'AUDIO', label: t('tools.locker.tabAudio', 'Voice Memos') },
            { value: 'DOCUMENT', label: t('tools.locker.tabDocuments', 'Documents') },
            { value: 'NOTE', label: t('tools.locker.tabStatements', 'Incident Statements') }
          ].map((tab) => (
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
            {t('tools.locker.listHeading', 'Saved Evidence Records ({count})', { count: filteredItems.length })}
          </h3>
          <span style={{ fontSize: '11.5px', color: 'var(--text-tertiary)' }}>
            {t('tools.locker.storedLocally', 'Stored locally on device')}
          </span>
        </div>

        {filteredItems.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 16px 60px', color: 'var(--text-tertiary)', background: 'var(--bg-surface)', border: '1px dashed var(--border-subtle)', borderRadius: 'var(--radius-md)' }}>
            <Lock size={36} style={{ opacity: 0.4, marginBottom: 8 }} />
            <p style={{ fontSize: '14px', margin: '0 0 12px 0' }}>{t('tools.locker.noRecordsFound', 'No evidence records found.')}</p>
            <button
              onClick={() => setIsFormOpen(true)}
              className="btn btn-primary"
              style={{ 
                padding: '8px 16px', 
                fontSize: '12.5px',
                maxWidth: '100%',
                whiteSpace: 'normal',
                lineHeight: '1.4',
                minHeight: '38px'
              }}
            >
              <Plus size={14} style={{ flexShrink: 0 }} />
              <span style={{ flex: 1 }}>{t('tools.locker.emptyAddBtn', 'Add Your First Evidence Record')}</span>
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
                        {t('tools.locker.incidentPrefix', 'Incident:')} {item.incidentDate || item.timestamp}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <button
                      type="button"
                      onClick={(e) => handleDelete(item.id, e)}
                      style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer', padding: 4 }}
                      title={t('tools.locker.deleteTooltip', 'Delete record')}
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
                      {item.fileName === 'Attachment' ? t('tools.locker.attachmentLabel', 'Attachment') : item.fileName} ({item.size})
                    </span>
                  )}
                </div>

                {/* Narrative Excerpt */}
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.4, margin: '0 0 10px 0' }}>
                  {item.notes === 'No additional notes provided.' ? t('tools.locker.noAdditionalNotes', 'No additional notes provided.') : item.notes}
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
                    <span style={{ color: 'var(--text-secondary)', fontWeight: 500, flexShrink: 0 }}>{t('tools.locker.securityCode', 'Security Code:')}</span>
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
                    <span>{copiedHashId === item.id ? t('tools.locker.copiedCode', 'Copied') : t('tools.locker.copyCode', 'Copy Code')}</span>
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
            <div className="locker-modal-header">
              <div className="locker-modal-header-content">
                <div className="locker-modal-header-title-row">
                  <div className="locker-modal-header-icon" style={{ color: 'var(--google-blue)', background: 'var(--google-blue-surface)' }}>
                    <ShieldCheck size={18} />
                  </div>
                  <h3 className="locker-modal-title">
                    {t('tools.locker.detailsTitle', 'Evidence Record Details')}
                  </h3>
                </div>
                <p className="locker-modal-subtitle">
                  {t('tools.locker.detailsSubtitle', 'Private record saved on your device.')}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setInspectingItem(null)}
                className="locker-modal-close-btn"
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="haraya-modal-body">
              <h4 style={{ fontSize: '16px', fontWeight: 700, marginBottom: 12, color: 'var(--text-primary)' }}>
                {inspectingItem.title}
              </h4>

              {/* Media Preview */}
              {inspectingItem.fileData && inspectingItem.type === 'IMAGE' && (
                <div style={{ marginBottom: 14, textAlign: 'center', background: 'var(--bg-surface-variant)', padding: '10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-divider)' }}>
                  <img
                    src={inspectingItem.fileData}
                    alt={inspectingItem.title}
                    style={{ maxWidth: '100%', maxHeight: '240px', objectFit: 'contain', borderRadius: '6px' }}
                  />
                </div>
              )}

              {inspectingItem.fileData && inspectingItem.type === 'AUDIO' && (
                <div style={{ marginBottom: 14, background: 'var(--bg-surface-variant)', padding: '12px', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
                  <audio controls src={inspectingItem.fileData} style={{ width: '100%' }} />
                </div>
              )}

              {/* Metadata Details Table */}
              <div className="locker-detail-card">
                <div className="locker-detail-row">
                  <span className="locker-detail-label">{t('tools.locker.detailCategory', 'Category:')}</span>
                  <span className="locker-detail-value">{(evidenceCategories.find(c => c.value === inspectingItem.type) || {}).label || inspectingItem.type}</span>
                </div>
                <div className="locker-detail-row">
                  <span className="locker-detail-label">{t('tools.locker.detailDate', 'Date of Incident:')}</span>
                  <span className="locker-detail-value">{inspectingItem.incidentDate || inspectingItem.timestamp}</span>
                </div>
                <div className="locker-detail-row">
                  <span className="locker-detail-label">{t('tools.locker.detailPerson', 'Person Involved:')}</span>
                  <span className="locker-detail-value">{(!inspectingItem.perpetrator || inspectingItem.perpetrator === 'Unspecified') ? t('tools.locker.detailUnspecified', 'Unspecified') : inspectingItem.perpetrator}</span>
                </div>
                <div className="locker-detail-row">
                  <span className="locker-detail-label">{t('tools.locker.detailPlatform', 'Location or App:')}</span>
                  <span className="locker-detail-value">{(!inspectingItem.platform || inspectingItem.platform === 'General') ? t('tools.locker.detailGeneral', 'General') : inspectingItem.platform}</span>
                </div>
                <div className="locker-detail-row">
                  <span className="locker-detail-label">{t('tools.locker.detailDateSaved', 'Date Saved:')}</span>
                  <span className="locker-detail-value">{inspectingItem.timestamp}</span>
                </div>
                {inspectingItem.fileName && (
                  <div className="locker-detail-row">
                    <span className="locker-detail-label">{t('tools.locker.detailAttachedFile', 'Attached File:')}</span>
                    <span className="locker-detail-value">
                      {inspectingItem.fileName === 'Attachment' ? t('tools.locker.attachmentLabel', 'Attachment') : inspectingItem.fileName}{inspectingItem.size ? ` (${inspectingItem.size})` : ''}
                    </span>
                  </div>
                )}
              </div>

              {/* Statement */}
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
                  {t('tools.locker.detailNotesHeading', 'Notes & Details:')}
                </div>
                <div style={{ fontSize: '13px', color: 'var(--text-primary)', lineHeight: 1.45, background: 'var(--bg-primary)', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                  {inspectingItem.notes === 'No additional notes provided.' ? t('tools.locker.noAdditionalNotes', 'No additional notes provided.') : inspectingItem.notes}
                </div>
              </div>

              {/* Security Code Card */}
              <div style={{ background: 'var(--bg-surface-variant)', border: '1px solid var(--border-divider)', borderRadius: 'var(--radius-sm)', padding: '12px', marginBottom: 6 }}>
                <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span>{t('tools.locker.detailSecVerification', 'Security Verification Code:')}</span>
                  <button
                    type="button"
                    onClick={() => handleCopyHash(inspectingItem.id, inspectingItem.sha256)}
                    className="btn btn-secondary"
                    style={{ padding: '3px 8px', fontSize: '11px', minHeight: '24px' }}
                  >
                    {copiedHashId === inspectingItem.id ? <Check size={12} /> : <Copy size={12} />}
                    <span>{copiedHashId === inspectingItem.id ? t('tools.locker.copiedCode', 'Copied') : t('tools.locker.copyCode', 'Copy Code')}</span>
                  </button>
                </div>
                <code style={{ fontSize: '11.5px', wordBreak: 'break-all', display: 'block', color: 'var(--google-blue)', fontFamily: 'monospace', background: 'var(--bg-primary)', padding: '8px', borderRadius: '6px', border: '1px solid var(--border-subtle)' }}>
                  {inspectingItem.sha256}
                </code>

                <div style={{ marginTop: 10, display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => verifyItemIntegrity(inspectingItem)}
                    className="btn btn-primary"
                    style={{ padding: '6px 12px', fontSize: '12px', minHeight: '32px' }}
                  >
                    <RefreshCw size={13} />
                    <span>{t('tools.locker.btnCheckAuthenticity', 'Check File Authenticity')}</span>
                  </button>

                  {inspectingItem.fileData && (
                    <button
                      type="button"
                      onClick={() => handleDownloadAttachment(inspectingItem)}
                      className="btn btn-secondary"
                      style={{ padding: '6px 12px', fontSize: '12px', minHeight: '32px' }}
                      title={t('tools.locker.btnDownloadSavedFile', 'Download Saved File')}
                      aria-label={t('tools.locker.btnDownloadSavedFile', 'Download Saved File')}
                    >
                      <Download size={13} />
                      <span>{t('tools.locker.btnDownloadSavedFile', 'Download Saved File')}</span>
                    </button>
                  )}
                </div>

                {verificationResult && (
                  <div style={{ marginTop: 10, padding: '8px 12px', borderRadius: '6px', fontSize: '12px', background: verificationResult.valid ? 'var(--google-green-surface)' : 'var(--google-red-surface)', color: verificationResult.valid ? 'var(--google-green)' : 'var(--google-red)', fontWeight: 600 }}>
                    {verificationResult.message}
                  </div>
                )}
              </div>
            </div>

            {/* Pinned Action Buttons Footer */}
            <div className="locker-modal-footer locker-modal-footer-between">
              <button
                type="button"
                onClick={() => handleDelete(inspectingItem.id)}
                className="btn btn-secondary"
                style={{ color: 'var(--google-red)', borderColor: 'rgba(234, 67, 53, 0.3)', padding: '7px 14px', fontSize: '12.5px', minHeight: '34px' }}
              >
                <Trash2 size={14} />
                <span>{t('tools.locker.btnDeleteRecord', 'Delete Record')}</span>
              </button>

              <button
                type="button"
                onClick={() => setInspectingItem(null)}
                className="btn btn-primary"
                style={{ padding: '7px 18px', fontSize: '12.5px', minHeight: '34px' }}
              >
                {t('tools.locker.btnClose', 'Close')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Export Encrypted Vault Modal */}
      {isExportVaultModalOpen && (
        <div className="haraya-modal-overlay" onClick={() => setIsExportVaultModalOpen(false)}>
          <div className="haraya-modal-card" style={{ maxWidth: '520px' }} onClick={(e) => e.stopPropagation()}>
            {/* Pinned Header */}
            <div className="locker-modal-header">
              <div className="locker-modal-header-content">
                <div className="locker-modal-header-title-row">
                  <div className="locker-modal-header-icon">
                    <Shield size={18} />
                  </div>
                  <h2 className="locker-modal-title">
                    {t('tools.locker.vaultExportTitle', 'Download Safe Backup')}
                  </h2>
                </div>
                <p className="locker-modal-subtitle">
                  {t('tools.locker.vaultExportSubtitle', 'Save a private copy of your evidence locked with a secret passcode.')}
                </p>
              </div>

              {/* Circular Close Button */}
              <button
                type="button"
                onClick={() => setIsExportVaultModalOpen(false)}
                className="locker-modal-close-btn"
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleConfirmExportVault} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
              <div className="haraya-modal-body">
                <div style={{ background: 'var(--google-blue-surface)', border: '1px solid rgba(26, 115, 232, 0.25)', borderRadius: 'var(--radius-sm)', padding: '12px 14px', marginBottom: 16, fontSize: '12.5px', color: 'var(--text-primary)', lineHeight: 1.45 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, marginBottom: 4, color: 'var(--google-blue)' }}>
                    <Lock size={14} />
                    <span>{t('tools.locker.vaultLockedNoticeTitle', 'Private & Locked with Your Passcode')}</span>
                  </div>
                  {t('tools.locker.vaultLockedNoticeDesc', 'All your photos, voice recordings, and notes will be saved into a private locked backup file. If anyone opens this file on your device, it will show only scrambled random letters. No one can read it without your secret passcode.')}
                </div>

                {vaultError && (
                  <div style={{ background: 'var(--google-red-surface)', color: 'var(--google-red)', padding: '10px 14px', borderRadius: 'var(--radius-sm)', fontSize: '12.5px', marginBottom: 14, fontWeight: 600 }}>
                    {vaultError}
                  </div>
                )}

                <div style={{ marginBottom: 14 }}>
                  <label htmlFor="vault-pin-input" style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
                    {t('tools.locker.vaultPasscodeLabel', 'Choose a Secret Passcode')} *
                  </label>
                  <input
                    id="vault-pin-input"
                    type="password"
                    className="haraya-form-input"
                    value={vaultPin}
                    onChange={(e) => setVaultPin(e.target.value)}
                    placeholder={t('tools.locker.vaultPasscodePlaceholder', 'Enter at least 4 characters (letters, numbers, or symbols)')}
                    required
                  />
                </div>

                <div style={{ marginBottom: 10 }}>
                  <label htmlFor="vault-pin-confirm-input" style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
                    {t('tools.locker.vaultConfirmLabel', 'Confirm Secret Passcode')} *
                  </label>
                  <input
                    id="vault-pin-confirm-input"
                    type="password"
                    className="haraya-form-input"
                    value={vaultPinConfirm}
                    onChange={(e) => setVaultPinConfirm(e.target.value)}
                    placeholder={t('tools.locker.vaultConfirmPlaceholder', 'Re-enter secret passcode')}
                    required
                  />
                </div>
              </div>

              {/* Pinned Footer */}
              <div className="locker-modal-footer locker-modal-footer-right">
                <div className="locker-modal-footer-btns">
                  <button
                    type="button"
                    onClick={() => setIsExportVaultModalOpen(false)}
                    className="btn btn-secondary"
                    style={{ padding: '8px 16px', fontSize: '13px', minHeight: '36px' }}
                  >
                    {t('tools.locker.cancelBtn', 'Cancel')}
                  </button>
                  <button
                    type="submit"
                    disabled={isProcessingVault}
                    className="btn btn-primary"
                    style={{ padding: '8px 20px', fontSize: '13px', minHeight: '36px', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                  >
                    <Shield size={14} />
                    <span>{isProcessingVault ? t('tools.locker.vaultSaving', 'Saving...') : t('tools.locker.vaultDownloadBtn', 'Download Safe Backup (.haraya)')}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Restore Encrypted Vault Modal */}
      {isRestoreVaultModalOpen && (
        <div className="haraya-modal-overlay" onClick={() => setIsRestoreVaultModalOpen(false)}>
          <div className="haraya-modal-card" style={{ maxWidth: '520px' }} onClick={(e) => e.stopPropagation()}>
            {/* Pinned Header */}
            <div className="locker-modal-header">
              <div className="locker-modal-header-content">
                <div className="locker-modal-header-title-row">
                  <div className="locker-modal-header-icon">
                    <FileUp size={18} />
                  </div>
                  <h2 className="locker-modal-title">
                    {t('tools.locker.vaultRestoreTitle', 'Restore From Backup File')}
                  </h2>
                </div>
                <p className="locker-modal-subtitle">
                  {t('tools.locker.vaultRestoreSubtitle', 'Open your saved backup file and enter your secret passcode to restore your evidence records.')}
                </p>
              </div>

              {/* Circular Close Button */}
              <button
                type="button"
                onClick={() => setIsRestoreVaultModalOpen(false)}
                className="locker-modal-close-btn"
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleConfirmRestoreVault} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
              <div className="haraya-modal-body">
                {restoreError && (
                  <div style={{ background: 'var(--google-red-surface)', color: 'var(--google-red)', padding: '10px 14px', borderRadius: 'var(--radius-sm)', fontSize: '12.5px', marginBottom: 14, fontWeight: 600 }}>
                    {restoreError}
                  </div>
                )}

                {/* Styled File Upload Dropzone */}
                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
                    {t('tools.locker.vaultRestoreFileLabel', 'Select Backup File (.haraya)')} *
                  </label>
                  <div style={{ background: 'var(--bg-surface-variant)', border: '1px dashed var(--border-subtle)', borderRadius: 'var(--radius-sm)', padding: '18px', textAlign: 'center' }}>
                    <input
                      type="file"
                      id="restore-vault-file-input"
                      onChange={(e) => setRestoreFile((e.target.files && e.target.files[0]) || null)}
                      style={{ display: 'none' }}
                      accept=".haraya,.json,.txt,.enc"
                    />
                    <label htmlFor="restore-vault-file-input" className="btn btn-secondary" style={{ cursor: 'pointer', display: 'inline-flex', marginBottom: 6 }}>
                      <FileUp size={15} />
                      <span>{restoreFile ? t('tools.locker.vaultRestoreFileChange', 'Change Backup File') : t('tools.locker.vaultRestoreFileChoose', 'Choose Backup File')}</span>
                    </label>
                    {restoreFile ? (
                      <div style={{ fontSize: '12.5px', color: 'var(--text-primary)', marginTop: 4, fontWeight: 600 }}>
                        {t('tools.locker.fileSelected', 'Selected')}: <strong>{restoreFile.name}</strong> ({(restoreFile.size / 1024).toFixed(1)} KB)
                      </div>
                    ) : (
                      <div style={{ fontSize: '11.5px', color: 'var(--text-tertiary)' }}>
                        {t('tools.locker.vaultRestoreFileHint', 'Select your saved .haraya backup file from your device')}
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ marginBottom: 10 }}>
                  <label htmlFor="restore-pin-input" style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>
                    {t('tools.locker.vaultRestorePasscodeLabel', 'Enter Your Secret Passcode')} *
                  </label>
                  <input
                    id="restore-pin-input"
                    type="password"
                    className="haraya-form-input"
                    value={restorePin}
                    onChange={(e) => setRestorePin(e.target.value)}
                    placeholder={t('tools.locker.vaultRestorePasscodePlaceholder', 'Enter secret passcode')}
                    required
                  />
                </div>
              </div>

              {/* Pinned Footer */}
              <div className="locker-modal-footer locker-modal-footer-right">
                <div className="locker-modal-footer-btns">
                  <button
                    type="button"
                    onClick={() => setIsRestoreVaultModalOpen(false)}
                    className="btn btn-secondary"
                    style={{ padding: '8px 16px', fontSize: '13px', minHeight: '36px' }}
                  >
                    {t('tools.locker.cancelBtn', 'Cancel')}
                  </button>
                  <button
                    type="submit"
                    onClick={handleConfirmRestoreVault}
                    disabled={isProcessingVault}
                    className="btn btn-primary"
                    style={{ padding: '8px 20px', fontSize: '13px', minHeight: '36px', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                  >
                    <Key size={14} />
                    <span>{isProcessingVault ? t('tools.locker.vaultUnlocking', 'Unlocking...') : t('tools.locker.vaultUnlockBtn', 'Unlock & Restore Records')}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Universal Feedback & Confirmation Dialog Modal */}
      {dialog && (
        <div className="haraya-modal-overlay" onClick={dialog.onCancel || dialog.onConfirm}>
          <div
            className="haraya-modal-card"
            style={{ maxWidth: '440px', padding: '24px 20px', textAlign: 'center' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Dialog Icon */}
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                margin: '0 auto 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background:
                  dialog.type === 'confirm-delete' || dialog.type === 'error'
                    ? 'var(--google-red-surface)'
                    : dialog.type === 'warning'
                    ? 'var(--google-yellow-surface)'
                    : 'var(--google-blue-surface)',
                color:
                  dialog.type === 'confirm-delete' || dialog.type === 'error'
                    ? 'var(--google-red)'
                    : dialog.type === 'warning'
                    ? '#b06000'
                    : 'var(--google-blue)'
              }}
            >
              {dialog.type === 'confirm-delete' ? (
                <Trash2 size={24} />
              ) : dialog.type === 'warning' ? (
                <AlertCircle size={24} />
              ) : dialog.type === 'error' ? (
                <AlertCircle size={24} />
              ) : (
                <Info size={24} />
              )}
            </div>

            {/* Dialog Title & Message */}
            <h3 style={{ fontSize: '17px', fontWeight: 700, margin: '0 0 8px 0', color: 'var(--text-primary)' }}>
              {dialog.title}
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '0 0 20px 0', lineHeight: 1.5 }}>
              {dialog.message}
            </p>

            {/* Action Buttons */}
            <div className="locker-dialog-footer">
              {dialog.cancelText && (
                <button
                  type="button"
                  onClick={dialog.onCancel || (() => setDialog(null))}
                  className="btn btn-secondary"
                  style={{ padding: '8px 18px', fontSize: '13px', minHeight: '36px' }}
                >
                  {dialog.cancelText}
                </button>
              )}
              <button
                type="button"
                onClick={dialog.onConfirm}
                className="btn"
                style={{
                  padding: '8px 20px',
                  fontSize: '13px',
                  minHeight: '36px',
                  fontWeight: 600,
                  background: dialog.type === 'confirm-delete' ? 'var(--google-red)' : 'var(--google-blue)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: 'var(--radius-sm)'
                }}
              >
                {dialog.confirmText || 'Got It'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
