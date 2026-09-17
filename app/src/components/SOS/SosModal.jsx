import React, { useState, useEffect } from 'react';
import { MapPin, Phone, Share2, AlertTriangle, Check, Copy, ShieldAlert, RotateCw, Users, Send, ExternalLink, ArrowLeft, PhoneCall, AlertCircle, MessageSquare, Smartphone, MessageCircle } from 'lucide-react';
import { PHILIPPINE_HOTLINES } from '../../data/philippineData';
import { ContactsService } from '../../domain/contacts/contacts.service';
import CustomSelect from '../common/CustomSelect';
import ContactsModal from './ContactsModal';
import { useTranslation } from '../../domain/i18n/language-context';

const getSituationOptions = (t) => [
  {
    value: 'danger',
    label: t('tools.sos.situations.danger.label', 'Immediate Danger (Call PNP / 911)'),
    subLabel: t('tools.sos.situations.danger.subLabel', 'Requests urgent police or emergency dispatch'),
    text: 'EMERGENCY! I am in danger right now. Please send help or call PNP / 911 immediately. My live GPS location:'
  },
  {
    value: 'stalked',
    label: t('tools.sos.situations.stalked.label', 'Being Followed / Stalked'),
    subLabel: t('tools.sos.situations.stalked.subLabel', 'Alerts contact to stay on standby or call immediately'),
    text: 'URGENT: Someone is following/stalking me. Please stay on standby or call me. My live GPS location:'
  },
  {
    value: 'pickup',
    label: t('tools.sos.situations.pickup.label', 'Need Immediate Safe Pick-up'),
    subLabel: t('tools.sos.situations.pickup.subLabel', 'Requests urgent ride away from current location'),
    text: 'URGENT: I need to leave safely now. Please pick me up as soon as possible. My live GPS location:'
  }
];

export default function SosModal({ onClose }) {
  const { t } = useTranslation();
  const [location, setLocation] = useState(null);
  const [locating, setLocating] = useState(true);
  const [locError, setLocError] = useState('');
  const [copied, setCopied] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState('danger');
  const [isContactsModalOpen, setIsContactsModalOpen] = useState(false);

  // Multiple Trusted Contacts State
  const [contacts, setContacts] = useState(() => ContactsService.getContacts());

  const fetchLocation = () => {
    setLocating(true);
    setLocError('');
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocation({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: Math.round(pos.coords.accuracy),
            timestamp: new Date().toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' })
          });
          setLocating(false);
        },
        (err) => {
          console.error(err);
          setLocError('Location permissions disabled.');
          setLocating(false);
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
      );
    } else {
      setLocError('Geolocation not supported.');
      setLocating(false);
    }
  };

  useEffect(() => {
    fetchLocation();
  }, []);

  const situationOptions = getSituationOptions(t);
  const mapsUrl = location ? `https://maps.google.com/?q=${location.lat},${location.lng}` : '';
  const currentOption = situationOptions.find((opt) => opt.value === selectedTemplate) || situationOptions[0];
  const emergencyMessage = `${currentOption.text} ${mapsUrl || '[Location acquiring...]'}`;

  // Multi-recipient SMS link
  const multiSmsUrl = ContactsService.buildSmsUri(contacts, emergencyMessage);

  const handleCopyMessage = () => {
    navigator.clipboard.writeText(emergencyMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'EMERGENCY SOS ALERT',
          text: emergencyMessage
        });
      } catch (e) {
        console.error(e);
      }
    } else {
      handleCopyMessage();
    }
  };

  const hasContacts = contacts.length > 0;

  return (
    <div style={{ maxWidth: '780px', margin: '0 auto', padding: 'clamp(10px, 2.5vw, 18px) clamp(10px, 2.5vw, 18px) 8px clamp(10px, 2.5vw, 18px)', paddingBottom: 'clamp(80px, 15vh, 120px)' }}>
      {/* Header Banner */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: '8px', background: 'var(--google-red-surface)', color: 'var(--google-red)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ShieldAlert size={20} />
          </div>
          <div>
            <h2 style={{ fontSize: 'clamp(19px, 4.5vw, 22px)', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
              {t('tools.sos.title', 'One-Tap Emergency SOS')}
            </h2>
            <p style={{ fontSize: 'clamp(11.5px, 3vw, 13px)', color: 'var(--text-secondary)', margin: '2px 0 0 0', lineHeight: '1.4' }}>
              {t('tools.sos.subtitle', 'Instantly send your live GPS location and distress message to your primary contact via SMS, Viber, Messenger, or WhatsApp.')}
            </p>
          </div>
        </div>

        {/* Manage Contacts Button */}
        <button
          onClick={() => setIsContactsModalOpen(true)}
          className="btn btn-secondary"
          style={{ 
            padding: '7px 14px', 
            fontSize: 'clamp(11.5px, 3vw, 13px)', 
            minHeight: '36px',
            whiteSpace: 'normal',
            lineHeight: '1.3',
            maxWidth: '100%'
          }}
        >
          <Users size={15} color="var(--google-blue)" style={{ flexShrink: 0 }} />
          <span>{t('tools.sos.manageContacts', 'Manage Contacts ({count})').replace('{count}', contacts.length)}</span>
        </button>
      </div>

      {/* Fallback Warning if No Contacts */}
      {!hasContacts && (
        <div
          style={{
            background: 'var(--google-yellow-surface)',
            border: '1px solid rgba(251, 188, 4, 0.4)',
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
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertCircle size={18} color="#b06000" style={{ flexShrink: 0 }} />
            <span style={{ fontSize: 'clamp(11.5px, 3vw, 13px)', color: 'var(--text-primary)', lineHeight: '1.4' }}>
              <strong>{t('tools.sos.fallbackBannerTitle', '911 Fallback Active:')}</strong> {t('tools.sos.fallbackBannerDesc', 'No trusted contacts set. Tap to add emergency recipients.')}
            </span>
          </div>
          <button
            onClick={() => setIsContactsModalOpen(true)}
            className="btn btn-primary"
            style={{ 
              padding: '4px 12px', 
              fontSize: 'clamp(11px, 2.8vw, 12px)', 
              minHeight: '28px',
              whiteSpace: 'nowrap',
              flexShrink: 0
            }}
          >
            {t('tools.sos.addContactsBtn', '+ Add Contacts')}
          </button>
        </div>
      )}

      {/* Main SOS Control Card */}
      <div
        style={{
          background: 'var(--bg-primary)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-md)',
          padding: 'clamp(16px, 4vw, 22px)',
          marginBottom: 20,
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        {/* GPS Coordinates Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
            paddingBottom: 12,
            marginBottom: 16,
            borderBottom: '1px solid var(--border-divider)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <MapPin size={16} color="var(--google-blue)" />
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
              {t('tools.sos.liveGpsCoords', 'Live GPS Coordinates:')}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {locating ? (
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <RotateCw size={12} className="spin" />
                {t('tools.sos.acquiringGps', 'Acquiring GPS...')}
              </span>
            ) : location ? (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: '12px', color: 'var(--google-green)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Check size={13} />
                  {t('tools.sos.gpsActive', 'GPS Active (±{accuracy}m)').replace('{accuracy}', location.accuracy)}
                </span>
                <button
                  type="button"
                  onClick={fetchLocation}
                  style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer', padding: 2, display: 'inline-flex', alignItems: 'center' }}
                  title="Refresh GPS"
                >
                  <RotateCw size={12} />
                </button>
              </div>
            ) : (
              <span style={{ fontSize: '12px', color: 'var(--google-red)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <AlertTriangle size={13} />
                {locError || t('tools.sos.gpsOff', 'GPS Off')}
              </span>
            )}
          </div>
        </div>

        {/* Situation Message Selector */}
        <div style={{ marginBottom: 14 }}>
          <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
            {t('tools.sos.situationTemplateLabel', 'SITUATION MESSAGE TEMPLATE')}
          </label>
          <CustomSelect
            options={situationOptions}
            value={selectedTemplate}
            onChange={setSelectedTemplate}
            headerTitle={t('tools.sos.situationSelectTitle', 'Select Distress Situation')}
            fullWidth
            variant="form"
            aria-label={t('tools.sos.situationSelectTitle', 'Select Distress Situation')}
          />
        </div>

        {/* Outgoing Message Preview */}
        <div
          style={{
            background: 'var(--bg-surface-variant)',
            border: '1px solid var(--border-divider)',
            borderRadius: 'var(--radius-sm)',
            padding: '12px 14px',
            marginBottom: 16
          }}
        >
          <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-tertiary)', letterSpacing: '0.5px', marginBottom: 4 }}>
            {t('tools.sos.messagePreviewLabel', 'Message Preview (Auto-Generated):')}
          </div>
          <p style={{ fontSize: '13px', color: 'var(--text-primary)', margin: 0, lineHeight: 1.45, wordBreak: 'break-word' }}>
            {emergencyMessage}
          </p>
          {location && (
            <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 6, fontSize: '12px' }}>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noreferrer"
                style={{ color: 'var(--google-blue)', textDecoration: 'none', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: 3 }}
              >
                <span>{t('tools.sos.openMapsPin', 'Open Google Maps Pin')}</span>
                <ExternalLink size={12} />
              </a>
            </div>
          )}
        </div>

        {/* Primary Multi-Recipient Broadcast Action */}
        <div style={{ marginBottom: 18 }}>
          {hasContacts ? (
            <a
              href={multiSmsUrl}
              className="btn"
              style={{
                width: '100%',
                maxWidth: '100%',
                background: 'var(--google-red)',
                color: '#ffffff',
                fontSize: 'clamp(13px, 3.5vw, 15px)',
                fontWeight: 700,
                padding: '13px 20px',
                boxShadow: '0 3px 10px rgba(217, 48, 37, 0.3)',
                textDecoration: 'none',
                borderRadius: 'var(--radius-sm)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                whiteSpace: 'normal',
                lineHeight: '1.4',
                textAlign: 'center'
              }}
            >
              <Send size={17} style={{ flexShrink: 0 }} />
              <span>{t('tools.sos.sendSmsToAll', 'Send SOS SMS to All Contacts ({count})').replace('{count}', contacts.length)}</span>
            </a>
          ) : (
            <a
              href="tel:911"
              className="btn"
              style={{
                width: '100%',
                maxWidth: '100%',
                background: 'var(--google-red)',
                color: '#ffffff',
                fontSize: 'clamp(13px, 3.5vw, 15px)',
                fontWeight: 700,
                padding: '13px 20px',
                boxShadow: '0 3px 10px rgba(217, 48, 37, 0.3)',
                textDecoration: 'none',
                borderRadius: 'var(--radius-sm)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                whiteSpace: 'normal',
                lineHeight: '1.4',
                textAlign: 'center'
              }}
            >
              <PhoneCall size={17} style={{ flexShrink: 0 }} />
              <span>{t('tools.sos.call911Fallback', 'Call 911 (Police / Emergency) (Fallback)')}</span>
            </a>
          )}
        </div>

        {/* Individual Multi-Channel Contact Cards */}
        {hasContacts && (
          <div style={{ marginBottom: 18 }}>
            <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
              <span>{t('tools.sos.directChannelsHeader', 'Direct Channels per Contact:')}</span>
              <span style={{ fontSize: 'clamp(10.5px, 2.5vw, 11.5px)', color: 'var(--text-secondary)', fontWeight: 400 }}>
                {t('tools.sos.directChannelsSub', 'Tap SMS or Chat to send without calling')}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {contacts.map((c, idx) => {
                const messengerId = c.messengerHandle || c.messenger;
                const viberNum = c.viberNumber || c.viber;
                const whatsappNum = c.whatsappNumber || c.whatsapp;

                const singleSmsUrl = ContactsService.buildSmsUri(c.phone || '', emergencyMessage);
                const messengerUrl = ContactsService.buildMessengerUri(messengerId);
                const whatsappUrl = whatsappNum ? ContactsService.buildWhatsAppUri(whatsappNum, emergencyMessage) : null;
                const viberUrl = viberNum ? ContactsService.buildViberUri(viberNum, emergencyMessage) : null;
                const cleanPhone = (c.phone || '').replace(/[^0-9+]/g, '');

                return (
                  <div
                    key={c.id}
                    style={{
                      background: 'var(--bg-surface-variant)',
                      border: '1px solid var(--border-divider)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '12px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: 10
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>
                          {c.name}
                        </span>
                        {idx === 0 && (
                          <span className="brand-badge" style={{ fontSize: '10px', padding: '1px 6px', background: 'var(--google-green-surface)', color: 'var(--google-green)', border: 'none' }}>
                            {t('tools.sos.primaryBadge', 'Primary')}
                          </span>
                        )}
                        {c.relationship && (
                          <span className="brand-badge" style={{ fontSize: '10px', padding: '1px 6px', background: 'var(--bg-primary)', border: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
                            {c.relationship}
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                        {c.phone ? (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <Smartphone size={12} />
                            {c.phone}
                          </span>
                        ) : (
                          <span>{t('tools.sos.noPhoneSet', 'No phone set')}</span>
                        )}
                        {messengerId && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--google-blue)' }}>
                            <MessageSquare size={12} />
                            Messenger
                          </span>
                        )}
                        {viberNum && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#7360F2' }}>
                            <MessageCircle size={12} />
                            Viber
                          </span>
                        )}
                        {whatsappNum && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#25D366' }}>
                            <MessageSquare size={12} />
                            WhatsApp
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Action Channel Buttons */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                      {/* Cellular SMS Button */}
                      {c.phone && (
                        <a
                          href={singleSmsUrl}
                          className="btn btn-primary"
                          style={{ 
                            padding: '6px 12px', 
                            fontSize: 'clamp(11px, 2.8vw, 12px)', 
                            minHeight: '30px', 
                            textDecoration: 'none', 
                            display: 'inline-flex', 
                            alignItems: 'center', 
                            gap: 4,
                            whiteSpace: 'nowrap'
                          }}
                          title={`Send emergency SMS to ${c.name}`}
                        >
                          <Send size={12} style={{ flexShrink: 0 }} />
                          <span>SMS</span>
                        </a>
                      )}

                      {/* Direct Call Button */}
                      {cleanPhone && (
                        <a
                          href={`tel:${cleanPhone}`}
                          className="btn btn-secondary"
                          style={{ 
                            padding: '6px 10px', 
                            fontSize: 'clamp(11px, 2.8vw, 12px)', 
                            minHeight: '30px', 
                            textDecoration: 'none', 
                            color: 'var(--google-green)', 
                            borderColor: 'rgba(52, 168, 83, 0.4)', 
                            display: 'inline-flex', 
                            alignItems: 'center', 
                            gap: 4,
                            whiteSpace: 'nowrap'
                          }}
                          title={`${t('tools.sos.callAction', 'Call')} ${c.name}`}
                        >
                          <Phone size={12} style={{ flexShrink: 0 }} />
                          <span>{t('tools.sos.callAction', 'Call')}</span>
                        </a>
                      )}

                      {/* Facebook Messenger Button (Works on Free Data / Wi-Fi) */}
                      {messengerUrl && (
                        <a
                          href={messengerUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-secondary"
                          style={{ 
                            padding: '6px 10px', 
                            fontSize: 'clamp(11px, 2.8vw, 12px)', 
                            minHeight: '30px', 
                            textDecoration: 'none', 
                            color: 'var(--google-blue)', 
                            borderColor: 'rgba(26, 115, 232, 0.4)', 
                            display: 'inline-flex', 
                            alignItems: 'center', 
                            gap: 4,
                            whiteSpace: 'nowrap'
                          }}
                          title={`Open Messenger chat with ${c.name}`}
                        >
                          <MessageSquare size={12} style={{ flexShrink: 0 }} />
                          <span>Messenger</span>
                        </a>
                      )}

                      {/* Viber Button */}
                      {viberUrl && (
                        <a
                          href={viberUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-secondary"
                          style={{ 
                            padding: '6px 10px', 
                            fontSize: 'clamp(11px, 2.8vw, 12px)', 
                            minHeight: '30px', 
                            textDecoration: 'none', 
                            color: '#7360F2', 
                            borderColor: 'rgba(115, 96, 242, 0.4)', 
                            display: 'inline-flex', 
                            alignItems: 'center', 
                            gap: 4,
                            whiteSpace: 'nowrap'
                          }}
                          title={`Open Viber chat with ${c.name}`}
                        >
                          <span>Viber</span>
                        </a>
                      )}

                      {/* WhatsApp Button */}
                      {whatsappUrl && (
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-secondary"
                          style={{ 
                            padding: '6px 10px', 
                            fontSize: 'clamp(11px, 2.8vw, 12px)', 
                            minHeight: '30px', 
                            textDecoration: 'none', 
                            color: '#25D366', 
                            borderColor: 'rgba(37, 211, 102, 0.4)', 
                            display: 'inline-flex', 
                            alignItems: 'center', 
                            gap: 4,
                            whiteSpace: 'nowrap'
                          }}
                          title={`Open WhatsApp chat with ${c.name}`}
                        >
                          <span>WhatsApp</span>
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Instant Multi-App Share & Fallback Toolbar */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <button
            className="btn btn-secondary"
            onClick={handleNativeShare}
            style={{ 
              fontSize: 'clamp(11.5px, 3vw, 13px)', 
              minHeight: '38px', 
              padding: '8px 12px',
              flex: '1 1 auto',
              minWidth: '0',
              whiteSpace: 'normal',
              lineHeight: '1.3'
            }}
          >
            <Share2 size={15} style={{ flexShrink: 0 }} />
            <span>{t('tools.sos.shareAction', 'Share (Viber/Chat)')}</span>
          </button>
          <button
            className="btn btn-secondary"
            onClick={handleCopyMessage}
            style={{ 
              fontSize: 'clamp(11.5px, 3vw, 13px)', 
              minHeight: '38px', 
              padding: '8px 12px',
              flex: '1 1 auto',
              minWidth: '0',
              whiteSpace: 'normal',
              lineHeight: '1.3'
            }}
          >
            {copied ? <Check size={15} color="var(--google-green)" style={{ flexShrink: 0 }} /> : <Copy size={15} style={{ flexShrink: 0 }} />}
            <span>{copied ? t('tools.sos.copiedAction', 'Copied!') : t('tools.sos.copyAction', 'Copy Text')}</span>
          </button>
          <a
            href="tel:911"
            className="btn btn-secondary"
            style={{ 
              fontSize: 'clamp(11.5px, 3vw, 13px)', 
              minHeight: '38px', 
              padding: '8px 12px', 
              color: 'var(--google-red)', 
              borderColor: 'var(--border-subtle)', 
              textDecoration: 'none',
              flex: '1 1 auto',
              minWidth: '0',
              whiteSpace: 'normal',
              lineHeight: '1.3'
            }}
          >
            <Phone size={15} style={{ flexShrink: 0 }} />
            <span>{t('tools.sos.call911', 'Call 911 (Police / Emergency)')}</span>
          </a>
        </div>
      </div>

      {/* Official 24/7 Hotlines List */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, flexWrap: 'wrap', gap: 6 }}>
          <span style={{ fontSize: 'clamp(12px, 3.2vw, 13.5px)', fontWeight: 600, color: 'var(--text-primary)' }}>
            {t('tools.sos.hotlinesHeading', 'Official Emergency Hotlines (24/7 Direct Call)')}
          </span>
          <span style={{ fontSize: 'clamp(10.5px, 2.5vw, 11.5px)', color: 'var(--text-secondary)' }}>
            {t('tools.sos.tollFree', 'Toll-Free in the Philippines')}
          </span>
        </div>

        <div
          style={{
            background: 'var(--bg-primary)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            overflow: 'hidden',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          {PHILIPPINE_HOTLINES.slice(0, 4).map((h, idx) => {
            const cleanNumber = h.phone.replace(/[^0-9]/g, '');
            const isEmergency911 = h.phone === '911';

            return (
              <a
                key={h.id}
                href={`tel:${cleanNumber}`}
                className="hotline-row-item"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 14px',
                  textDecoration: 'none',
                  color: 'inherit',
                  background: 'var(--bg-primary)',
                  borderTop: idx > 0 ? '1px solid var(--border-divider)' : 'none',
                  transition: 'background-color 0.15s ease',
                  gap: 10
                }}
              >
                {/* Left: Icon Badge + Name */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: 1 }}>
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: '8px',
                      background: isEmergency911 ? 'var(--google-red-surface)' : 'var(--google-blue-surface)',
                      color: isEmergency911 ? 'var(--google-red)' : 'var(--google-blue)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    <Phone size={16} />
                  </div>

                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        fontSize: 'clamp(12px, 3vw, 13px)',
                        fontWeight: 600,
                        color: 'var(--text-primary)',
                        lineHeight: 1.35,
                        wordBreak: 'break-word'
                      }}
                    >
                      {h.name}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3, flexWrap: 'wrap' }}>
                      <span
                        className="brand-badge"
                        style={{
                          fontSize: 'clamp(9.5px, 2.3vw, 10.5px)',
                          padding: '1px 6px',
                          background: 'var(--bg-surface-variant)',
                          border: '1px solid var(--border-subtle)',
                          color: 'var(--text-secondary)'
                        }}
                      >
                        {h.badge}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right: Phone Number Pill Action */}
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    padding: '6px 12px',
                    borderRadius: 'var(--radius-pill)',
                    background: isEmergency911 ? 'var(--google-red-surface)' : 'var(--bg-surface-variant)',
                    color: isEmergency911 ? 'var(--google-red)' : 'var(--google-blue)',
                    fontWeight: 700,
                    fontSize: 'clamp(11.5px, 3vw, 13px)',
                    flexShrink: 0,
                    border: '1px solid var(--border-subtle)'
                  }}
                >
                  <PhoneCall size={13} style={{ flexShrink: 0 }} />
                  <span>{h.phone}</span>
                </div>
              </a>
            );
          })}
        </div>
      </div>

      {/* Dedicated Contacts Modal */}
      <ContactsModal
        isOpen={isContactsModalOpen}
        onClose={() => setIsContactsModalOpen(false)}
        contacts={contacts}
        onContactsChange={setContacts}
      />
    </div>
  );
}
