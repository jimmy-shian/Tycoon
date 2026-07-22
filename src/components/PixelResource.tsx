import React from 'react';

export function PixelLog() {
  return (
    <div className="w-7 h-5 relative flex items-center justify-center filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)]" style={{ imageRendering: 'pixelated' }}>
      <svg width="28" height="16" viewBox="0 0 28 16" className="overflow-visible">
        {/* Pixel Outline */}
        <rect x="2" y="2" width="24" height="12" fill="#1c0d02" />
        {/* Bark Base */}
        <rect x="3" y="3" width="20" height="10" fill="#78350f" />
        {/* Bark Highlights */}
        <rect x="4" y="4" width="18" height="2" fill="#b45309" />
        <rect x="6" y="8" width="12" height="2" fill="#451a03" />
        {/* End Cut Grain Disk */}
        <rect x="21" y="3" width="4" height="10" fill="#fef3c7" />
        <rect x="22" y="5" width="2" height="6" fill="#fde047" />
        <rect x="22" y="7" width="1" height="2" fill="#b45309" />
      </svg>
    </div>
  );
}

export function PixelWater() {
  return (
    <div className="w-6 h-6 relative flex items-center justify-center filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)]" style={{ imageRendering: 'pixelated' }}>
      <svg width="24" height="24" viewBox="0 0 24 24" className="overflow-visible">
        {/* Outer Black Pixel Outline */}
        <path d="M 12,2 L 17,9 L 21,15 L 20,21 L 12,23 L 4,21 L 3,15 L 7,9 Z" fill="#0f172a" />
        {/* Water Drop Deep Fill */}
        <path d="M 12,4 L 16,10 L 19,15 L 18,19 L 12,21 L 6,19 L 5,15 L 8,10 Z" fill="#1d4ed8" />
        {/* Mid-Tone Cyan Fill */}
        <path d="M 12,5 L 15,10 L 17,15 L 16,18 L 12,19 L 8,18 L 7,15 L 9,10 Z" fill="#3b82f6" />
        {/* Specular White Pixel Glint */}
        <rect x="8" y="10" width="3" height="3" fill="#ffffff" />
        <rect x="7" y="13" width="2" height="4" fill="#ffffff" />
        <rect x="10" y="8" width="2" height="2" fill="#93c5fd" />
      </svg>
    </div>
  );
}

export function PixelMilk() {
  return (
    <div className="w-5 h-7 relative flex items-center justify-center filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)]" style={{ imageRendering: 'pixelated' }}>
      <svg width="20" height="28" viewBox="0 0 20 28" className="overflow-visible">
        {/* Outer Black Pixel Outline */}
        <rect x="2" y="2" width="16" height="24" fill="#0f172a" />
        {/* Red Cap */}
        <rect x="5" y="3" width="10" height="3" fill="#dc2626" />
        <rect x="7" y="3" width="4" height="1" fill="#fca5a5" />
        {/* Bottle Neck */}
        <rect x="6" y="6" width="8" height="3" fill="#cbd5e1" />
        {/* Milk Glass Body */}
        <rect x="4" y="9" width="12" height="15" fill="#ffffff" />
        {/* Shadow Side */}
        <rect x="13" y="9" width="3" height="15" fill="#e2e8f0" />
        {/* Glass Glint Line */}
        <rect x="5" y="10" width="2" height="12" fill="#ffffff" />
        {/* Cow Spot detail */}
        <rect x="8" y="14" width="3" height="3" fill="#1e2937" />
        <rect x="10" y="16" width="2" height="2" fill="#1e2937" />
      </svg>
    </div>
  );
}

export function PixelPlank() {
  return (
    <div className="w-8 h-5 relative flex items-center justify-center filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)]" style={{ imageRendering: 'pixelated' }}>
      <svg width="32" height="16" viewBox="0 0 32 16" className="overflow-visible">
        {/* Pixel Outline */}
        <rect x="1" y="3" width="30" height="10" fill="#270e02" />
        {/* Plank Surface */}
        <rect x="2" y="4" width="28" height="8" fill="#e0b878" />
        {/* Top Highlight line */}
        <rect x="3" y="4" width="26" height="2" fill="#fef3c7" />
        {/* Wooden Grain Details */}
        <rect x="6" y="7" width="16" height="1" fill="#b45309" />
        <rect x="10" y="9" width="12" height="1" fill="#78350f" />
        {/* End Nails */}
        <rect x="4" y="6" width="1" height="1" fill="#451a03" />
        <rect x="4" y="9" width="1" height="1" fill="#451a03" />
        <rect x="27" y="6" width="1" height="1" fill="#451a03" />
        <rect x="27" y="9" width="1" height="1" fill="#451a03" />
      </svg>
    </div>
  );
}

export function PixelCrate() {
  return (
    <div className="w-7 h-7 relative flex items-center justify-center filter drop-shadow-[0_2px_5px_rgba(0,0,0,0.7)]" style={{ imageRendering: 'pixelated' }}>
      <svg width="26" height="26" viewBox="0 0 26 26" className="overflow-visible">
        {/* Pixel Outline */}
        <rect x="1" y="1" width="24" height="24" fill="#1c0d02" />
        {/* Box Body Base */}
        <rect x="2" y="2" width="22" height="22" fill="#c08a4a" />
        {/* Inner Bevel Rim */}
        <rect x="4" y="4" width="18" height="18" fill="#78350f" />
        <rect x="5" y="5" width="16" height="16" fill="#a16207" />
        {/* Pixel X-Brace */}
        <path d="M 5,5 L 21,21 M 5,21 L 21,5" stroke="#451a03" strokeWidth="2.5" />
        <path d="M 5,5 L 21,21 M 5,21 L 21,5" stroke="#fef3c7" strokeWidth="1" opacity="0.6" />
        {/* Corner Rivets */}
        <rect x="3" y="3" width="2" height="2" fill="#f59e0b" />
        <rect x="21" y="3" width="2" height="2" fill="#f59e0b" />
        <rect x="3" y="21" width="2" height="2" fill="#f59e0b" />
        <rect x="21" y="21" width="2" height="2" fill="#f59e0b" />
      </svg>
    </div>
  );
}

export function PixelApple() {
  return (
    <div className="w-5 h-5 relative flex items-center justify-center filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)]" style={{ imageRendering: 'pixelated' }}>
      <svg width="20" height="20" viewBox="0 0 20 20" className="overflow-visible">
        {/* Stem */}
        <rect x="9" y="1" width="2" height="4" fill="#451a03" />
        <rect x="11" y="2" width="2" height="2" fill="#15803d" />
        {/* Apple Body Outline */}
        <rect x="3" y="4" width="14" height="14" fill="#1c0d02" />
        {/* Red Fill */}
        <rect x="4" y="5" width="12" height="12" fill="#dc2626" />
        {/* Top Highlight */}
        <rect x="5" y="5" width="4" height="2" fill="#fca5a5" />
        <rect x="5" y="7" width="2" height="2" fill="#ffffff" />
        {/* Shadow Side */}
        <rect x="12" y="10" width="3" height="6" fill="#991b1b" />
      </svg>
    </div>
  );
}

export function PixelHoney() {
  return (
    <div className="w-6 h-6 relative flex items-center justify-center filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)]" style={{ imageRendering: 'pixelated' }}>
      <svg width="22" height="22" viewBox="0 0 22 22" className="overflow-visible">
        {/* Honey Jar Lid */}
        <rect x="6" y="2" width="10" height="3" fill="#78350f" stroke="#1c0d02" strokeWidth="1" />
        {/* Glass Jar Body Outline */}
        <rect x="3" y="5" width="16" height="15" fill="#1c0d02" />
        {/* Honey Amber Liquid */}
        <rect x="4" y="6" width="14" height="13" fill="#f59e0b" />
        <rect x="5" y="7" width="12" height="11" fill="#fbbf24" />
        {/* Golden Glint */}
        <rect x="6" y="8" width="3" height="7" fill="#fef08a" />
        <rect x="6" y="8" width="2" height="3" fill="#ffffff" />
        {/* Honeycomb Sticker */}
        <rect x="9" y="11" width="4" height="4" fill="#d97706" />
      </svg>
    </div>
  );
}

export function PixelJam() {
  return (
    <div className="w-6 h-6 relative flex items-center justify-center filter drop-shadow-[0_2px_5px_rgba(0,0,0,0.7)]" style={{ imageRendering: 'pixelated' }}>
      <svg width="22" height="22" viewBox="0 0 22 22" className="overflow-visible">
        {/* Cloth Cover Lid */}
        <rect x="4" y="1" width="14" height="4" fill="#b91c1c" stroke="#1c0d02" strokeWidth="1" />
        <rect x="3" y="4" width="16" height="2" fill="#ef4444" />
        {/* Jar Glass Body */}
        <rect x="3" y="6" width="16" height="14" fill="#1c0d02" />
        {/* Jam Dark Red Content */}
        <rect x="4" y="7" width="14" height="12" fill="#be123c" />
        <rect x="5" y="8" width="12" height="10" fill="#e11d48" />
        {/* Glint */}
        <rect x="6" y="9" width="2" height="6" fill="#fca5a5" />
        <rect x="6" y="9" width="1" height="3" fill="#ffffff" />
        {/* Label */}
        <rect x="9" y="11" width="5" height="5" fill="#fef3c7" />
        <rect x="10" y="13" width="3" height="1" fill="#be123c" />
      </svg>
    </div>
  );
}

export function PixelHoneyJam() {
  return (
    <div className="w-7 h-7 relative flex items-center justify-center filter drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)] animate-pulse" style={{ imageRendering: 'pixelated' }}>
      <svg width="26" height="26" viewBox="0 0 26 26" className="overflow-visible">
        {/* Golden Crown Lid */}
        <rect x="5" y="1" width="16" height="4" fill="#eab308" stroke="#1c0d02" strokeWidth="1" />
        <rect x="4" y="4" width="18" height="2" fill="#fef08a" />
        {/* Jar Body */}
        <rect x="3" y="6" width="20" height="18" fill="#1c0d02" />
        <rect x="4" y="7" width="18" height="16" fill="#d97706" />
        {/* Swirl Honey Jam Mix */}
        <rect x="6" y="9" width="14" height="12" fill="#f59e0b" />
        <rect x="8" y="11" width="10" height="8" fill="#be123c" />
        {/* Sparkle Glint */}
        <rect x="7" y="10" width="3" height="7" fill="#ffffff" />
        <rect x="11" y="13" width="4" height="4" fill="#fde047" />
      </svg>
    </div>
  );
}


