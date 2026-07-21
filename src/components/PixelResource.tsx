import React from 'react';

export function PixelLog() {
  return (
    <div className="w-7 h-4 relative flex items-center justify-center drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
      <svg width="28" height="14" viewBox="0 0 28 14" className="overflow-visible">
        {/* Outline */}
        <rect x="2" y="2" width="20" height="10" rx="0" fill="#451a03" stroke="#1c0d02" strokeWidth="1.5" />
        {/* Wood Texture */}
        <rect x="4" y="3" width="16" height="8" fill="#78350f" />
        {/* Grain Lines */}
        <line x1="6" y1="5" x2="16" y2="5" stroke="#a16207" strokeWidth="1" />
        <line x1="8" y1="8" x2="14" y2="8" stroke="#451a03" strokeWidth="1" />
        {/* End Face Cap */}
        <ellipse cx="21" cy="7" rx="3.5" ry="5" fill="#fef3c7" stroke="#451a03" strokeWidth="1.5" />
        {/* Inner Ring */}
        <ellipse cx="21" cy="7" rx="1.5" ry="2.5" fill="#fde047" stroke="#b45309" strokeWidth="0.8" />
      </svg>
    </div>
  );
}

export function PixelWater() {
  return (
    <div className="w-5 h-5 relative flex items-center justify-center drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
      <svg width="20" height="20" viewBox="0 0 20 20" className="overflow-visible">
        {/* Metal Bucket Handle */}
        <path d="M 4,6 C 4,1 16,1 16,6" fill="none" stroke="#6b7280" strokeWidth="1.5" strokeLinecap="round" />
        {/* Bucket Body */}
        <path d="M 4,6 L 16,6 L 13,17 L 7,17 Z" fill="#4b5563" stroke="#1f2937" strokeWidth="1.5" />
        {/* Rim Highlight */}
        <ellipse cx="10" cy="6" rx="6" ry="2" fill="#9ca3af" stroke="#1f2937" strokeWidth="1" />
        {/* Water Inside */}
        <ellipse cx="10" cy="6.5" rx="4.5" ry="1.2" fill="#3b82f6" />
        {/* Water Reflection */}
        <ellipse cx="11.5" cy="6.5" rx="1.5" ry="0.5" fill="#60a5fa" />
        {/* Horizontal Metal Bands */}
        <line x1="6" y1="11" x2="14" y2="11" stroke="#374151" strokeWidth="1" />
        <line x1="6.5" y1="14" x2="13.5" y2="14" stroke="#374151" strokeWidth="1" />
      </svg>
    </div>
  );
}

export function PixelMilk() {
  return (
    <div className="w-4 h-6 relative flex items-center justify-center drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
      <svg width="16" height="24" viewBox="0 0 16 24" className="overflow-visible">
        {/* Bottle Base */}
        <rect x="3" y="7" width="10" height="15" rx="0" fill="#f8fafc" stroke="#334155" strokeWidth="1.5" />
        {/* Milk Level Filling */}
        <rect x="4.5" y="9" width="7" height="11" fill="#ffffff" />
        {/* Bottle Neck */}
        <rect x="5.5" y="3" width="5" height="5" fill="#f1f5f9" stroke="#334155" strokeWidth="1.5" />
        {/* Red Wax Cap */}
        <rect x="4.5" y="0.5" width="7" height="3" fill="#ef4444" stroke="#991b1b" strokeWidth="1" />
        {/* Milk Level Line */}
        <line x1="4.5" y1="9" x2="11.5" y2="9" stroke="#cbd5e1" strokeWidth="1" />
      </svg>
    </div>
  );
}

export function PixelPlank() {
  return (
    <div className="w-7 h-4 relative flex items-center justify-center drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
      <svg width="28" height="14" viewBox="0 0 28 14" className="overflow-visible">
        {/* Plank Body with High Contrast Outline */}
        <rect x="2" y="3" width="24" height="8" rx="0" fill="#e0b878" stroke="#78350f" strokeWidth="1.5" />
        {/* Grain Highlight */}
        <line x1="4" y1="5" x2="22" y2="5" stroke="#fef3c7" strokeWidth="1.2" />
        {/* Grain Shadow */}
        <line x1="6" y1="8" x2="18" y2="8" stroke="#b45309" strokeWidth="1" opacity="0.8" />
        {/* Wooden end cut details */}
        <line x1="2" y1="3" x2="2" y2="11" stroke="#451a03" strokeWidth="1.2" />
        <line x1="26" y1="3" x2="26" y2="11" stroke="#451a03" strokeWidth="1.2" />
      </svg>
    </div>
  );
}

export function PixelCrate() {
  return (
    <div className="w-6 h-6 relative flex items-center justify-center drop-shadow-[0_2px_5px_rgba(0,0,0,0.6)]">
      <svg width="24" height="24" viewBox="0 0 24 24" className="overflow-visible">
        {/* Crate Box with Strong Outline */}
        <rect x="2" y="2" width="20" height="20" fill="#c08a4a" stroke="#451a03" strokeWidth="1.8" />
        {/* Inner Panel Border */}
        <rect x="5" y="5" width="14" height="14" fill="none" stroke="#78350f" strokeWidth="1.2" />
        {/* Structural X-Brace */}
        <line x1="5" y1="5" x2="19" y2="19" stroke="#78350f" strokeWidth="1.5" strokeLinecap="square" />
        {/* X-Brace Highlight */}
        <line x1="5" y1="6" x2="18" y2="19" stroke="#fef3c7" strokeWidth="0.8" opacity="0.4" />
        {/* Corner Rivet Pixels */}
        <rect x="3.5" y="3.5" width="1.5" height="1.5" fill="#451a03" />
        <rect x="19" y="3.5" width="1.5" height="1.5" fill="#451a03" />
        <rect x="3.5" y="19" width="1.5" height="1.5" fill="#451a03" />
        <rect x="19" y="19" width="1.5" height="1.5" fill="#451a03" />
      </svg>
    </div>
  );
}
