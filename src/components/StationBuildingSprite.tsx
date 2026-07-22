import React from 'react';

interface StationBuildingSpriteProps {
  stationId: string;
  level?: number;
  isProcessing?: boolean;
  unlocked?: boolean;
  progress?: number;
}

export function StationBuildingSprite({
  stationId,
  level = 1,
  isProcessing = false,
  unlocked = true,
}: StationBuildingSpriteProps) {
  // Common isometric shadow drop
  const shadow = (
    <ellipse cx="60" cy="95" rx="45" ry="14" fill="rgba(0,0,0,0.35)" />
  );

  switch (stationId) {
    case 'forest':
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full overflow-visible pointer-events-none drop-shadow-xl">
          {shadow}
          {/* Forest Camp Base Grounds */}
          <polygon points="60,35 105,60 60,85 15,60" fill="#2d3b2a" stroke="#1e291b" strokeWidth="2" />
          
          {/* Wooden Log Tent Structure */}
          <polygon points="60,20 85,55 35,55" fill="#854d0e" stroke="#451a03" strokeWidth="2" />
          <polygon points="60,20 85,55 60,65" fill="#a16207" />
          <polygon points="35,55 60,20 60,65" fill="#78350f" />
          {/* Tent Door Opening */}
          <polygon points="60,38 72,55 48,55" fill="#291405" />

          {/* Stacked Firewood Logs */}
          <g transform="translate(18, 55)">
            <rect x="0" y="4" width="16" height="4" rx="2" fill="#9a3412" stroke="#451a03" strokeWidth="1" />
            <rect x="2" y="0" width="14" height="4" rx="2" fill="#7c2d12" stroke="#451a03" strokeWidth="1" />
            <circle cx="2" cy="6" r="1.5" fill="#fed7aa" />
            <circle cx="4" cy="2" r="1.5" fill="#fed7aa" />
          </g>

          {/* Tree Stump with embedded Axe */}
          <g transform="translate(80, 52)">
            <ellipse cx="8" cy="12" rx="7" ry="4" fill="#78350f" stroke="#451a03" strokeWidth="1" />
            <ellipse cx="8" cy="11" rx="5" ry="2.5" fill="#fed7aa" />
            {/* Axe Handle & Blade */}
            <line x1="8" y1="11" x2="16" y2="-2" stroke="#78350f" strokeWidth="2.5" strokeLinecap="round" />
            <polygon points="8,10 5,6 10,4" fill="#9ca3af" stroke="#4b5563" strokeWidth="1" />
          </g>

          {/* Campfire with Animated Flame & Smoke */}
          <g transform="translate(60, 72)">
            <line x1="-8" y1="-2" x2="8" y2="2" stroke="#451a03" strokeWidth="3" strokeLinecap="round" />
            <line x1="-6" y1="2" x2="6" y2="-2" stroke="#451a03" strokeWidth="3" strokeLinecap="round" />
            <path d="M0,2 Q-4,-6 0,-14 Q4,-6 0,2 Z" fill="#ef4444" className="animate-pulse" />
            <path d="M0,2 Q-2.5,-4 0,-10 Q2.5,-4 0,2 Z" fill="#f59e0b" />
            <path d="M0,2 Q-1,-2 0,-6 Q1,-2 0,2 Z" fill="#fef08a" />
          </g>
        </svg>
      );

    case 'waterWell':
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full overflow-visible pointer-events-none drop-shadow-xl">
          {shadow}
          <polygon points="60,40 100,60 60,80 20,60" fill="#4b5563" stroke="#1f2937" strokeWidth="2" />
          <path d="M 36,60 L 36,75 C 36,83 84,83 84,75 L 84,60 C 84,68 36,68 36,60 Z" fill="#6b7280" stroke="#374151" strokeWidth="2" />
          <ellipse cx="60" cy="60" rx="24" ry="9" fill="#1f2937" stroke="#374151" strokeWidth="2" />
          <ellipse cx="60" cy="62" rx="20" ry="7" fill="#2563eb" />
          <ellipse cx="56" cy="61" rx="12" ry="4" fill="#60a5fa" opacity="0.6" className="animate-pulse" />

          <rect x="38" y="24" width="5" height="38" fill="#78350f" stroke="#451a03" strokeWidth="1" />
          <rect x="77" y="24" width="5" height="38" fill="#78350f" stroke="#451a03" strokeWidth="1" />

          <polygon points="60,8 10,30 110,30" fill="#991b1b" stroke="#450a0a" strokeWidth="2" />
          <polygon points="60,8 110,30 60,34" fill="#b91c1c" />

          <line x1="60" y1="26" x2="60" y2="48" stroke="#d97706" strokeWidth="2" />
          <rect x="54" y="46" width="12" height="12" rx="2" fill="#9ca3af" stroke="#374151" strokeWidth="1.5" />
          <ellipse cx="60" cy="64" rx="8" ry="3" fill="none" stroke="#93c5fd" strokeWidth="1.5" className="animate-ping" style={{ animationDuration: '2.5s' }} />
        </svg>
      );

    case 'cowPasture': {
      // Dynamic Visual Scaling based on Level: More cows (1 -> 2 -> 3 -> 4), bigger barn house & rich details!
      const cowCount = level >= 6 ? 4 : level >= 4 ? 3 : level >= 2 ? 2 : 1;
      const hasBarn = level >= 3;
      const isMegaRanch = level >= 5;

      return (
        <svg viewBox="0 0 130 120" className="w-full h-full overflow-visible pointer-events-none drop-shadow-xl">
          {shadow}
          {/* Pasture Grass & Mud Field - Scales larger with level */}
          <polygon points="65,25 125,55 65,88 5,55" fill="#3f3724" stroke="#262115" strokeWidth="2" />
          <polygon points="65,30 115,55 65,82 15,55" fill={isMegaRanch ? "#166534" : "#15803d"} opacity="0.8" />

          {/* Wooden Fence Perimeter - Doubled rails for higher levels */}
          <polygon points="15,52 65,27 115,52 65,77" fill="none" stroke="#78350f" strokeWidth={hasBarn ? 3.5 : 2.5} strokeDasharray="10 3" />

          {/* Background Barn House (Unlocked at Level 3+) */}
          {hasBarn && (
            <g transform="translate(75, 12)">
              {/* Red Barn Structure */}
              <polygon points="20,5 38,18 38,36 2,36 2,18" fill={isMegaRanch ? "#b91c1c" : "#991b1b"} stroke="#450a0a" strokeWidth="1.5" />
              <polygon points="20,5 38,18 20,22 2,18" fill="#ef4444" />
              {/* White Barn Doors & Trim */}
              <rect x="12" y="22" width="16" height="14" fill="#f8fafc" stroke="#450a0a" strokeWidth="1" />
              <line x1="12" y1="22" x2="28" y2="36" stroke="#b91c1c" strokeWidth="1.5" />
              <line x1="28" y1="22" x2="12" y2="36" stroke="#b91c1c" strokeWidth="1.5" />
              {/* Spinning Windmill / Weather Vane (Level 5+) */}
              {isMegaRanch && (
                <g transform="translate(20, -2)">
                  <line x1="0" y1="0" x2="0" y2="7" stroke="#fbbf24" strokeWidth="1.5" />
                  <g className="animate-spin" style={{ animationDuration: '4s' }}>
                    <line x1="-6" y1="-3" x2="6" y2="3" stroke="#f8fafc" strokeWidth="1.5" />
                    <line x1="-6" y1="3" x2="6" y2="-3" stroke="#f8fafc" strokeWidth="1.5" />
                  </g>
                </g>
              )}
            </g>
          )}

          {/* DYNAMIC COWS GENERATION BASED ON LEVEL (1 to 4 Cows) */}
          {/* Cow 1: Primary Center Cow */}
          <g transform="translate(38, 38)">
            <ellipse cx="16" cy="24" rx="13" ry="4.5" fill="rgba(0,0,0,0.3)" />
            <rect x="4" y="8" width="24" height="13" rx="4" fill="#f8fafc" stroke="#09090b" strokeWidth="1.5" />
            <ellipse cx="10" cy="12" rx="4" ry="3" fill="#18181b" />
            <ellipse cx="20" cy="16" rx="3.5" ry="2.5" fill="#18181b" />
            <rect x="22" y="4" width="9" height="9" rx="2" fill="#f8fafc" stroke="#09090b" strokeWidth="1.5" />
            <circle cx="28" cy="7" r="1" fill="#09090b" />
            <polygon points="26,1 24,4 27,4" fill="#fbbf24" />
            <rect x="7" y="20" width="3" height="6" fill="#18181b" />
            <rect x="13" y="20" width="3" height="6" fill="#18181b" />
            <rect x="19" y="20" width="3" height="6" fill="#18181b" />
            <rect x="23" y="20" width="3" height="6" fill="#18181b" />
          </g>

          {/* Cow 2: Unlocked at Level 2+ */}
          {cowCount >= 2 && (
            <g transform="translate(70, 48) scale(0.85)">
              <ellipse cx="16" cy="24" rx="12" ry="4" fill="rgba(0,0,0,0.25)" />
              <rect x="4" y="8" width="22" height="12" rx="3.5" fill="#f8fafc" stroke="#09090b" strokeWidth="1.5" />
              <ellipse cx="14" cy="13" rx="4" ry="3" fill="#ca8a04" /> {/* Brown Spotted Cow! */}
              <rect x="0" y="5" width="8" height="8" rx="2" fill="#f8fafc" stroke="#09090b" strokeWidth="1.5" />
              <circle cx="3" cy="8" r="1" fill="#09090b" />
              <rect x="6" y="19" width="2.5" height="5" fill="#18181b" />
              <rect x="12" y="19" width="2.5" height="5" fill="#18181b" />
              <rect x="17" y="19" width="2.5" height="5" fill="#18181b" />
            </g>
          )}

          {/* Cow 3: Unlocked at Level 4+ */}
          {cowCount >= 3 && (
            <g transform="translate(18, 46) scale(0.8)">
              <ellipse cx="16" cy="24" rx="12" ry="4" fill="rgba(0,0,0,0.25)" />
              <rect x="4" y="8" width="22" height="12" rx="3.5" fill="#f8fafc" stroke="#09090b" strokeWidth="1.5" />
              <ellipse cx="8" cy="11" rx="3.5" ry="2.5" fill="#18181b" />
              <rect x="20" y="3" width="8" height="8" rx="2" fill="#f8fafc" stroke="#09090b" strokeWidth="1.5" />
              <circle cx="25" cy="6" r="1" fill="#09090b" />
              <rect x="6" y="19" width="2.5" height="5" fill="#18181b" />
              <rect x="12" y="19" width="2.5" height="5" fill="#18181b" />
              <rect x="18" y="19" width="2.5" height="5" fill="#18181b" />
            </g>
          )}

          {/* Cow 4: Unlocked at Level 6+ (Master Ranch) */}
          {cowCount >= 4 && (
            <g transform="translate(48, 62) scale(0.75)">
              <rect x="4" y="8" width="22" height="12" rx="3.5" fill="#f8fafc" stroke="#09090b" strokeWidth="1.5" />
              <ellipse cx="12" cy="14" rx="4" ry="3" fill="#18181b" />
              <rect x="20" y="4" width="8" height="8" rx="2" fill="#f8fafc" stroke="#09090b" strokeWidth="1.5" />
              <rect x="6" y="19" width="2.5" height="5" fill="#18181b" />
              <rect x="16" y="19" width="2.5" height="5" fill="#18181b" />
            </g>
          )}

          {/* Hay Bales & Milk Churns */}
          <g transform="translate(14, 62)">
            <ellipse cx="8" cy="6" rx="8" ry="5" fill="#ca8a04" stroke="#713f12" strokeWidth="1" />
            <rect x="0" y="6" width="16" height="8" fill="#eab308" stroke="#713f12" strokeWidth="1" />
          </g>
          {level >= 2 && (
            <g transform="translate(98, 65)">
              {/* Silver Milk Churn */}
              <rect x="2" y="4" width="10" height="12" rx="2" fill="#9ca3af" stroke="#374151" strokeWidth="1" />
              <ellipse cx="7" cy="4" rx="4" ry="1.5" fill="#e5e7eb" />
            </g>
          )}
        </svg>
      );
    }

    case 'sawmill': {
      // Dynamic Visual Scaling based on Level: Single shed -> Industrial Factory -> Steam Mega Mill
      const isAdvanced = level >= 3;
      const isMegaMill = level >= 6;

      return (
        <svg viewBox="0 0 120 120" className="w-full h-full overflow-visible pointer-events-none drop-shadow-xl">
          {shadow}
          {/* Base Yard */}
          <polygon points="60,35 105,58 60,82 15,58" fill="#451a03" stroke="#1c0d02" strokeWidth="2" />

          {/* Main Factory Structure - Expands larger with Level */}
          <polygon 
            points={isMegaMill ? "25,40 60,24 95,40 95,66 25,66" : isAdvanced ? "30,42 60,28 90,42 90,64 30,64" : "35,45 60,32 85,45 85,62 35,62"} 
            fill={isMegaMill ? "#78350f" : "#b45309"} 
            stroke="#451a03" 
            strokeWidth="2" 
          />
          <polygon points={isMegaMill ? "60,24 95,40 95,66 60,54" : "60,32 85,45 85,62 60,52"} fill="#d97706" />

          {/* Metallic Industrial Roof Tiles */}
          <polygon points={isMegaMill ? "60,12 20,34 100,34" : "60,20 28,38 92,38"} fill={isMegaMill ? "#374151" : "#78350f"} stroke="#1f2937" strokeWidth="2" />

          {/* Brick Chimneys emitting Smoke (Level 2+) */}
          {level >= 2 && (
            <g transform="translate(78, 16)">
              <rect x="0" y="0" width="8" height="20" fill="#7f1d1d" stroke="#450a0a" strokeWidth="1" />
              <rect x="-1" y="-2" width="10" height="4" fill="#991b1b" />
              {/* Rising Animated Smoke */}
              <circle cx="4" cy="-6" r="3" fill="#e5e7eb" opacity="0.6" className="animate-ping" style={{ animationDuration: '2s' }} />
              <circle cx="7" cy="-14" r="5" fill="#d1d5db" opacity="0.4" className="animate-ping" style={{ animationDuration: '3s' }} />
            </g>
          )}

          {/* Extra Secondary Chimney for Mega Mill */}
          {isMegaMill && (
            <g transform="translate(32, 18)">
              <rect x="0" y="0" width="7" height="18" fill="#374151" stroke="#111827" strokeWidth="1" />
              <circle cx="3.5" cy="-5" r="3" fill="#e5e7eb" opacity="0.5" className="animate-ping" style={{ animationDuration: '2.5s' }} />
            </g>
          )}

          {/* DYNAMIC SAW BLADES BASED ON LEVEL (1 to 3 Blades) */}
          {/* Main Central Saw Blade */}
          <g transform="translate(60, 58)" className={isProcessing ? 'animate-spin' : ''} style={{ animationDuration: '0.4s' }}>
            <circle cx="0" cy="0" r={isMegaMill ? 16 : 14} fill={isMegaMill ? "#fbbf24" : "#9ca3af"} stroke="#374151" strokeWidth="1.5" />
            <circle cx="0" cy="0" r="4" fill="#1f2937" />
            <path d="M-14,0 L-10,-3 L-10,3 Z M14,0 L10,3 L10,-3 Z M0,-14 L3,-10 L-3,-10 Z M0,14 L-3,10 L3,10 Z" fill="#4b5563" />
          </g>

          {/* Second Saw Blade for Advanced Factory */}
          {isAdvanced && (
            <g transform="translate(42, 60) scale(0.8)" className={isProcessing ? 'animate-spin' : ''} style={{ animationDuration: '0.35s' }}>
              <circle cx="0" cy="0" r="12" fill="#9ca3af" stroke="#374151" strokeWidth="1.5" />
              <circle cx="0" cy="0" r="3" fill="#1f2937" />
            </g>
          )}

          {/* Third Saw Blade for Mega Factory */}
          {isMegaMill && (
            <g transform="translate(78, 60) scale(0.8)" className={isProcessing ? 'animate-spin' : ''} style={{ animationDuration: '0.3s' }}>
              <circle cx="0" cy="0" r="12" fill="#fbbf24" stroke="#78350f" strokeWidth="1.5" />
              <circle cx="0" cy="0" r="3" fill="#1f2937" />
            </g>
          )}

          {/* Spark Particles when Processing */}
          {isProcessing && (
            <g transform="translate(60, 58)" className="animate-ping" style={{ animationDuration: '0.25s' }}>
              <circle cx="6" cy="-8" r="2.5" fill="#fbbf24" />
              <circle cx="-8" cy="6" r="3" fill="#f97316" />
              <circle cx="10" cy="8" r="2" fill="#fef08a" />
            </g>
          )}
        </svg>
      );
    }

    case 'crateMachine': {
      // Dynamic Visual Scaling based on Level: Basic Press -> Dual Press -> Automated Plant
      const isAdvanced = level >= 3;
      const isMegaPlant = level >= 6;

      return (
        <svg viewBox="0 0 120 120" className="w-full h-full overflow-visible pointer-events-none drop-shadow-xl">
          {shadow}
          {!unlocked ? (
            <g>
              <polygon points="60,35 105,58 60,82 15,58" fill="#18181b" stroke="#ef4444" strokeWidth="2" strokeDasharray="6 4" opacity="0.8" />
              <rect x="44" y="44" width="32" height="32" rx="8" fill="#09090b" stroke="#ef4444" strokeWidth="2" />
            </g>
          ) : (
            <g>
              <polygon points="60,35 105,58 60,82 15,58" fill="#3f3f46" stroke="#18181b" strokeWidth="2" />

              {/* Base Hydraulic Press Structure */}
              <rect 
                x={isMegaPlant ? "36" : "42"} 
                y={isMegaPlant ? "28" : "32"} 
                width={isMegaPlant ? "48" : "36"} 
                height="34" 
                rx="4" 
                fill={isMegaPlant ? "#27272a" : "#71717a"} 
                stroke="#18181b" 
                strokeWidth="2" 
              />
              <rect x="46" y="24" width="28" height="12" rx="2" fill="#ea580c" stroke="#7c2d12" strokeWidth="1.5" />

              {/* Robotic Arm / Conveyor Detail for High Levels (Level 4+) */}
              {isAdvanced && (
                <g transform="translate(18, 50)">
                  <rect x="0" y="0" width="16" height="14" rx="2" fill="#d97706" stroke="#78350f" strokeWidth="1" />
                  <line x1="4" y1="0" x2="4" y2="14" stroke="#78350f" strokeWidth="1" />
                  <line x1="12" y1="0" x2="12" y2="14" stroke="#78350f" strokeWidth="1" />
                </g>
              )}

              {/* Gears System - Scales with level */}
              <g transform="translate(60, 48)" className={isProcessing ? 'animate-spin' : ''} style={{ animationDuration: '1s' }}>
                <circle cx="0" cy="0" r="11" fill="#f97316" stroke="#7c2d12" strokeWidth="1" />
                <rect x="-12" y="-2" width="24" height="4" rx="1" fill="#7c2d12" />
                <rect x="-2" y="-12" width="4" height="24" rx="1" fill="#7c2d12" />
                <circle cx="0" cy="0" r="3" fill="#fef08a" />
              </g>

              {/* Secondary Gear for Mega Plant */}
              {isMegaPlant && (
                <g transform="translate(78, 42)" className={isProcessing ? 'animate-spin' : ''} style={{ animationDuration: '0.8s' }}>
                  <circle cx="0" cy="0" r="8" fill="#eab308" stroke="#713f12" strokeWidth="1" />
                  <circle cx="0" cy="0" r="2" fill="#ffffff" />
                </g>
              )}

              {/* Stacks of Completed Wooden Crates at Base */}
              <g transform="translate(82, 60)">
                <rect x="0" y="0" width="14" height="12" rx="2" fill="#ca8a04" stroke="#713f12" strokeWidth="1" />
                {isAdvanced && <rect x="-4" y="-8" width="12" height="10" rx="2" fill="#ca8a04" stroke="#713f12" strokeWidth="1" />}
              </g>
            </g>
          )}
        </svg>
      );
    }

    case 'sellStation':
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full overflow-visible pointer-events-none drop-shadow-xl">
          {shadow}
          <polygon points="60,35 105,58 60,82 15,58" fill="#78350f" stroke="#451a03" strokeWidth="2" />
          <polygon points="25,40 60,22 95,40 60,52" fill="#16a34a" stroke="#14532d" strokeWidth="2" />
          <polygon points="25,40 40,48 40,40" fill="#22c55e" />
          <polygon points="55,40 70,48 70,40" fill="#22c55e" />
          <polygon points="85,40 95,45 95,40" fill="#22c55e" />

          <rect x="35" y="52" width="50" height="20" rx="3" fill="#b45309" stroke="#451a03" strokeWidth="1.5" />
          <g transform="translate(50, 46)">
            <rect x="0" y="0" width="20" height="12" rx="2" fill="#eab308" stroke="#713f12" strokeWidth="1" />
            <circle cx="6" cy="4" r="2" fill="#fef08a" className="animate-pulse" />
            <circle cx="14" cy="6" r="2" fill="#fef08a" className="animate-pulse" />
          </g>
        </svg>
      );

    case 'upgrades':
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full overflow-visible pointer-events-none drop-shadow-xl">
          {shadow}
          <polygon points="60,35 105,58 60,82 15,58" fill="#1e3a8a" stroke="#172554" strokeWidth="2" />
          <path d="M 45,55 L 75,55 L 70,68 L 78,72 L 42,72 L 50,68 Z" fill="#374151" stroke="#111827" strokeWidth="1.5" />
          <g transform="translate(60, 45)">
            <circle cx="0" cy="0" r="12" fill="#dc2626" opacity="0.6" className="animate-ping" style={{ animationDuration: '2s' }} />
            <polygon points="-8,-4 8,-4 12,2 -4,2" fill="#9ca3af" stroke="#374151" strokeWidth="1" />
          </g>
        </svg>
      );

    case 'recruitment':
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full overflow-visible pointer-events-none drop-shadow-xl">
          {shadow}
          <polygon points="60,35 105,58 60,82 15,58" fill="#581c87" stroke="#3b0764" strokeWidth="2" />
          <polygon points="60,15 95,50 25,50" fill="#7e22ce" stroke="#4c1d95" strokeWidth="2" />
          <polygon points="60,15 95,50 60,60" fill="#9333ea" />
          <polygon points="25,50 60,15 60,60" fill="#6b21a8" />
          <line x1="60" y1="15" x2="60" y2="2" stroke="#fbbf24" strokeWidth="2" />
          <polygon points="60,2 78,6 60,10" fill="#eab308" />
        </svg>
      );

    case 'jamFactory':
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full overflow-visible pointer-events-none drop-shadow-xl">
          {shadow}
          {!unlocked ? (
            <g>
              <polygon points="60,35 105,58 60,82 15,58" fill="#18181b" stroke="#be123c" strokeWidth="2" strokeDasharray="6 4" opacity="0.8" />
              <rect x="44" y="44" width="32" height="32" rx="8" fill="#09090b" stroke="#be123c" strokeWidth="2" />
            </g>
          ) : (
            <g>
              <polygon points="60,35 105,58 60,82 15,58" fill="#881337" stroke="#4c0519" strokeWidth="2" />
              <rect x="36" y="30" width="48" height="34" rx="4" fill="#e11d48" stroke="#881337" strokeWidth="2" />
              {/* Giant Honey Jam Vat with Bubbles */}
              <circle cx="60" cy="45" r="14" fill="#fbbf24" stroke="#78350f" strokeWidth="2" />
              <circle cx="60" cy="45" r="9" fill="#be123c" className={isProcessing ? 'animate-pulse' : ''} />
              
              {/* Displayed Jam Jars on Shelf */}
              <g transform="translate(18, 52)">
                <rect x="0" y="0" width="10" height="12" rx="2" fill="#f43f5e" stroke="#881337" strokeWidth="1" />
                <ellipse cx="5" cy="0" rx="4" ry="1.5" fill="#fef08a" />
              </g>
              <g transform="translate(92, 52)">
                <rect x="0" y="0" width="10" height="12" rx="2" fill="#eab308" stroke="#78350f" strokeWidth="1" />
                <ellipse cx="5" cy="0" rx="4" ry="1.5" fill="#fef08a" />
              </g>
            </g>
          )}
        </svg>
      );

    case 'dressingRoom':
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full overflow-visible pointer-events-none drop-shadow-xl">
          {shadow}
          <polygon points="60,35 105,58 60,82 15,58" fill="#831843" stroke="#500724" strokeWidth="2" />
          <polygon points="35,45 60,30 85,45 85,62 35,62" fill="#db2777" stroke="#831843" strokeWidth="2" />
          <rect x="52" y="42" width="16" height="16" rx="8" fill="#f472b6" stroke="#ffffff" strokeWidth="1.5" />
        </svg>
      );

    default:
      return null;
  }
}
