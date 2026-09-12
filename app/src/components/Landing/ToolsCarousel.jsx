import React, { useState, useEffect } from 'react';
import { ShieldAlert, Lock, Compass, PhoneCall, CheckSquare, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { useTranslation } from '../../domain/i18n/language-context';

export default function ToolsCarousel({ onOpenDashboard }) {
  const { t } = useTranslation();
  const [currentIndex, setCurrentIndex] = useState(0);

  const tools = [
    {
      id: 'sos',
      title: t('landing.carousel.sos.title', 'One-Tap Secret SOS Button'),
      badge: t('landing.carousel.sos.badge', 'Emergency Help'),
      badgeBg: 'var(--google-red-surface)',
      badgeColor: 'var(--google-red)',
      icon: ShieldAlert,
      iconBg: 'var(--google-red-surface)',
      iconColor: 'var(--google-red)',
      headline: t('landing.carousel.sos.headline', 'Send your live location quietly if you are in danger'),
      description: t('landing.carousel.sos.description', 'If someone is threatening you, press one button. It secretly sends your exact map location and a distress message to people you trust or the police without alerting the person near you.'),
      actionText: t('landing.carousel.sos.action', 'Try Emergency SOS')
    },
    {
      id: 'evidence',
      title: t('landing.carousel.evidence.title', 'Private Evidence Locker'),
      badge: t('landing.carousel.evidence.badge', 'Protected Proof'),
      badgeBg: 'var(--google-blue-surface)',
      badgeColor: 'var(--google-blue)',
      icon: Lock,
      iconBg: 'var(--google-blue-surface)',
      iconColor: 'var(--google-blue)',
      headline: t('landing.carousel.evidence.headline', 'Keep screenshots, photos, and voice notes safe on your phone'),
      description: t('landing.carousel.evidence.description', 'Save proof of threats, blackmail, or abuse. Everything is locked securely inside your phone with your secret passcode so no one else can see or tamper with it.'),
      actionText: t('landing.carousel.evidence.action', 'Open Evidence Locker')
    },
    {
      id: 'triage',
      title: t('landing.carousel.triage.title', 'Smart Safety Guide & Chat'),
      badge: t('landing.carousel.triage.badge', 'Helpful Advice'),
      badgeBg: 'var(--google-green-surface)',
      badgeColor: 'var(--google-green)',
      icon: Compass,
      iconBg: 'var(--google-green-surface)',
      iconColor: 'var(--google-green)',
      headline: t('landing.carousel.triage.headline', 'Simple step-by-step advice on what to do next'),
      description: t('landing.carousel.triage.description', 'Choose what happened (like someone threatening to leak private photos or hurting you at home). Get clear instructions in Tagalog, Bisaya, Ilocano, or English on how to stop it safely.'),
      actionText: t('landing.carousel.triage.action', 'Start Safety Guide')
    },
    {
      id: 'directory',
      title: t('landing.carousel.directory.title', 'Emergency Numbers & Protection Orders'),
      badge: t('landing.carousel.directory.badge', 'Free Official Help'),
      badgeBg: 'var(--google-yellow-surface)',
      badgeColor: 'var(--google-yellow)',
      icon: PhoneCall,
      iconBg: 'var(--google-yellow-surface)',
      iconColor: 'var(--google-yellow)',
      headline: t('landing.carousel.directory.headline', 'One-tap call to 911, Women’s Police Desks, and Barangay orders'),
      description: t('landing.carousel.directory.description', 'Find verified emergency numbers and learn how to get an immediate 24-Hour Barangay Protection Order (BPO) from your local barangay hall for free.'),
      actionText: t('landing.carousel.directory.action', 'View Hotlines & BPO Guide')
    },
    {
      id: 'safetyPlan',
      title: t('landing.carousel.safetyPlan.title', 'Personal Escape & Go-Bag Checklist'),
      badge: t('landing.carousel.safetyPlan.badge', 'Peace of Mind'),
      badgeBg: 'var(--google-blue-surface)',
      badgeColor: 'var(--google-blue)',
      icon: CheckSquare,
      iconBg: 'var(--google-blue-surface)',
      iconColor: 'var(--google-blue)',
      headline: t('landing.carousel.safetyPlan.headline', 'Be ready if you ever need to leave quickly'),
      description: t('landing.carousel.safetyPlan.description', 'A quiet checklist of essential documents (birth certificates, PhilSys IDs), emergency cash, keys, and medicines to pack in advance if you ever need to leave safely.'),
      actionText: t('landing.carousel.safetyPlan.action', 'View Escape Checklist')
    }
  ];

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev === 0 ? tools.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev === tools.length - 1 ? 0 : prev + 1));
  };

  const currentTool = tools[currentIndex];
  const IconComponent = currentTool.icon;

  return (
    <div style={{ width: '100%', maxWidth: '820px', margin: '0 auto', position: 'relative' }}>
      {/* Carousel Card */}
      <div
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '24px',
          padding: 'clamp(20px, 5vw, 36px) clamp(16px, 4vw, 32px)',
          boxShadow: 'var(--shadow-sm)',
          minHeight: '300px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          transition: 'all 0.3s ease'
        }}
      >
        <div>
          {/* Top category & index */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <span
              style={{
                fontSize: '12px',
                fontWeight: 600,
                padding: '3px 10px',
                borderRadius: '9999px',
                backgroundColor: currentTool.badgeBg,
                border: '1px solid transparent',
                color: currentTool.badgeColor
              }}
            >
              {currentTool.badge}
            </span>
            <span style={{ fontSize: '12.5px', color: 'var(--text-tertiary)', fontWeight: 500 }}>
              {currentIndex + 1} of {tools.length}
            </span>
          </div>

          {/* Main Title & Icon */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                backgroundColor: currentTool.iconBg,
                color: currentTool.iconColor,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <IconComponent size={22} />
            </div>
            <div>
              <h3 style={{ fontSize: 'clamp(18px, 4vw, 22px)', fontWeight: 600, color: 'var(--text-primary)' }}>
                {currentTool.title}
              </h3>
              <p style={{ fontSize: 'clamp(13px, 3vw, 14.5px)', color: 'var(--google-blue)', fontWeight: 500, marginTop: 2 }}>
                {currentTool.headline}
              </p>
            </div>
          </div>

          {/* User-friendly plain description */}
          <p style={{ fontSize: 'clamp(14px, 3.5vw, 15.5px)', color: 'var(--text-secondary)', lineHeight: 1.55, marginTop: 10 }}>
            {currentTool.description}
          </p>
        </div>

        {/* Card Footer Actions */}
        <div className="carousel-footer-actions">
          <button
            className="btn btn-primary carousel-cta-btn"
            onClick={onOpenDashboard}
          >
            <span>{currentTool.actionText}</span>
            <ArrowRight size={15} />
          </button>

          {/* Navigation Controls */}
          <div className="carousel-nav-controls">
            <button
              onClick={prevSlide}
              className="btn btn-secondary carousel-arrow-btn"
              aria-label="Previous safety tool"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={nextSlide}
              className="btn btn-secondary carousel-arrow-btn"
              aria-label="Next safety tool"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Indicator Dots */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 16 }}>
        {tools.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            style={{
              width: index === currentIndex ? 24 : 8,
              height: 8,
              borderRadius: 4,
              border: 'none',
              backgroundColor: index === currentIndex ? 'var(--google-blue)' : 'var(--border-subtle)',
              cursor: 'pointer',
              transition: 'all 0.25s ease'
            }}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
