import React, { useState, useEffect, useRef } from 'react';
import { useGameStore } from '../state/gameStore';
import { STATIONS, StationConfig } from '../config/stations';
import { getDistance } from '../utils/math';
import { BALANCE } from '../config/balance';
import { getBackpackCapacity } from '../engine/economy';
import { Lock, Sparkles } from 'lucide-react';
import { PixelArtSprite } from './PixelArtSprite';
import { PixelLog, PixelWater, PixelMilk, PixelPlank, PixelCrate } from './PixelResource';
import { StationBuildingSprite } from './StationBuildingSprite';
import { HUD } from './HUD';
import { useResourceTransferEffects, FlyingItem } from '../hooks/useResourceTransferEffects';
import { StationLabel } from './StationLabel';
import { TipBanner } from './TipBanner';
import { ITEMS } from '../config/items';
import { StationStoragePiles } from './StationStoragePiles';

export function GameCanvas() {
  const {
    player,
    sawmill,
    crateMachine,
    cowPasture,
    jamFactory,
    appleBushes,
    workerEntities,
    money,
    unlockCrateMachine,
    setActiveModal,
    forestExpanded,
    setTreesStandingCount,
    trees,
    deers,
    groundItems,
    stats,
  } = useGameStore();

  const [hoveredStation, setHoveredStation] = useState<string | null>(null);
  const [lastMoney, setLastMoney] = useState(money);

  // Extracted unified resource transfer hook (handles wood, planks, crates, water, milk, meat, apple, honey, jam, honeyJam)
  const { effects, flyingItems, addEffect, addFlyingItems } = useResourceTransferEffects(
    player.backpack,
    player.x,
    player.y
  );

  // Tutorial / Contextual dynamic helper tips
  const [showTip, setShowTip] = useState(true);

  const getContextualTip = () => {
    if (stats.totalWoodHarvested === 0) {
      return '🌲 歡迎加入！請利用 鍵盤 WASD / 方向鍵 控制角色移動到左上角的「林木區」砍伐木頭！';
    }
    if (stats.totalWoodHarvested > 0 && stats.totalPlanksProduced === 0) {
      return '🪚 太棒了！背著木頭移動到左下角「鋸木廠」上，會自動將 2 個木頭加工為 1 個木板！';
    }
    if (stats.totalPlanksProduced > 0 && stats.totalMoneyEarned === 0 && money === 0) {
      return '🏪 很好！帶著木板移動到右側的「販售站」上，將自動售出獲得金錢！';
    }
    if (money >= 120 && stats.totalMoneyEarned < 300) {
      return '👷 恭喜賺到第一桶金！走到上方「招募中心」或點「工坊管理」，雇用你的第一名「自動化伐木工」吧！';
    }
    if (money >= 500 && !useGameStore.getState().crateMachine.unlocked) {
      return '📦 已累積充足資金！前往右下角「裝箱廠」或按 E 鍵，花費 $500 解鎖高價的「木箱生產鏈」！';
    }
    return '🚀 自動化擴建中！不斷升級背包容量與鋸木機速度，並雇用更多專業工人，打造最強木材帝國！';
  };

  const currentTip = getContextualTip();
  const lastTipRef = useRef(currentTip);

  useEffect(() => {
    if (currentTip !== lastTipRef.current) {
      setShowTip(true);
      lastTipRef.current = currentTip;
    }
  }, [currentTip]);

  // Dynamic Joystick States
  const [joystickStart, setJoystickStart] = useState<{ x: number; y: number } | null>(null);
  const [joystickCurrent, setJoystickCurrent] = useState<{ x: number; y: number } | null>(null);

  // Synchronize standing trees count with state
  useEffect(() => {
    const standing = trees.filter(t => t.status === 'normal' || t.status === 'shake').length;
    setTreesStandingCount(standing);
  }, [trees, setTreesStandingCount]);

  // Proximity helper
  const isPlayerNear = (station: StationConfig) => {
    return getDistance(player.x, player.y, station.x, station.y) < 70;
  };

  // Convert click coordinates to viewport relative to #game-board
  const getBoardLocalCoords = (clientX: number, clientY: number) => {
    const board = document.getElementById('game-board');
    if (!board) return { x: 0, y: 0 };
    const rect = board.getBoundingClientRect();
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  const handlePointerDown = (clientX: number, clientY: number, e: React.MouseEvent | React.TouchEvent) => {
    const target = e.target as HTMLElement;
    if (
      target.closest('button') || 
      target.closest('.modal-content') || 
      target.closest('.hud-container') ||
      target.closest('#player-sprite') ||
      target.id.startsWith('station-') ||
      target.closest('[id^="station-"]')
    ) {
      return;
    }

    const localCoords = getBoardLocalCoords(clientX, clientY);
    setJoystickStart(localCoords);
    setJoystickCurrent(localCoords);
  };

  const handlePointerMove = (clientX: number, clientY: number) => {
    if (!joystickStart) return;
    const localCoords = getBoardLocalCoords(clientX, clientY);
    setJoystickCurrent(localCoords);

    const dx = localCoords.x - joystickStart.x;
    const dy = localCoords.y - joystickStart.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    const maxRadius = 45;
    let vx = 0;
    let vy = 0;
    if (distance > 0) {
      const clampDist = Math.min(distance, maxRadius);
      vx = (dx / distance) * (clampDist / maxRadius);
      vy = (dy / distance) * (clampDist / maxRadius);
    }
    
    useGameStore.getState().setPlayerJoystickVector(vx, vy);
  };

  const handlePointerUp = () => {
    setJoystickStart(null);
    setJoystickCurrent(null);
    useGameStore.getState().clearPlayerJoystickVector();
  };

  useEffect(() => {
    if (!joystickStart) return;

    const handleWindowMouseMove = (e: MouseEvent) => {
      handlePointerMove(e.clientX, e.clientY);
    };

    const handleWindowMouseUp = () => {
      handlePointerUp();
    };

    const handleWindowTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    window.addEventListener('mousemove', handleWindowMouseMove);
    window.addEventListener('mouseup', handleWindowMouseUp);
    window.addEventListener('touchmove', handleWindowTouchMove, { passive: false });
    window.addEventListener('touchend', handleWindowMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleWindowMouseMove);
      window.removeEventListener('mouseup', handleWindowMouseUp);
      window.removeEventListener('touchmove', handleWindowTouchMove);
      window.removeEventListener('touchend', handleWindowMouseUp);
    };
  }, [joystickStart]);

  const handleStationClick = (stationId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (stationId === 'upgrades') {
      setActiveModal('upgrades');
    } else if (stationId === 'recruitment') {
      setActiveModal('recruitment');
    } else if (stationId === 'dressingRoom') {
      setActiveModal('outfit');
    } else if (stationId === 'crateMachine' && !crateMachine.unlocked) {
      if (money >= BALANCE.crateUnlockCost) {
        unlockCrateMachine();
      }
    } else if (stationId === 'jamFactory' && !useGameStore.getState().jamFactory.unlocked) {
      if (money >= 800) {
        useGameStore.getState().unlockJamFactory();
      }
    }
  };

  const capacity = getBackpackCapacity(player.backpackLevel);
  const totalCarried = player.backpack.wood + player.backpack.planks + player.backpack.crates + player.backpack.water + player.backpack.milk + player.backpack.meat + (player.backpack.apple || 0) + (player.backpack.honey || 0) + (player.backpack.jam || 0) + (player.backpack.honeyJam || 0);

  // Track money changes for popups and flying coins
  useEffect(() => {
    if (money > lastMoney) {
      const diff = money - lastMoney;
      addEffect({
        id: `money-${Math.random()}`,
        text: `+$${diff} 🪙`,
        x: STATIONS.sellStation.x + (Math.random() * 40 - 20),
        y: STATIONS.sellStation.y - 20,
        colorClass: 'text-[#7bd88f] font-black drop-shadow-[0_2px_5px_rgba(0,0,0,0.8)] text-2xl animate-float-text',
      });

      const coinCount = Math.min(8, Math.ceil(diff / 10));
      const coins: FlyingItem[] = [];
      for (let i = 0; i < coinCount; i++) {
        coins.push({
          id: `coin-${Math.random()}`,
          type: 'coin',
          x: STATIONS.sellStation.x + (Math.random() * 20 - 10),
          y: STATIONS.sellStation.y + (Math.random() * 20 - 10),
          targetX: player.x,
          targetY: player.y,
          progress: 0,
        });
      }
      addFlyingItems(coins);
    }
    setLastMoney(money);
  }, [money, lastMoney, player.x, player.y, addEffect, addFlyingItems]);

  // Dynamic Viewport size measurement for responsive desktop / mobile portrait mode
  const [boardSize, setBoardSize] = useState({ width: 800, height: 600 });

  useEffect(() => {
    const handleResize = () => {
      const board = document.getElementById('game-board');
      if (board) {
        const rect = board.getBoundingClientRect();
        setBoardSize({ width: rect.width || 800, height: rect.height || 600 });
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const VIEWPORT_WIDTH = boardSize.width;
  const VIEWPORT_HEIGHT = boardSize.height;

  const camX = VIEWPORT_WIDTH / 2 - player.x;
  const camY = VIEWPORT_HEIGHT / 2 - player.y;

  return (
    <div className="w-full h-full flex justify-center items-center overflow-hidden">
      <div 
        className="w-full h-full bg-[#0a120b] border-[4px] sm:border-[6px] border-[#293d30] shadow-[0_20px_50px_rgba(0,0,0,0.8)] overflow-hidden select-none cursor-pointer relative"
        style={{ imageRendering: 'pixelated' }}
        id="game-board"
        onMouseDown={(e) => handlePointerDown(e.clientX, e.clientY, e)}
        onTouchStart={(e) => {
          if (e.touches.length > 0) {
            handlePointerDown(e.touches[0].clientX, e.touches[0].clientY, e);
          }
        }}
      >
        {/* VIEWPORT CAMERA WORLD WRAPPER - 1x Ultra Smooth Rendering */}
        <div 
          id="game-world"
          className="absolute inset-0 pointer-events-none"
          style={{
            width: '1500px',
            height: '1100px',
            transform: `translate(${camX}px, ${camY}px)`,
          }}
        >
          {/* Organic Ground & Gridless Terrain Style with 200px Abyss Waterfall Border Frame */}
          <div className="absolute -inset-[200px] bg-[#0c160e]">
            {/* Subtle grass particles background style */}
            <div className="absolute inset-0 opacity-15" style={{
              backgroundImage: 'radial-gradient(#142218 15%, transparent 15%), radial-gradient(#142218 15%, transparent 15%)',
              backgroundPosition: '0 0, 8px 8px',
              backgroundSize: '16px 16px'
            }} />

            <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg" viewBox="-200 -200 1900 1500">
              <defs>
                <linearGradient id="river-grad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#2563eb" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.9" />
                </linearGradient>
                <linearGradient id="waterfall-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.9" />
                  <stop offset="80%" stopColor="#60a5fa" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="1" />
                </linearGradient>
                <linearGradient id="abyss-gradient" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#050a06" />
                  <stop offset="100%" stopColor="#0d1810" />
                </linearGradient>
              </defs>

              {/* Main Playable Island Ground (1500x1100) */}
              <rect x="0" y="0" width="1500" height="1100" fill="#1e2f23" rx="24" ry="24" />

              {/* 200px Outer Abyss & Mountain Precipice Borders */}
              <path d="M -200,-200 L 1700,-200 L 1700,1300 L -200,1300 Z M 0,0 L 0,1100 L 1500,1100 L 1500,0 Z" fill="url(#abyss-gradient)" />
              {/* Cliff Edge Shadows & Highlights */}
              <rect x="0" y="0" width="1500" height="1100" fill="none" stroke="#060c07" strokeWidth="20" rx="24" opacity="0.8" />
              <rect x="0" y="0" width="1500" height="1100" fill="none" stroke="#344e3b" strokeWidth="4" rx="24" opacity="0.6" />

              {/* Dramatic Abyss Waterfalls Spilling off Map Border */}
              <path 
                d="M 130,480 C 80,660 -20,780 40,950 C 70,1020 40,1150 -180,1250" 
                fill="none" 
                stroke="url(#waterfall-grad)" 
                strokeWidth="46" 
                strokeLinecap="round" 
              />
              <path 
                d="M -180,1250 L -200,1300" 
                fill="none" 
                stroke="#ffffff" 
                strokeWidth="50" 
                strokeDasharray="8 12" 
                opacity="0.9" 
                className="animate-[dash_1s_linear_infinite]"
              />

              {/* Water Mist & Spray Particles at Abyss Waterfall Foot */}
              <circle cx="-160" cy="1230" r="30" fill="#ffffff" opacity="0.35" className="animate-pulse" />
              <circle cx="-140" cy="1250" r="22" fill="#93c5fd" opacity="0.4" className="animate-pulse" />

              {/* Dynamic Winding Natural Rivers inside island */}
              <path 
                d="M -50,150 C 100,180 180,300 130,480 C 80,660 -20,780 40,950 C 70,1020 40,1150 -50,1180" 
                fill="none" 
                stroke="url(#river-grad)" 
                strokeWidth="38" 
                strokeLinecap="round" 
              />
              <path 
                d="M -50,150 C 100,180 180,300 130,480 C 80,660 -20,780 40,950 C 70,1020 40,1150 -50,1180" 
                fill="none" 
                stroke="#60a5fa" 
                strokeWidth="42" 
                strokeLinecap="round" 
                strokeDasharray="12 18" 
                opacity="0.35"
              />

              {/* Irregular organic clearings under key production stations */}
              {/* Forest Base Area */}
              <path d="M 40,100 C 140,70 260,110 240,240 C 210,320 90,310 50,250 C 20,180 40,100 40,100 Z" fill="#14261b" opacity="0.75" />
              {/* Water Well Patch */}
              <path d="M 270,200 C 350,170 430,210 440,290 C 400,340 300,340 270,280 C 250,230 270,200 270,200 Z" fill="#1b2e23" opacity="0.65" />
              {/* Cow Pasture Patch */}
              <path d="M 830,150 C 950,120 1080,160 1060,290 C 960,340 840,320 820,250 C 800,180 830,150 830,150 Z" fill="#2d281a" opacity="0.6" />
              {/* Sawmill Yard */}
              <path d="M 380,780 C 500,740 620,770 600,920 C 490,960 390,920 370,850 C 350,800 380,780 380,780 Z" fill="#45311e" opacity="0.6" />
              {/* Crate Factory Yard */}
              <path d="M 820,780 C 960,750 1080,790 1050,930 C 920,970 820,930 800,850 C 790,800 820,780 820,780 Z" fill="#2c2d30" opacity="0.65" />
              {/* Sell Market Courtyard */}
              <path d="M 1200,500 C 1350,460 1480,510 1450,680 C 1320,720 1210,670 1200,590 C 1180,540 1200,500 1200,500 Z" fill="#3a2b1f" opacity="0.65" />
              {/* Recruitment Guild Clearing */}
              <path d="M 630,420 C 760,390 870,430 840,560 C 710,600 630,550 630,480 Z" fill="#2d221c" opacity="0.6" />

              {/* Natural Organic Bezier Trails Connecting All Facilities Smoothly */}
              {[
                "M 150,200 C 230,190 280,220 350,250", // Forest -> Water Well
                "M 350,250 C 480,310 610,400 750,480", // Water Well -> Recruitment
                "M 750,480 C 830,390 880,300 950,220", // Recruitment -> Cow Pasture
                "M 150,200 C 200,420 360,650 500,850", // Forest -> Sawmill
                "M 500,850 C 650,890 800,890 950,850", // Sawmill -> Crate Machine
                "M 950,850 C 1120,830 1260,740 1350,600",// Crate Machine -> Sell Station
                "M 750,480 C 950,500 1180,530 1350,600", // Recruitment -> Sell Station
                "M 950,220 C 1120,200 1230,180 1300,200"  // Cow Pasture -> Upgrades Workshop
              ].map((d, index) => (
                <g key={index}>
                  {/* Outer dirt path shadow */}
                  <path d={d} fill="none" stroke="#16120e" strokeWidth="26" strokeLinecap="round" opacity="0.35" />
                  {/* Natural dirt trail */}
                  <path d={d} fill="none" stroke="#664d35" strokeWidth="16" strokeLinecap="round" />
                  {/* Inner worn cobblestone path core */}
                  <path d={d} fill="none" stroke="#8c6c4f" strokeWidth="8" strokeLinecap="round" strokeDasharray="18 12" opacity="0.75" />
                  {/* Flowing particle animation lights on resource trails */}
                  <path d={d} fill="none" stroke="#fef08a" strokeWidth="3" strokeLinecap="round" strokeDasharray="10 30" opacity="0.8" className="animate-[dash_6s_linear_infinite]" />
                </g>
              ))}

              {/* Mossy wild boulders & stumps scattered dynamically on the landscape */}
              {[
                { x: 500, y: 150, r: 16 }, { x: 1200, y: 120, r: 20 },
                { x: 150, y: 980, r: 18 }, { x: 750, y: 1000, r: 22 },
                { x: 1400, y: 950, r: 16 }
              ].map((rock, i) => (
                <g key={i} transform={`translate(${rock.x}, ${rock.y})`}>
                  <ellipse cx="0" cy="0" rx={rock.r} ry={rock.r * 0.6} fill="#4b5563" stroke="#374151" strokeWidth="1" />
                  <ellipse cx="-3" cy="-3" rx={rock.r * 0.6} ry={rock.r * 0.3} fill="#6b7280" />
                  <path d={`M ${-rock.r * 0.6},2 Q 0,-3 ${rock.r * 0.6},3`} fill="none" stroke="#16a34a" strokeWidth="2" opacity="0.5" />
                </g>
              ))}

              {/* Simple Grass Tufts */}
              {[
                { x: 260, y: 480 }, { x: 620, y: 180 }, { x: 1100, y: 550 },
                { x: 1250, y: 900 }, { x: 180, y: 720 }, { x: 680, y: 780 }
              ].map((g, i) => (
                <path 
                  key={i} 
                  d={`M ${g.x},${g.y} Q ${g.x-3},${g.y-6} ${g.x-6},${g.y-8} M ${g.x},${g.y} Q ${g.x},${g.y-8} ${g.x+1},${g.y-11} M ${g.x},${g.y} Q ${g.x+3},${g.y-6} ${g.x+5},${g.y-8}`} 
                  fill="none" 
                  stroke="#15803d" 
                  strokeWidth="1.5" 
                  opacity="0.8"
                />
              ))}
            </svg>
          </div>

          {/* --- STATIONS & BUILDINGS --- */}
          {Object.values(STATIONS).map((station) => {
            const near = isPlayerNear(station);
            const isCrate = station.id === 'crateMachine';
            const isLockedCrate = isCrate && !crateMachine.unlocked;

            let activeLabel = station.actionLabel;
            if (station.id === 'sawmill') {
              const distInput = getDistance(player.x, player.y, 440, 850);
              const distOutput = getDistance(player.x, player.y, 560, 850);
              if (distInput < 55) {
                activeLabel = '🪵 放下木材';
              } else if (distOutput < 55) {
                activeLabel = '🧱 拿取木板';
              }
            } else if (station.id === 'crateMachine' && crateMachine.unlocked) {
              const distInput = getDistance(player.x, player.y, 890, 850);
              const distOutput = getDistance(player.x, player.y, 1010, 850);
              if (distInput < 55) {
                activeLabel = '🧱 放下木板';
              } else if (distOutput < 55) {
                activeLabel = '📦 拿取木箱';
              }
            } else if (station.id === 'jamFactory' && jamFactory.unlocked) {
              const distInput = getDistance(player.x, player.y, 100, 550);
              const distOutput = getDistance(player.x, player.y, 200, 550);
              if (distInput < 55) {
                activeLabel = '🍎/🍯 投入果實與蜂蜜';
              } else if (distOutput < 55) {
                activeLabel = '🫙/🏺 拿取釀造果醬';
              }
            }

            return (
              <div
                key={station.id}
                id={`station-${station.id}`}
                onClick={(e) => handleStationClick(station.id, e)}
                onMouseEnter={() => setHoveredStation(station.id)}
                onMouseLeave={() => setHoveredStation(null)}
                className={`absolute flex flex-col items-center justify-center rounded-3xl cursor-pointer transition-all duration-300 border-0 bg-transparent pointer-events-auto
                  ${isLockedCrate ? 'bg-black/80 border-4 border-dashed border-red-950/50' : ''}
                `}
                style={{
                  left: `${station.x - station.width / 2}px`,
                  top: `${station.y - station.height / 2}px`,
                  width: `${station.width}px`,
                  height: `${station.height}px`,
                  zIndex: Math.floor(station.y / 10),
                }}
              >
                {/* Visual Proximity Interaction Popups */}
                {(near || hoveredStation === station.id) && (
                  <StationLabel
                    station={station}
                    activeLabel={activeLabel}
                    isLocked={isLockedCrate}
                    lockCost={500}
                  />
                )}

                {/* Locked representation */}
                {isLockedCrate ? (
                  <div className="flex flex-col items-center justify-center p-2 text-center text-zinc-400">
                    <div className="p-3 bg-zinc-950/90 rounded-full border border-red-800 mb-2">
                      <Lock className="w-6 h-6 text-red-500 animate-pulse" />
                    </div>
                    <span className="text-lg font-black font-sans text-zinc-300">裝箱廠 (Locked)</span>
                    <span className="text-xl text-amber-400 font-mono mt-1.5 font-black">$500 解鎖</span>
                  </div>
                ) : (
                  <>
                    {/* --- 3D ISOMETRIC BUILDING VISUAL SPRITE --- */}
                    <div className="relative w-full h-full flex flex-col items-center justify-between p-1">
                      {/* Station Header Label */}
                      <div className="text-xs sm:text-sm font-black text-amber-100 bg-black/75 px-2.5 py-0.5 rounded-full border border-white/10 shadow-md whitespace-nowrap z-20">
                        {station.name.split(' ')[0]} {station.id === 'sawmill' ? `Lv.${sawmill.level}` : station.id === 'crateMachine' ? `Lv.${crateMachine.level}` : station.id === 'cowPasture' ? `Lv.${cowPasture.level}` : ''}
                      </div>

                      {/* Isometric Vector Building Asset */}
                      <div className="relative w-20 h-20 flex items-center justify-center">
                        <StationBuildingSprite
                          stationId={station.id}
                          level={station.id === 'sawmill' ? sawmill.level : station.id === 'crateMachine' ? crateMachine.level : station.id === 'cowPasture' ? cowPasture.level : 1}
                          isProcessing={station.id === 'sawmill' ? sawmill.isProcessing : station.id === 'crateMachine' ? crateMachine.isProcessing : false}
                          unlocked={station.id === 'crateMachine' ? crateMachine.unlocked : true}
                        />
                      </div>

                      {/* --- RESOURCE INPUT/OUTPUT PILES OVERLAY (UNIFIED STATION STORAGE PILES) --- */}
                      {station.id === 'cowPasture' && (
                        <StationStoragePiles
                          inputs={[{ type: 'water', count: cowPasture.waterInput }]}
                          outputs={[{ type: 'milk', count: cowPasture.milkOutput }]}
                          progress={cowPasture.progress}
                          progressBarColor="bg-amber-300"
                        />
                      )}

                      {station.id === 'sawmill' && (
                        <StationStoragePiles
                          inputs={[{ type: 'wood', count: sawmill.woodInput }]}
                          outputs={[{ type: 'plank', count: sawmill.plankOutput }]}
                          progress={sawmill.progress}
                          progressBarColor="bg-amber-500"
                        />
                      )}

                      {station.id === 'crateMachine' && (
                        <StationStoragePiles
                          inputs={[{ type: 'plank', count: crateMachine.plankInput }]}
                          outputs={[{ type: 'crate', count: crateMachine.crateOutput }]}
                          progress={crateMachine.progress}
                          progressBarColor="bg-orange-500"
                        />
                      )}

                      {station.id === 'jamFactory' && (
                        <StationStoragePiles
                          inputs={[
                            { type: 'apple', count: jamFactory.appleInput },
                            { type: 'honey', count: jamFactory.honeyInput },
                          ]}
                          outputs={[
                            { type: 'jam', count: jamFactory.jamOutput },
                            { type: 'honeyJam', count: jamFactory.honeyJamOutput },
                          ]}
                          progress={jamFactory.progress}
                          progressBarColor="bg-rose-500"
                        />
                      )}

                      {station.id === 'sellStation' && (
                        <div className="w-full bg-black/75 py-0.5 px-1 rounded-lg text-[10px] font-mono text-green-400 font-black border border-green-900/30 text-center leading-tight whitespace-nowrap z-20">
                          <div className="flex gap-x-1.5 justify-center flex-wrap">
                            {Object.values(ITEMS)
                              .filter((item) => item.sellPrice > 0)
                              .map((item) => (
                                <span key={item.id} className={item.textColorClass}>
                                  {item.emoji}${item.sellPrice}
                                </span>
                              ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })}

          {/* --- TREES LAYER (Can chop any of the procedurally generated wild trees!) --- */}
          {trees.map((tree) => {
            return (
              <div
                key={tree.id}
                className="absolute transition-transform duration-300 ease-out origin-bottom"
                style={{
                  left: `${tree.x - 14}px`,
                  top: `${tree.y - 28}px`,
                  transform: `scale(${tree.scale})`,
                  zIndex: Math.floor(tree.y / 10),
                }}
              >
                <svg 
                  width="28" 
                  height="38" 
                  viewBox="0 0 28 38" 
                  className={`overflow-visible ${
                    tree.status === 'shake' ? 'animate-[tree-shake_0.25s_infinite]' : ''
                  } ${
                    tree.status === 'falling' ? 'animate-tree-fall-dynamic' : ''
                  }`}
                  style={{
                    '--fall-angle': tree.fallAngle !== undefined ? `${tree.fallAngle + 90}deg` : '90deg',
                  } as React.CSSProperties}
                >
                  {tree.status === 'stump' ? (
                    <g>
                      {/* Shadow */}
                      <rect x="7" y="32" width="14" height="3" fill="rgba(0,0,0,0.25)" />
                      {/* Stump Wood body */}
                      <rect x="10" y="26" width="8" height="7" fill="#78350f" stroke="#1c0d02" strokeWidth="1" />
                      {/* Inner cut rings */}
                      <rect x="11" y="26" width="6" height="2" fill="#fed7aa" />
                      <rect x="13" y="27" width="2" height="1" fill="#d97706" />
                    </g>
                  ) : tree.id % 2 === 0 ? (
                    /* --- EXQUISITE 2D PIXEL BANANA TREE --- */
                    <g>
                      {/* Ground Shadow */}
                      <rect x="4" y="32" width="20" height="4" fill="rgba(0,0,0,0.3)" />
                      {/* Segmented Curved Palm Trunk */}
                      <rect x="12" y="25" width="5" height="8" fill="#78350f" stroke="#451a03" strokeWidth="0.8" />
                      <rect x="10" y="18" width="5" height="8" fill="#854d0e" stroke="#451a03" strokeWidth="0.8" />
                      <rect x="8" y="11" width="5" height="8" fill="#a16207" stroke="#451a03" strokeWidth="0.8" />
                      
                      {/* Lush banana tropical segmented leaves */}
                      {/* Left Leaf */}
                      <path d="M 10,13 L 1,9 L 2,15 L 10,15 Z" fill="#15803d" stroke="#166534" strokeWidth="0.8" />
                      <rect x="3" y="11" width="5" height="1.5" fill="#22c55e" />
                      {/* Right Leaf */}
                      <path d="M 12,13 L 26,10 L 23,16 L 12,15 Z" fill="#15803d" stroke="#166534" strokeWidth="0.8" />
                      <rect x="16" y="12" width="6" height="1.5" fill="#22c55e" />
                      {/* Top Leaf */}
                      <path d="M 10,13 L 10,3 L 14,3 L 12,13 Z" fill="#166534" />
                      <rect x="11" y="5" width="1.5" height="6" fill="#4ade80" />
                      {/* Back leaf */}
                      <path d="M 9,12 L 4,5 L 8,4 Z" fill="#14532d" />

                      {/* Golden Hanging Bunches of Bananas! 🍌 */}
                      <g transform="translate(7, 13)">
                        {/* Banana 1 */}
                        <path d="M0,0 C-1.5,1 -2.5,3.5 0,5 C-0.8,3.5 -0.8,1 0,0" fill="#fbbf24" stroke="#d97706" strokeWidth="0.5" />
                        {/* Banana 2 */}
                        <path d="M1.5,0.8 C0,1.8 -0.8,4.3 1.5,5.8 C0.8,4.3 0.8,1.8 1.5,0.8" fill="#fbbf24" stroke="#d97706" strokeWidth="0.5" />
                        {/* Banana 3 */}
                        <path d="M3,0 C2.2,1.5 1.5,3.5 3.8,4.5 C3,3.5 3,1.5 3,0" fill="#fbbf24" stroke="#d97706" strokeWidth="0.5" />
                        {/* Crown cap */}
                        <rect x="1" y="-1.5" width="2" height="1" fill="#451a03" />
                      </g>
                    </g>
                  ) : (
                    /* --- EXQUISITE 2D PIXEL PINE TREE --- */
                    <g>
                      {/* Ground Shadow */}
                      <rect x="4" y="32" width="20" height="4" fill="rgba(0,0,0,0.3)" />
                      {/* Wood Trunk */}
                      <rect x="12" y="24" width="4" height="10" fill="#5c2e0b" stroke="#311603" strokeWidth="0.8" />
                      <rect x="11" y="26" width="1.5" height="8" fill="#311603" />
                      
                      {/* Layered High-Contrast Pine Leaves (Crisp and Blocky) */}
                      {/* Bottom Layer */}
                      <path d="M 2,24 L 26,24 L 14,14 Z" fill="#065f46" stroke="#022c22" strokeWidth="1" />
                      <rect x="5" y="22" width="18" height="1.5" fill="#047857" />
                      
                      {/* Mid Layer */}
                      <path d="M 4,16 L 24,16 L 14,7 Z" fill="#047857" stroke="#022c22" strokeWidth="1" />
                      <rect x="7" y="14" width="14" height="1.5" fill="#10b981" />
                      
                      {/* Top Layer */}
                      <path d="M 6,9 L 22,9 L 14,0 Z" fill="#10b981" stroke="#047857" strokeWidth="1" />
                      <rect x="9" y="7" width="10" height="1.5" fill="#34d399" />
                      
                      {/* Highlight Peak */}
                      <rect x="13" y="1" width="2" height="2" fill="#a7f3d0" />
                    </g>
                  )}
                </svg>
              </div>
            );
          })}

          {/* --- APPLE BUSHES LAYER --- */}
          {(appleBushes || []).map((bush) => (
            <div
              key={bush.id}
              className="absolute"
              style={{
                left: `${bush.x - 20}px`,
                top: `${bush.y - 20}px`,
                width: '40px',
                height: '40px',
                zIndex: Math.floor(bush.y / 10),
              }}
            >
              <div className="relative w-10 h-10 flex items-center justify-center select-none pointer-events-none" style={{ imageRendering: 'pixelated' }}>
                <svg width="36" height="36" viewBox="0 0 36 36" className="overflow-visible">
                  {/* Bush Shadow */}
                  <rect x="4" y="28" width="28" height="4" fill="rgba(0,0,0,0.3)" />
                  {/* Bush Trunk */}
                  <rect x="16" y="22" width="4" height="8" fill="#5c2e0b" stroke="#311603" strokeWidth="0.8" />
                  {/* Leaves Foliage */}
                  <circle cx="18" cy="16" r="14" fill="#15803d" stroke="#14532d" strokeWidth="1.2" />
                  <circle cx="14" cy="12" r="8" fill="#22c55e" />
                  <circle cx="22" cy="12" r="6" fill="#4ade80" opacity="0.6" />
                  
                  {/* Red Apples on Bush */}
                  {bush.hasFruit && (
                    <g>
                      <circle cx="12" cy="16" r="3" fill="#dc2626" stroke="#991b1b" strokeWidth="0.5" />
                      <circle cx="11" cy="15" r="0.8" fill="#ffffff" />
                      <circle cx="24" cy="18" r="3.5" fill="#dc2626" stroke="#991b1b" strokeWidth="0.5" />
                      <circle cx="23" cy="17" r="0.8" fill="#ffffff" />
                      <circle cx="18" cy="22" r="2.8" fill="#dc2626" stroke="#991b1b" strokeWidth="0.5" />
                    </g>
                  )}
                </svg>
              </div>
            </div>
          ))}

          {/* --- GROUND ITEMS LAYER --- */}
          {(groundItems || []).map((item) => {
            let itemEmoji = '🪵';
            let color = 'bg-[#e0b878]/90 border-[#8c6c4f]';
            if (item.type === 'meat') { itemEmoji = '🥩'; color = 'bg-rose-500/95 border-rose-700'; }
            if (item.type === 'plank') { itemEmoji = '🧱'; color = 'bg-[#e0b878]/90 border-[#8c6c4f]'; }
            if (item.type === 'crate') { itemEmoji = '📦'; color = 'bg-amber-600/90 border-amber-800'; }
            if (item.type === 'water') { itemEmoji = '💧'; color = 'bg-sky-500/90 border-sky-700'; }
            if (item.type === 'milk') { itemEmoji = '🥛'; color = 'bg-zinc-100/90 border-zinc-300 text-zinc-900'; }
            if (item.type === 'apple') { itemEmoji = '🍎'; color = 'bg-red-500/90 border-red-700'; }
            if (item.type === 'honey') { itemEmoji = '🍯'; color = 'bg-amber-500/90 border-amber-700'; }
            if (item.type === 'jam') { itemEmoji = '🫙'; color = 'bg-rose-600/90 border-rose-800'; }
            if (item.type === 'honeyJam') { itemEmoji = '🏺'; color = 'bg-yellow-400/90 border-yellow-600'; }

            // Triangle stacking formation for items (max 50 per pile) - BUILT FROM BOTTOM UP
            const maxRender = Math.min(50, item.amount);
            const items: { x: number; y: number; zIndex: number }[] = [];
            
            // Generate triangle/pyramid positions - bottom up
            const itemSpacing = 8;
            const rowSpacing = 6;
            const baseY = 0; // bottom row Y position
            const maxRows = 10;
            
            // Calculate how many rows and items per row
            let remainingItems = maxRender;
            const rowsData: { itemsInRow: number; rowIndex: number }[] = [];
            
            for (let row = maxRows - 1; row >= 0 && remainingItems > 0; row--) {
              const maxItemsInRow = row + 1;
              const itemsInRow = Math.min(maxItemsInRow, remainingItems);
              rowsData.push({ itemsInRow, rowIndex: row });
              remainingItems -= itemsInRow;
            }
            
            // Now assign positions - first items go to bottom rows
            let itemIndex = 0;
            for (const rowData of rowsData) {
              const row = rowData.rowIndex;
              const itemsInRow = rowData.itemsInRow;
              const rowWidth = (itemsInRow - 1) * itemSpacing;
              const rowStartX = -rowWidth / 2;
              const y = baseY - (maxRows - 1 - row) * rowSpacing;
              
              for (let col = 0; col < itemsInRow; col++) {
                items.push({
                  x: rowStartX + col * itemSpacing,
                  y: y,
                  zIndex: Math.floor(item.y / 10) - 1 + row,
                });
                itemIndex++;
              }
            }

            return (
              <div
                key={item.id}
                className="absolute pointer-events-none select-none"
                style={{
                  left: `${item.x}px`,
                  top: `${item.y}px`,
                  width: '40px',
                  height: '40px',
                  zIndex: Math.floor(item.y / 10) - 1,
                }}
              >
                {/* Triangle stacked items */}
                {items.map((pos, i) => (
                  <div
                    key={`${item.id}-${i}`}
                    className="absolute transition-transform duration-300 ease-out animate-stack-appear"
                    style={{
                      left: `${pos.x}px`,
                      top: `${pos.y}px`,
                      zIndex: pos.zIndex,
                      transform: 'translate(-50%, -50%)',
                      animationDelay: `${i * 20}ms`,
                    }}
                  >
                    <div 
                      className="relative text-2xl select-none filter drop-shadow-[0_4px_6px_rgba(0,0,0,0.5)]"
                    >
                      {itemEmoji}
                    </div>
                    {i === items.length - 1 && (
                      <div className={`mt-0.5 px-1 py-0.2 text-[8px] rounded font-black border ${color} text-zinc-100 shadow-md whitespace-nowrap scale-90`}>
                        x{item.amount}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            );
          })}

          {/* --- DEERS LAYER (Deer hunting + roam - 2D Pixel Art Animation) --- */}
          {deers.map((deer) => {
            if (deer.status === 'dead') return null;
            return (
              <div
                key={deer.id}
                className="absolute"
                style={{
                  left: `${deer.x - 24}px`,
                  top: `${deer.y - 24}px`,
                  width: '48px',
                  height: '48px',
                  zIndex: Math.floor(deer.y / 10) + 1,
                  transform: `scaleX(${deer.facing === 'left' ? -1 : 1})`,
                }}
              >
                <div className={`relative w-12 h-12 flex items-center justify-center select-none pointer-events-none ${deer.status === 'shake' ? 'animate-[tree-shake_0.25s_infinite]' : ''}`}>
                  {/* Pixel Footprint Shadow */}
                  <div className="absolute bottom-1 w-8 h-2 bg-black/40 blur-[0.5px]" />
                  {/* Retro 16-Bit 2D Pixel Art Deer */}
                  <svg width="40" height="40" viewBox="0 0 40 40" className="overflow-visible" style={{ imageRendering: 'pixelated' }}>
                    {/* Outer Black Pixel Contour/Outline */}
                    {/* Antlers (Branching Pixels) */}
                    <rect x="12" y="2" width="2" height="8" fill="#1c0d02" />
                    <rect x="8" y="4" width="6" height="2" fill="#1c0d02" />
                    <rect x="10" y="2" width="2" height="2" fill="#1c0d02" />
                    
                    <rect x="18" y="2" width="2" height="8" fill="#1c0d02" />
                    <rect x="18" y="4" width="6" height="2" fill="#1c0d02" />
                    <rect x="20" y="2" width="2" height="2" fill="#1c0d02" />

                    {/* Antler Light Grain */}
                    <rect x="13" y="3" width="1" height="6" fill="#fde047" />
                    <rect x="9" y="5" width="4" height="1" fill="#fde047" />
                    <rect x="19" y="3" width="1" height="6" fill="#fde047" />
                    <rect x="19" y="5" width="4" height="1" fill="#fde047" />

                    {/* Head */}
                    <rect x="6" y="8" width="14" height="8" fill="#1c0d02" />
                    <rect x="7" y="9" width="12" height="6" fill="#b45309" />
                    {/* Snout */}
                    <rect x="4" y="11" width="5" height="5" fill="#1c0d02" />
                    <rect x="4.5" y="12" width="4" height="3.5" fill="#fef3c7" />
                    <rect x="4" y="11.5" width="2" height="2" fill="#1c0d02" />
                    {/* Eye */}
                    <rect x="10" y="10" width="2" height="2" fill="#1c0d02" />
                    <rect x="10" y="10" width="1" height="1" fill="#ffffff" />
                    {/* Ear */}
                    <rect x="17" y="7" width="4" height="3" fill="#78350f" />

                    {/* Neck */}
                    <rect x="12" y="14" width="8" height="6" fill="#78350f" />

                    {/* Body Torso */}
                    <rect x="14" y="16" width="18" height="10" fill="#1c0d02" />
                    <rect x="15" y="17" width="16" height="8" fill="#b45309" />
                    {/* Back Ridge Highlight */}
                    <rect x="16" y="17" width="14" height="2" fill="#d97706" />
                    {/* White Spots */}
                    <rect x="22" y="19" width="2" height="2" fill="#ffffff" />
                    <rect x="26" y="20" width="2" height="2" fill="#ffffff" />
                    <rect x="20" y="22" width="2" height="2" fill="#ffffff" />
                    {/* Fluffy Tail */}
                    <rect x="31" y="18" width="4" height="4" fill="#ffffff" stroke="#1c0d02" strokeWidth="0.8" />

                    {/* Animated 2D Legs */}
                    <g style={{ animation: 'limb-swing-left 0.4s ease-in-out infinite', transformOrigin: '17px 25px' }}>
                      <rect x="16" y="25" width="3" height="10" fill="#78350f" />
                      <rect x="16" y="33" width="3" height="2" fill="#1c0d02" />
                    </g>
                    <g style={{ animation: 'limb-swing-right 0.4s ease-in-out infinite', transformOrigin: '21px 25px' }}>
                      <rect x="20" y="25" width="3" height="10" fill="#451a03" />
                      <rect x="20" y="33" width="3" height="2" fill="#1c0d02" />
                    </g>
                    <g style={{ animation: 'limb-swing-right 0.4s ease-in-out infinite', transformOrigin: '27px 25px' }}>
                      <rect x="26" y="25" width="3" height="10" fill="#78350f" />
                      <rect x="26" y="33" width="3" height="2" fill="#1c0d02" />
                    </g>
                    <g style={{ animation: 'limb-swing-left 0.4s ease-in-out infinite', transformOrigin: '30px 25px' }}>
                      <rect x="29" y="25" width="3" height="10" fill="#451a03" />
                      <rect x="29" y="33" width="3" height="2" fill="#1c0d02" />
                    </g>
                  </svg>
                </div>
              </div>
            );
          })}

          {/* --- WORKER ENTITIES --- */}
          {workerEntities.map((worker) => {
            return (
              <div
                key={worker.id}
                className="absolute transition-all duration-200 ease-linear"
                style={{
                  left: `${worker.x - 24}px`,
                  top: `${worker.y - 24}px`,
                  width: '48px',
                  height: '48px',
                  zIndex: Math.floor(worker.y / 10) + 10,
                }}
              >
                {worker.carryAmount > 0 && (
                  <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 bg-black/80 px-1.5 py-0.5 rounded border border-purple-800 text-[9px] font-mono text-zinc-100 flex items-center gap-0.5 shadow-md z-30 animate-bounce">
                    <span>{worker.carryType === 'wood' ? '🪵' : worker.carryType === 'plank' ? '🧱' : worker.carryType === 'crate' ? '📦' : worker.carryType === 'meat' ? '🥩' : worker.carryType === 'water' ? '💧' : worker.carryType === 'milk' ? '🥛' : ''}</span>
                    <span className="font-bold text-amber-300">{worker.carryAmount}</span>
                  </div>
                )}
                <PixelArtSprite
                  type={worker.type}
                  facing={worker.facing}
                  isMoving={worker.isMoving}
                  isInteracting={worker.state === 'working'}
                  carryType={worker.carryType === 'none' ? 'none' : worker.carryType}
                  carryAmount={worker.carryAmount}
                  size={48}
                />
              </div>
            );
          })}

          {/* --- PLAYER CHARACTER --- */}
          <div
            id="player-sprite"
            className="absolute cursor-pointer"
            style={{
              left: `${player.x - 24}px`,
              top: `${player.y - 24}px`,
              width: '48px',
              height: '48px',
              zIndex: Math.floor(player.y / 10) + 12,
            }}
            onClick={(e) => {
              e.stopPropagation();
              setActiveModal('upgrades');
            }}
          >
            <PixelArtSprite
              type="player"
              facing={player.facing}
              isMoving={player.isMoving}
              isInteracting={player.isInteracting}
              actionType={player.actionType || 'none'}
              outfit={player.outfit}
              backpack={player.backpack}
              carryAmount={totalCarried}
              size={48}
              toolsLevel={player.toolsLevel || 1}
            />
            {player.isInteracting && (
              <div className="absolute -top-1.5 -right-1.5 animate-ping pointer-events-none">
                <Sparkles className="w-5 h-5 text-emerald-300" />
              </div>
            )}
          </div>

          {/* --- DYNAMIC FLYING ITEMS (Parabolic Arc & 3D Resource Icons) --- */}
          {flyingItems.map((item) => {
            const p = item.progress;
            const curX = item.x + (item.targetX - item.x) * p;
            // Parabolic arc curve height equation (max peak height = 45px)
            const arcHeight = Math.sin(p * Math.PI) * 45;
            const curY = item.y + (item.targetY - item.y) * p - arcHeight;
            const scale = 0.85 + Math.sin(p * Math.PI) * 0.45;

            return (
              <div
                key={item.id}
                className="absolute pointer-events-none select-none z-45 animate-fly-fast"
                style={{
                  left: `${curX}px`,
                  top: `${curY}px`,
                  transform: `translate(-50%, -50%) scale(${scale})`,
                  filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.6))',
                }}
              >
                {item.type === 'wood' && <PixelLog />}
                {item.type === 'plank' && <PixelPlank />}
                {item.type === 'crate' && <PixelCrate />}
                {item.type === 'water' && <PixelWater />}
                {item.type === 'milk' && <PixelMilk />}
                {item.type === 'coin' && <span className="text-2xl animate-spin">🪙</span>}
                {item.type === 'meat' && <span className="text-2xl">🥩</span>}
                {item.type === 'apple' && <span className="text-2xl">🍎</span>}
                {item.type === 'honey' && <span className="text-2xl">🍯</span>}
                {item.type === 'jam' && <span className="text-2xl">🫙</span>}
                {item.type === 'honeyJam' && <span className="text-2xl">🏺</span>}
              </div>
            );
          })}

          {/* --- DYNAMIC FLOATING NOTIFICATIONS LAYER --- */}
          {effects.map((eff) => (
            <div
              key={eff.id}
              className={`absolute pointer-events-none select-none z-50 font-sans ${eff.colorClass}`}
              style={{
                left: `${eff.x}px`,
                top: `${eff.y}px`,
                transform: 'translate(-50%, -50%)',
              }}
            >
              {eff.text}
            </div>
          ))}
        </div>

        {/* Dynamic Visual Touch Joystick overlay */}
        {joystickStart && joystickCurrent && (
          <div
            className="absolute pointer-events-none z-50 select-none flex items-center justify-center"
            style={{
              left: `${joystickStart.x}px`,
              top: `${joystickStart.y}px`,
              width: '90px',
              height: '90px',
              transform: 'translate(-50%, -50%)',
            }}
          >
            {/* Outer Ring */}
            <div className="absolute inset-0 rounded-full border-4 border-emerald-400/40 bg-black/45 backdrop-blur-[2px] shadow-lg flex items-center justify-center">
              <div className="w-[84px] h-[84px] rounded-full border border-emerald-500/10" />
            </div>

            {/* Inner Handle Knobs */}
            {(() => {
              const dx = joystickCurrent.x - joystickStart.x;
              const dy = joystickCurrent.y - joystickStart.y;
              const dist = Math.sqrt(dx * dx + dy * dy);
              const maxR = 45;
              let tx = 0;
              let ty = 0;
              if (dist > 0) {
                const clampDist = Math.min(dist, maxR);
                tx = (dx / dist) * clampDist;
                ty = (dy / dist) * clampDist;
              }
              return (
                <div
                  className="absolute w-[42px] h-[42px] rounded-full bg-gradient-to-tr from-emerald-600 to-emerald-400 border-2 border-emerald-200 shadow-[0_5px_15px_rgba(0,0,0,0.5)] flex items-center justify-center"
                  style={{
                    transform: `translate(${tx}px, ${ty}px)`,
                  }}
                >
                  <div className="w-4 h-4 rounded-full bg-white/35" />
                </div>
              );
            })()}
          </div>
        )}

        {/* --- FLOATING HUD OVERLAY --- */}
        <div className="absolute top-3 left-3 right-3 z-40 pointer-events-auto">
          <HUD />
        </div>

        {/* --- FLOATING DISMISSIBLE TUTORIAL/HELP BANNER --- */}
        <TipBanner />
      </div>
    </div>
  );
}
