import React from 'react';
import { Direction } from '../types/sprite';

interface PixelArtSpriteProps {
  facing: Direction;
  isMoving: boolean;
  isInteracting: boolean;
  type: 'player' | 'harvest' | 'process' | 'sell' | 'crate' | 'hunter' | 'gatherer';
  carryType?: 'wood' | 'plank' | 'crate' | 'meat' | 'water' | 'milk' | 'none';
  carryAmount?: number;
  size?: number;
  toolsLevel?: number;
}

export function PixelArtSprite({
  facing,
  isMoving,
  isInteracting,
  type,
  carryType = 'none',
  carryAmount = 0,
  size = 48,
  toolsLevel = 1,
}: PixelArtSpriteProps) {
  // Determine clothes/theme colors based on type
  let primaryColor = '#d97706'; // default player amber
  let overallsColor = '#1d4ed8'; // blue overalls
  let skinColor = '#fed7aa'; // light skin peach
  let hatColor = '#7c2d12'; // dark cap

  if (type === 'player') {
    primaryColor = '#dc2626'; // red plaid shirt
    overallsColor = '#1e3a8a'; // dark blue jeans
    hatColor = '#451a03'; // brown lumberjack cap
  } else if (type === 'harvest') {
    primaryColor = '#7c3aed'; // purple worker
    overallsColor = '#2e1065';
    hatColor = '#f59e0b'; // orange hard hat
  } else if (type === 'process') {
    primaryColor = '#d97706'; // amber operator
    overallsColor = '#451a03';
    hatColor = '#b45309'; // yellow-brown helmet
  } else if (type === 'sell') {
    primaryColor = '#059669'; // green trader
    overallsColor = '#064e3b';
    hatColor = '#0f172a'; // black fedora
  } else if (type === 'crate') {
    primaryColor = '#ea580c'; // orange wood packer
    overallsColor = '#1f2937';
    hatColor = '#374151'; // dark visor
  } else if (type === 'hunter') {
    primaryColor = '#be123c'; // rose red hunter
    overallsColor = '#1f1f1f';
    hatColor = '#3f3f46'; // dark gray cap
  } else if (type === 'gatherer') {
    primaryColor = '#0891b2'; // cyan gatherer
    overallsColor = '#164e63';
    hatColor = '#0e7490'; // teal cap
  }

  const [displayedCount, setDisplayedCount] = React.useState(carryAmount);

  React.useEffect(() => {
    let active = true;
    const animate = () => {
      if (!active) return;
      setDisplayedCount((prev) => {
        const diff = carryAmount - prev;
        if (Math.abs(diff) < 0.04) {
          return carryAmount;
        }
        return prev + diff * 0.16;
      });
      requestAnimationFrame(animate);
    };
    animate();
    return () => {
      active = false;
    };
  }, [carryAmount]);

  // Calculate cargo items to draw on the backpack pile
  const cargoElements: React.ReactNode[] = [];
  if (carryType !== 'none' && displayedCount > 0) {
    const maxStack = 12;
    const fullItems = Math.floor(displayedCount);
    const partialItemOpacity = displayedCount - fullItems;
    const totalToRender = Math.min(maxStack, Math.ceil(displayedCount));

    for (let i = 0; i < totalToRender; i++) {
      const offsetY = -i * 5;
      const isTop = i === totalToRender - 1;
      const opacity = isTop ? (partialItemOpacity > 0 ? partialItemOpacity : 1) : 1;
      const scale = isTop ? 0.6 + 0.4 * opacity : 1;

      if (carryType === 'wood') {
        // Pixel Log SVG representation
        cargoElements.push(
          <g 
            key={`wood-${i}`} 
            transform={`translate(0, ${offsetY}) scale(${scale})`} 
            style={{ opacity, transition: 'opacity 0.2s, transform 0.2s' }}
            className="drop-shadow"
          >
            <rect x="-10" y="-18" width="20" height="5" rx="1.5" fill="#78350f" stroke="#451a03" strokeWidth="1" />
            <ellipse cx="-10" cy="-15.5" rx="2" ry="2.5" fill="#fed7aa" stroke="#451a03" strokeWidth="0.5" />
            <line x1="-8" y1="-16" x2="8" y2="-16" stroke="#451a03" strokeWidth="0.5" />
          </g>
        );
      } else if (carryType === 'plank') {
        // Pixel Plank SVG representation
        cargoElements.push(
          <g 
            key={`plank-${i}`} 
            transform={`translate(0, ${offsetY}) scale(${scale})`} 
            style={{ opacity, transition: 'opacity 0.2s, transform 0.2s' }}
            className="drop-shadow"
          >
            <rect x="-12" y="-16" width="24" height="4" rx="0.5" fill="#e0b878" stroke="#78350f" strokeWidth="1" />
            <line x1="-9" y1="-14" x2="9" y2="-14" stroke="#78350f" strokeWidth="0.5" />
          </g>
        );
      } else if (carryType === 'crate') {
        // Pixel Crate SVG representation
        cargoElements.push(
          <g 
            key={`crate-${i}`} 
            transform={`translate(0, ${offsetY - i * 1.5}) scale(${scale})`} 
            style={{ opacity, transition: 'opacity 0.2s, transform 0.2s' }}
            className="drop-shadow"
          >
            <rect x="-9" y="-20" width="18" height="10" rx="1.5" fill="#c08a4a" stroke="#5c3a21" strokeWidth="1" />
            <path d="M-7,-18 L7,-12 M7,-18 L-7,-12" stroke="#5c3a21" strokeWidth="1" opacity="0.7" />
          </g>
        );
      } else if (carryType === 'meat') {
        // Pixel Meat SVG representation
        cargoElements.push(
          <g 
            key={`meat-${i}`} 
            transform={`translate(0, ${offsetY}) scale(${scale})`} 
            style={{ opacity, transition: 'opacity 0.2s, transform 0.2s' }}
            className="drop-shadow"
          >
            <ellipse cx="-5" cy="-15" rx="6" ry="4" fill="#fca5a5" stroke="#be123c" strokeWidth="1" />
            <ellipse cx="5" cy="-17" rx="5" ry="3" fill="#fda4af" stroke="#be123c" strokeWidth="0.8" />
          </g>
        );
      }
    }
  }

  // Draw the facing direction elements
  let eyeGroup: React.ReactNode = null;
  let facialHair: React.ReactNode = null;
  let capVisor: React.ReactNode = null;

  if (facing === 'down') {
    eyeGroup = (
      <g>
        {/* Pixel Eyes */}
        <rect x="-6" y="-3" width="2" height="2" fill="#000" />
        <rect x="4" y="-3" width="2" height="2" fill="#000" />
        {/* Rosy checks */}
        <rect x="-9" y="-1" width="2" height="1" fill="#fca5a5" />
        <rect x="7" y="-1" width="2" height="1" fill="#fca5a5" />
      </g>
    );
    facialHair = type === 'player' ? (
      <path d="M-6,1 L6,1 L4,4 L-4,4 Z" fill="#451a03" />
    ) : null;
    capVisor = (
      <rect x="-8" y="-7" width="16" height="2" fill={hatColor} rx="0.5" />
    );
  } else if (facing === 'left') {
    eyeGroup = (
      <g>
        <rect x="-7" y="-3" width="2" height="2" fill="#000" />
        <rect x="-8" y="-1" width="2" height="1" fill="#fca5a5" />
      </g>
    );
    facialHair = type === 'player' ? (
      <path d="M-8,1 L-2,1 L-4,4 Z" fill="#451a03" />
    ) : null;
    capVisor = (
      <rect x="-11" y="-7" width="10" height="2" fill={hatColor} rx="0.5" />
    );
  } else if (facing === 'right') {
    eyeGroup = (
      <g>
        <rect x="5" y="-3" width="2" height="2" fill="#000" />
        <rect x="6" y="-1" width="2" height="1" fill="#fca5a5" />
      </g>
    );
    facialHair = type === 'player' ? (
      <path d="M2,1 L8,1 L4,4 Z" fill="#451a03" />
    ) : null;
    capVisor = (
      <rect x="1" y="-7" width="10" height="2" fill={hatColor} rx="0.5" />
    );
  } else if (facing === 'up') {
    // Show back of head
    eyeGroup = null;
    facialHair = null;
    capVisor = (
      <rect x="-7" y="-7" width="14" height="2" fill={hatColor} opacity="0.6" />
    );
  }

  // Tool rendering (swinging Axe when harvesting)
  const isChopper = type === 'player' || type === 'harvest';
  const showAxe = isChopper && isInteracting;

  return (
    <div 
      className="relative flex items-center justify-center select-none pointer-events-none"
      style={{
        width: `${size}px`,
        height: `${size}px`,
      }}
    >
      {/* 1. Footprint Drop Shadow */}
      <div className="absolute bottom-1.5 w-[34px] h-[8px] bg-black/40 rounded-full blur-[1px] transform -translate-x-[0.5px]" />

      {/* 2. Character body container with bobbing/walk bounce */}
      <svg
        width="100%"
        height="100%"
        viewBox="-24 -36 48 48"
        className={`overflow-visible ${isMoving ? 'origin-bottom' : ''}`}
        style={{
          animation: isMoving ? 'walk-bounce 0.35s ease-in-out infinite' : 'none',
        }}
      >
        {/* A. Cargo Pile (Behind character when facing down/sides, or in front if facing up) */}
        {facing !== 'up' && (
          <g transform="translate(0, 5)">
            {cargoElements}
          </g>
        )}

        {/* B. Legs (Animated swinging when moving) */}
        <g>
          {/* Left leg */}
          <rect 
            x="-6" 
            y="2" 
            width="3" 
            height="6" 
            fill={overallsColor} 
            stroke="#111827" 
            strokeWidth="0.8"
            style={{
              animation: isMoving ? 'limb-swing-left 0.35s ease-in-out infinite' : 'none',
              transformOrigin: '-4.5px 2px',
            }}
          />
          {/* Right leg */}
          <rect 
            x="3" 
            y="2" 
            width="3" 
            height="6" 
            fill={overallsColor} 
            stroke="#111827" 
            strokeWidth="0.8"
            style={{
              animation: isMoving ? 'limb-swing-right 0.35s ease-in-out infinite' : 'none',
              transformOrigin: '4.5px 2px',
            }}
          />
        </g>

        {/* C. Body / Torso */}
        <g>
          {/* Torso Shirt */}
          <rect x="-8" y="-12" width="16" height="15" fill={primaryColor} stroke="#111827" strokeWidth="1" />
          
          {/* Shirt details (Checked grid for lumberjack vibe) */}
          {type === 'player' && (
            <g opacity="0.35">
              <line x1="-8" y1="-7" x2="8" y2="-7" stroke="#000" strokeWidth="1" />
              <line x1="-8" y1="-2" x2="8" y2="-2" stroke="#000" strokeWidth="1" />
              <line x1="-3" y1="-12" x2="-3" y2="3" stroke="#000" strokeWidth="1" />
              <line x1="3" y1="-12" x2="3" y2="3" stroke="#000" strokeWidth="1" />
            </g>
          )}

          {/* Overalls straps */}
          <rect x="-6" y="-12" width="2" height="15" fill={overallsColor} opacity="0.85" />
          <rect x="4" y="-12" width="2" height="15" fill={overallsColor} opacity="0.85" />
          <rect x="-8" y="-1" width="16" height="4" fill={overallsColor} stroke="#111827" strokeWidth="0.8" />
        </g>

        {/* D. Cargo Pile (Render in front if facing up) */}
        {facing === 'up' && (
          <g transform="translate(0, -3)">
            {cargoElements}
          </g>
        )}

        {/* E. Head */}
        <g transform="translate(0, -12)">
          {/* Hair back layer */}
          <rect x="-8" y="-10" width="16" height="10" fill="#312e81" stroke="#111827" strokeWidth="0.8" />
          
          {/* Face peach block */}
          <rect x="-7" y="-9" width="14" height="10" fill={skinColor} stroke="#111827" strokeWidth="1" />
          
          {/* Dynamic eye and beard indicators */}
          {eyeGroup}
          {facialHair}

          {/* Hair Front Lock */}
          {facing !== 'up' && (
            <path d="M-8,-9 L0,-6 L8,-9 Z" fill="#312e81" />
          )}

          {/* Helmet/Cap */}
          <path d="M-8,-9 L-8,-14 L8,-14 L8,-9 Z" fill={hatColor} stroke="#111827" strokeWidth="1" />
          {/* Visor */}
          {capVisor}
        </g>

        {/* F. Arms & Interactive Tool (Chopping Axe) */}
        <g>
          {/* Left hand (Blocky Pixel Art) */}
          <rect 
            x="-11.5" 
            y="-5.5" 
            width="4" 
            height="4" 
            fill={skinColor} 
            stroke="#111827" 
            strokeWidth="0.8"
            style={{
              animation: isMoving ? 'limb-swing-right 0.35s ease-in-out infinite' : 'none',
              transformOrigin: '-10px -4px',
            }}
          />

          {/* Right Hand & Swung Axe */}
          <g 
            style={{
              animation: showAxe ? 'axe-chop 0.35s linear infinite' : 'none',
              transformOrigin: '9px -4px',
            }}
          >
            {/* Right hand (Blocky Pixel Art) */}
            <rect x="8.5" y="-5.5" width="4" height="4" fill={skinColor} stroke="#111827" strokeWidth="0.8" />
            
            {/* Axe Tool */}
            {isChopper && (() => {
              const currentToolsLevel = type === 'player' ? toolsLevel : 1;
              let bladeColor = "#9ca3af";
              let strokeColor = "#374151";
              let shineColor = "#f3f4f6";
              let handleColor = "#78350f";

              if (currentToolsLevel === 2) {
                bladeColor = "#22d3ee";
                strokeColor = "#0891b2";
                shineColor = "#e0f2fe";
              } else if (currentToolsLevel === 3) {
                bladeColor = "#fbbf24";
                strokeColor = "#b45309";
                shineColor = "#fef3c7";
              } else if (currentToolsLevel === 4) {
                bladeColor = "#c084fc";
                strokeColor = "#6b21a8";
                shineColor = "#faf5ff";
                handleColor = "#1e1b4b";
              }

              return (
                <g transform="translate(9, -8) rotate(-15)">
                  {/* Axe handle */}
                  <rect x="-1" y="-14" width="2" height="18" fill={handleColor} rx="0" stroke="#111827" strokeWidth="0.5" />
                  {/* Blade */}
                  <path d="M-1,-12 C-5,-13 -6,-15 -2,-17 L1,-14 Z" fill={bladeColor} stroke={strokeColor} strokeWidth="0.5" />
                  <path d="M-3,-13.5 Q-5,-14 -2.5,-16" stroke={shineColor} strokeWidth="0.5" />
                  {/* Axe edge shine */}
                  <path d="M1,-14 L1,-9 L-1,-10 Z" fill={shineColor} />
                </g>
              );
            })()}
          </g>
        </g>
      </svg>
    </div>
  );
}
