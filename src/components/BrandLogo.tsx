import React from 'react';

export const BrandLogo: React.FC<{ size?: number }> = ({ size = 36 }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 64 64"
    width={size}
    height={size}
    fill="none"
    style={{ filter: 'drop-shadow(0 0 12px rgba(99,102,241,0.65))' }}
  >
    <defs>
      <linearGradient id="ashIndigoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#818cf8" />
        <stop offset="50%" stopColor="#6366f1" />
        <stop offset="100%" stopColor="#3730a3" />
      </linearGradient>
      <linearGradient id="ashSaffronGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fde047" />
        <stop offset="100%" stopColor="#f59e0b" />
      </linearGradient>
    </defs>
    <polygon
      points="32,4 58,18 58,46 32,60 6,46 6,18"
      fill="#0b0d1f"
      stroke="url(#ashIndigoGrad)"
      strokeWidth="2.5"
    />
    <polygon
      points="32,8 53,20 53,44 32,56 11,44 11,20"
      fill="none"
      stroke="rgba(129,140,248,0.35)"
      strokeWidth="1"
      strokeDasharray="3,2"
    />
    <path
      d="M32 48 V24 M32 38 C24 38 18 30 20 22 C26 22 30 28 32 34 M32 32 C38 28 44 22 44 16 C38 16 34 22 32 28"
      stroke="url(#ashSaffronGrad)"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="32" cy="40" r="5" fill="#15193a" stroke="url(#ashSaffronGrad)" strokeWidth="1.8" />
    <circle cx="32" cy="40" r="1.8" fill="#fbbf24" />
    <circle cx="32" cy="14" r="2.5" fill="url(#ashSaffronGrad)" />
    <circle cx="18" cy="22" r="2" fill="#818cf8" />
    <circle cx="44" cy="16" r="2" fill="#818cf8" />
  </svg>
);
