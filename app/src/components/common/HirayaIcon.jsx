import React from 'react';

/**
 * Enhanced Hiraya Logo: "Hope, Care, Safety & Support"
 * Visual Elements:
 * 1. Gentle Cupping Hands / Embracing Wings (Care, Warmth & Support / Kalinga)
 * 2. The Luminous Radiant Star of Hiraya (Hope, Truth & Vision / Pag-asa)
 * 3. Soft Organic Arch of Sanctuary (Protection, Peace & Rebirth / Kaligtasan)
 */
export default function HirayaIcon({ size = 24, color = '#ffffff' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: 'block' }}
    >
      {/* 1. The Central Luminous Star of Hope & Aspiration */}
      <path
        d="M12 3.2C12 5.6 13.4 7.5 15.8 7.5C13.4 7.5 12 9.4 12 11.8C12 9.4 10.6 7.5 8.2 7.5C10.6 7.5 12 5.6 12 3.2Z"
        fill={color}
      />

      {/* 2. Left Supporting Hand / Embracing Wing (Care & Kalinga) */}
      <path
        d="M4.2 13.8C5.1 10.6 7.6 8.8 9.8 9.4C10.6 9.6 11.2 10.2 11.4 11C10.2 11.4 8.5 12.4 7.8 14.2C7.2 15.6 7.6 17.2 8.6 18.2C6.4 17.6 4.8 15.9 4.2 13.8Z"
        fill={color}
        opacity="0.92"
      />

      {/* 3. Right Supporting Hand / Embracing Wing (Care & Kalinga) */}
      <path
        d="M19.8 13.8C18.9 10.6 16.4 8.8 14.2 9.4C13.4 9.6 12.8 10.2 12.6 11C13.8 11.4 15.5 12.4 16.2 14.2C16.8 15.6 16.4 17.2 15.4 18.2C17.6 17.6 19.2 15.9 19.8 13.8Z"
        fill={color}
        opacity="0.92"
      />

      {/* 4. Base Sheltering Arc / Cradle of Safety (Sanctuary & Protection) */}
      <path
        d="M6.5 16.8C8 19.2 10.2 20.5 12 20.5C13.8 20.5 16 19.2 17.5 16.8C16.2 18.2 14.2 19 12 19C9.8 19 7.8 18.2 6.5 16.8Z"
        fill={color}
        opacity="0.8"
      />
    </svg>
  );
}
