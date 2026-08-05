import React from 'react';
import { Direction } from '../types/sprite';
import { PlayerOutfit, Backpack } from '../types/game';

interface PixelArtSpriteProps {
  facing: Direction;
  isMoving: boolean;
  isInteracting: boolean;
  actionType?: 'harvesting' | 'hunting' | 'gathering' | 'picking' | 'none';
  type: 'player' | 'harvest' | 'process' | 'sell' | 'crate' | 'hunter' | 'gatherer' | 'picker' | 'carrier';
  carryType?: 'wood' | 'plank' | 'crate' | 'meat' | 'water' | 'milk' | 'apple' | 'honey' | 'jam' | 'honeyJam' | 'none';
  carryAmount?: number;
  backpack?: Backpack;
  size?: number;
  toolsLevel?: number;
  outfit?: PlayerOutfit;
}

function renderItemGraphic(type: string, key: string, x: number, y: number, scale = 1, opacity = 1) {
  switch (type) {
    case 'wood':
      return (
        <g key={key} transform={`translate(${x}, ${y}) scale(${scale})`} style={{ opacity }}>
          <rect x="-10" y="-18" width="20" height="5" rx="1.5" fill="#78350f" stroke="#451a03" strokeWidth="1" />
          <ellipse cx="-10" cy="-15.5" rx="2" ry="2.5" fill="#fed7aa" stroke="#451a03" strokeWidth="0.5" />
          <line x1="-8" y1="-16" x2="8" y2="-16" stroke="#451a03" strokeWidth="0.5" />
        </g>
      );
    case 'plank':
    case 'planks':
      return (
        <g key={key} transform={`translate(${x}, ${y}) scale(${scale})`} style={{ opacity }}>
          <rect x="-12" y="-16" width="24" height="4" rx="0.5" fill="#e0b878" stroke="#78350f" strokeWidth="1" />
          <line x1="-9" y1="-14" x2="9" y2="-14" stroke="#78350f" strokeWidth="0.5" />
        </g>
      );
    case 'crate':
    case 'crates':
      return (
        <g key={key} transform={`translate(${x}, ${y}) scale(${scale})`} style={{ opacity }}>
          <rect x="-9" y="-20" width="18" height="10" rx="1.5" fill="#c08a4a" stroke="#5c3a21" strokeWidth="1" />
          <path d="M-7,-18 L7,-12 M7,-18 L-7,-12" stroke="#5c3a21" strokeWidth="1" opacity="0.7" />
        </g>
      );
    case 'meat':
      return (
        <g key={key} transform={`translate(${x}, ${y}) scale(${scale})`} style={{ opacity }}>
          <ellipse cx="-3" cy="-15" rx="6" ry="4" fill="#fca5a5" stroke="#be123c" strokeWidth="1" />
          <ellipse cx="3" cy="-17" rx="5" ry="3" fill="#fda4af" stroke="#be123c" strokeWidth="0.8" />
        </g>
      );
    case 'water':
      return (
        <g key={key} transform={`translate(${x}, ${y}) scale(${scale})`} style={{ opacity }}>
          <circle cx="0" cy="-15" r="4.5" fill="#60a5fa" stroke="#1d4ed8" strokeWidth="1" />
          <path d="M0,-20 L-2.5,-15 L2.5,-15 Z" fill="#60a5fa" />
        </g>
      );
    case 'milk':
      return (
        <g key={key} transform={`translate(${x}, ${y}) scale(${scale})`} style={{ opacity }}>
          <rect x="-4" y="-19" width="8" height="9" rx="1" fill="#f8fafc" stroke="#475569" strokeWidth="1" />
          <rect x="-3" y="-21" width="6" height="2" fill="#64748b" />
        </g>
      );
    case 'apple':
      return (
        <g key={key} transform={`translate(${x}, ${y}) scale(${scale})`} style={{ opacity }}>
          <circle cx="0" cy="-15" r="5" fill="#ef4444" stroke="#991b1b" strokeWidth="1" />
          <rect x="-0.5" y="-21" width="1" height="3" fill="#78350f" />
        </g>
      );
    case 'honey':
      return (
        <g key={key} transform={`translate(${x}, ${y}) scale(${scale})`} style={{ opacity }}>
          <rect x="-5" y="-19" width="10" height="8" rx="2" fill="#f59e0b" stroke="#78350f" strokeWidth="1" />
          <rect x="-3" y="-21" width="6" height="2" fill="#d97706" />
        </g>
      );
    case 'jam':
      return (
        <g key={key} transform={`translate(${x}, ${y}) scale(${scale})`} style={{ opacity }}>
          <rect x="-5" y="-19" width="10" height="9" rx="2" fill="#f43f5e" stroke="#881337" strokeWidth="1" />
          <rect x="-4" y="-21" width="8" height="2" fill="#fda4af" />
        </g>
      );
    case 'honeyJam':
      return (
        <g key={key} transform={`translate(${x}, ${y}) scale(${scale})`} style={{ opacity }}>
          <path d="M-5,-12 L-4,-20 L4,-20 L5,-12 Z" fill="#fbbf24" stroke="#78350f" strokeWidth="1" />
          <rect x="-3" y="-22" width="6" height="2" fill="#b45309" />
        </g>
      );
    default:
      return null;
  }
}

export function PixelArtSprite({
  facing,
  isMoving,
  isInteracting,
  actionType = 'none',
  type,
  carryType = 'none',
  carryAmount = 0,
  backpack,
  size = 48,
  toolsLevel = 1,
  outfit,
}: PixelArtSpriteProps) {
  // Determine clothes/theme colors based on type or custom outfit
  let primaryColor = outfit?.shirtColor || '#dc2626'; // default player red plaid
  let overallsColor = outfit?.overallsColor || '#1e3a8a'; // dark blue jeans
  let skinColor = outfit?.skinColor || '#fed7aa'; // light skin peach
  let hatColor = outfit?.hatColor || '#451a03'; // brown cap

  if (type === 'harvest') {
    primaryColor = '#7c3aed';
    overallsColor = '#2e1065';
    hatColor = '#f59e0b';
  } else if (type === 'process') {
    primaryColor = '#d97706';
    overallsColor = '#451a03';
    hatColor = '#b45309';
  } else if (type === 'sell') {
    primaryColor = '#059669';
    overallsColor = '#064e3b';
    hatColor = '#0f172a';
  } else if (type === 'crate') {
    primaryColor = '#ea580c';
    overallsColor = '#1f2937';
    hatColor = '#374151';
  } else if (type === 'hunter') {
    primaryColor = '#be123c';
    overallsColor = '#1f1f1f';
    hatColor = '#3f3f46';
  } else if (type === 'gatherer') {
    primaryColor = '#0891b2';
    overallsColor = '#164e63';
    hatColor = '#155e75';
  } else if (type === 'picker') {
    primaryColor = '#eab308';
    overallsColor = '#713f12';
    hatColor = '#a16207';
  } else if (type === 'carrier') {
    primaryColor = '#6366f1';
    overallsColor = '#1e1b4b';
    hatColor = '#3730a3';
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

  if (backpack) {
    // Multi-resource stack rendering!
    const activeItems = (Object.keys(backpack) as (keyof Backpack)[])
      .map((k) => ({ type: k, count: backpack[k] || 0 }))
      .filter((item) => item.count > 0)
      .sort((a, b) => b.count - a.count);

    if (activeItems.length > 0) {
      // 1. Primary Item (largest count): Center Stack (x = 0)
      const primary = activeItems[0];
      const primaryRenderCount = Math.min(8, primary.count);
      for (let i = 0; i < primaryRenderCount; i++) {
        cargoElements.push(renderItemGraphic(primary.type, `primary-${primary.type}-${i}`, 0, -i * 5));
      }

      // 2. Secondary Items (smaller counts): Left (x = -13) and Right (x = 13) Stacks
      const secondaryPositions = [-13, 13, -20, 20];
      for (let sIdx = 1; sIdx < activeItems.length; sIdx++) {
        const sec = activeItems[sIdx];
        const posX = secondaryPositions[(sIdx - 1) % secondaryPositions.length];
        const secRenderCount = Math.min(5, sec.count);
        for (let i = 0; i < secRenderCount; i++) {
          cargoElements.push(renderItemGraphic(sec.type, `sec-${sec.type}-${sIdx}-${i}`, posX, -i * 4, 0.75));
        }
      }
    }
  } else if (carryType !== 'none' && displayedCount > 0) {
    // Single carryType fallback (e.g. for worker entities)
    const maxStack = 12;
    const totalToRender = Math.min(maxStack, Math.ceil(displayedCount));
    for (let i = 0; i < totalToRender; i++) {
      cargoElements.push(renderItemGraphic(carryType, `single-${carryType}-${i}`, 0, -i * 5));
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

          {/* Right Hand & Swung Tools (Distinct tools for Harvesting, Hunting, Gathering, Picking) */}
          <g 
            style={{
              animation: isInteracting 
                ? (actionType === 'hunting' || type === 'hunter' ? 'bow-shoot 0.4s ease-in-out infinite'
                  : actionType === 'gathering' || type === 'gatherer' ? 'sickle-sweep 0.35s ease-in-out infinite'
                  : actionType === 'picking' ? 'apple-reach 0.35s ease-in-out infinite'
                  : 'axe-chop 0.35s linear infinite') 
                : 'none',
              transformOrigin: '9px -4px',
            }}
          >
            {/* Right hand (Blocky Pixel Art) */}
            <rect x="8.5" y="-5.5" width="4" height="4" fill={skinColor} stroke="#111827" strokeWidth="0.8" />
            
            {/* 1. Axe Tool (Logging) */}
            {(actionType === 'harvesting' || type === 'harvest' || (type === 'player' && actionType === 'none')) && (() => {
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
                  <rect x="-1" y="-14" width="2" height="18" fill={handleColor} stroke="#111827" strokeWidth="0.5" />
                  <path d="M-1,-12 C-5,-13 -6,-15 -2,-17 L1,-14 Z" fill={bladeColor} stroke={strokeColor} strokeWidth="0.5" />
                  <path d="M-3,-13.5 Q-5,-14 -2.5,-16" stroke={shineColor} strokeWidth="0.5" />
                  <path d="M1,-14 L1,-9 L-1,-10 Z" fill={shineColor} />
                </g>
              );
            })()}

            {/* 2. Hunting Bow Tool */}
            {(actionType === 'hunting' || type === 'hunter') && (
              <g transform="translate(9, -10)">
                <path d="M 0,-10 C 8,-5 8,5 0,10" fill="none" stroke="#78350f" strokeWidth="2" />
                <line x1="0" y1="-10" x2="0" y2="10" stroke="#e2e8f0" strokeWidth="0.8" />
                <line x1="-6" y1="0" x2="4" y2="0" stroke="#374151" strokeWidth="1.2" />
              </g>
            )}

            {/* 3. Harvesting Sickle Tool */}
            {(actionType === 'gathering' || type === 'gatherer') && (
              <g transform="translate(9, -8) rotate(30)">
                <rect x="-1" y="-6" width="2" height="10" fill="#78350f" stroke="#111827" strokeWidth="0.5" />
                <path d="M 0,-6 C -8,-12 -12,-2 2,0" fill="none" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
              </g>
            )}

            {/* 4. Apple Fruit Basket / Net */}
            {actionType === 'picking' && (
              <g transform="translate(9, -6)">
                <rect x="0" y="-8" width="10" height="10" rx="2" fill="#d97706" stroke="#451a03" strokeWidth="1" />
                <circle cx="5" cy="-4" r="3" fill="#dc2626" />
              </g>
            )}
          </g>
        </g>
      </svg>
    </div>
  );
}
