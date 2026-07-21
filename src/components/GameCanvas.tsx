import React, { useState, useEffect, useRef } from 'react';
import { useGameStore } from '../state/gameStore';
import { STATIONS, StationConfig } from '../config/stations';
import { getDistance } from '../utils/math';
import { BALANCE } from '../config/balance';
import { getBackpackCapacity } from '../engine/economy';
import { Lock, Sparkles, Info, X } from 'lucide-react';
import { PixelArtSprite } from './PixelArtSprite';
import { PixelLog, PixelWater, PixelMilk, PixelPlank, PixelCrate } from './PixelResource';
import { HUD } from './HUD';

interface FloatingEffect {
  id: string;
  text: string;
  x: number;
  y: number;
  colorClass: string;
}

interface FlyingItem {
  id: string;
  type: 'wood' | 'plank' | 'crate' | 'coin' | 'water' | 'milk' | 'meat';
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  progress: number;
}

export function GameCanvas() {
  const {
    player,
    sawmill,
    crateMachine,
    cowPasture,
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
  const [effects, setEffects] = useState<FloatingEffect[]>([]);
  const [lastMoney, setLastMoney] = useState(money);
  const lastBackpackRef = useRef({ wood: 0, planks: 0, crates: 0, water: 0, milk: 0, meat: 0 });
  const [flyingItems, setFlyingItems] = useState<FlyingItem[]>([]);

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

  // Synchronize standing trees count with state (to prevent workers stalling if trees are chopped)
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
    const scaleX = 800 / rect.width;
    const scaleY = 600 / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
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
    } else if (stationId === 'crateMachine' && !crateMachine.unlocked) {
      if (money >= BALANCE.crateUnlockCost) {
        unlockCrateMachine();
      }
    }
  };

  const capacity = getBackpackCapacity(player.backpackLevel);
  const totalCarried = player.backpack.wood + player.backpack.planks + player.backpack.crates + player.backpack.water + player.backpack.milk + player.backpack.meat;

  // Particle flying loop
  useEffect(() => {
    let lastTime = Date.now();
    let frameId: number;

    const tickParticles = () => {
      const now = Date.now();
      const delta = (now - lastTime) / 1000;
      lastTime = now;

      setFlyingItems(prev => {
        return prev
          .map(item => {
            const nextProgress = item.progress + delta * 2.5; // fast flying
            const x = item.x + (item.targetX - item.x) * (nextProgress - item.progress) / (1 - item.progress);
            const y = item.y + (item.targetY - item.y) * (nextProgress - item.progress) / (1 - item.progress);
            return {
              ...item,
              x,
              y,
              progress: nextProgress,
            };
          })
          .filter(item => item.progress < 1);
      });

      frameId = requestAnimationFrame(tickParticles);
    };

    frameId = requestAnimationFrame(tickParticles);
    return () => cancelAnimationFrame(frameId);
  }, []);

  // Track money changes for popups and flying coins
  useEffect(() => {
    if (money > lastMoney) {
      const diff = money - lastMoney;
      const newEffect: FloatingEffect = {
        id: `money-${Math.random()}`,
        text: `+$${diff} 🪙`,
        x: STATIONS.sellStation.x + (Math.random() * 40 - 20),
        y: STATIONS.sellStation.y - 20,
        colorClass: 'text-[#7bd88f] font-black drop-shadow-[0_2px_5px_rgba(0,0,0,0.8)] text-2xl animate-float-text',
      };
      setEffects(prev => [...prev, newEffect]);
      setTimeout(() => {
        setEffects(prev => prev.filter(e => e.id !== newEffect.id));
      }, 1500);

      // Coins flying
      const coinCount = Math.min(8, Math.ceil(diff / 10));
      for (let i = 0; i < coinCount; i++) {
        setTimeout(() => {
          setFlyingItems(prev => [
            ...prev,
            {
              id: `coin-${Math.random()}`,
              type: 'coin',
              x: STATIONS.sellStation.x + (Math.random() * 20 - 10),
              y: STATIONS.sellStation.y + (Math.random() * 20 - 10),
              targetX: player.x,
              targetY: player.y,
              progress: 0,
            }
          ]);
        }, i * 80);
      }
    }
    setLastMoney(money);
  }, [money, lastMoney, player.x, player.y]);

  // Track item pickup changes for flyings & popups
  useEffect(() => {
    const lastBp = lastBackpackRef.current;
    const dWood = player.backpack.wood - lastBp.wood;
    const dPlanks = player.backpack.planks - lastBp.planks;
    const dCrates = player.backpack.crates - lastBp.crates;
    const dWater = player.backpack.water - lastBp.water;
    const dMilk = player.backpack.milk - lastBp.milk;
    const dMeat = player.backpack.meat - lastBp.meat;

    const newEffects: FloatingEffect[] = [];

    if (dWood > 0) {
      newEffects.push({
        id: `wood-${Math.random()}`,
        text: `+${dWood} 🪵`,
        x: player.x,
        y: player.y - 30,
        colorClass: 'text-[#e0b878] font-black text-lg drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] animate-float-text',
      });
    } else if (dWood < 0) {
      // Wood flying to Sawmill Input (440, 850)
      for (let i = 0; i < Math.abs(dWood); i++) {
        setFlyingItems(prev => [
          ...prev,
          { id: `dep-wood-${Math.random()}`, type: 'wood', x: player.x, y: player.y, targetX: 440, targetY: 850, progress: 0 }
        ]);
      }
    }

    if (dPlanks > 0) {
      newEffects.push({
        id: `plank-${Math.random()}`,
        text: `+${dPlanks} 🧱`,
        x: player.x,
        y: player.y - 30,
        colorClass: 'text-[#e0b878] font-black text-lg drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] animate-float-text',
      });
      // Plank flying from Sawmill Output (560, 850)
      for (let i = 0; i < dPlanks; i++) {
        setFlyingItems(prev => [
          ...prev,
          { id: `col-plank-${Math.random()}`, type: 'plank', x: 560, y: 850, targetX: player.x, targetY: player.y, progress: 0 }
        ]);
      }
    } else if (dPlanks < 0) {
      // Plank flying to Crate Machine Input (890, 850)
      for (let i = 0; i < Math.abs(dPlanks); i++) {
        setFlyingItems(prev => [
          ...prev,
          { id: `dep-plank-${Math.random()}`, type: 'plank', x: player.x, y: player.y, targetX: 890, targetY: 850, progress: 0 }
        ]);
      }
    }

    if (dCrates > 0) {
      newEffects.push({
        id: `crate-${Math.random()}`,
        text: `+${dCrates} 📦`,
        x: player.x,
        y: player.y - 30,
        colorClass: 'text-[#7bd88f] font-black text-lg drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] animate-float-text',
      });
      // Crate flying from Crate Machine Output (1010, 850)
      for (let i = 0; i < dCrates; i++) {
        setFlyingItems(prev => [
          ...prev,
          { id: `col-crate-${Math.random()}`, type: 'crate', x: 1010, y: 850, targetX: player.x, targetY: player.y, progress: 0 }
        ]);
      }
    } else if (dCrates < 0) {
      // Crate flying to Sell Station (1350, 600)
      for (let i = 0; i < Math.abs(dCrates); i++) {
        setFlyingItems(prev => [
          ...prev,
          { id: `dep-crate-${Math.random()}`, type: 'crate', x: player.x, y: player.y, targetX: 1350, targetY: 600, progress: 0 }
        ]);
      }
    }

    if (dWater > 0) {
      newEffects.push({
        id: `water-${Math.random()}`,
        text: `+${dWater} 💧`,
        x: player.x,
        y: player.y - 30,
        colorClass: 'text-[#60a5fa] font-black text-lg drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] animate-float-text',
      });
      // Water flying from Water Well (350, 250)
      for (let i = 0; i < dWater; i++) {
        setFlyingItems(prev => [
          ...prev,
          { id: `col-water-${Math.random()}`, type: 'water', x: 350, y: 250, targetX: player.x, targetY: player.y, progress: 0 }
        ]);
      }
    } else if (dWater < 0) {
      // Water flying to Cow Pasture (900, 220)
      for (let i = 0; i < Math.abs(dWater); i++) {
        setFlyingItems(prev => [
          ...prev,
          { id: `dep-water-${Math.random()}`, type: 'water', x: player.x, y: player.y, targetX: 900, targetY: 220, progress: 0 }
        ]);
      }
    }

    if (dMilk > 0) {
      newEffects.push({
        id: `milk-${Math.random()}`,
        text: `+${dMilk} 🥛`,
        x: player.x,
        y: player.y - 30,
        colorClass: 'text-zinc-100 font-black text-lg drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] animate-float-text',
      });
      // Milk flying from Cow Pasture Output (1000, 220)
      for (let i = 0; i < dMilk; i++) {
        setFlyingItems(prev => [
          ...prev,
          { id: `col-milk-${Math.random()}`, type: 'milk', x: 1000, y: 220, targetX: player.x, targetY: player.y, progress: 0 }
        ]);
      }
    } else if (dMilk < 0) {
      // Milk flying to Sell Station (1350, 600)
      for (let i = 0; i < Math.abs(dMilk); i++) {
        setFlyingItems(prev => [
          ...prev,
          { id: `dep-milk-${Math.random()}`, type: 'milk', x: player.x, y: player.y, targetX: 1350, targetY: 600, progress: 0 }
        ]);
      }
    }

    if (dMeat > 0) {
      newEffects.push({
        id: `meat-${Math.random()}`,
        text: `+${dMeat} 🥩`,
        x: player.x,
        y: player.y - 30,
        colorClass: 'text-rose-400 font-black text-lg drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] animate-float-text',
      });
    } else if (dMeat < 0) {
      // Meat flying to Sell Station (1350, 600)
      for (let i = 0; i < Math.abs(dMeat); i++) {
        setFlyingItems(prev => [
          ...prev,
          { id: `dep-meat-${Math.random()}`, type: 'meat', x: player.x, y: player.y, targetX: 1350, targetY: 600, progress: 0 }
        ]);
      }
    }

    if (newEffects.length > 0) {
      setEffects(prev => [...prev, ...newEffects]);
      newEffects.forEach(ne => {
        setTimeout(() => {
          setEffects(prev => prev.filter(e => e.id !== ne.id));
        }, 1500);
      });
    }

    lastBackpackRef.current = {
      wood: player.backpack.wood,
      planks: player.backpack.planks,
      crates: player.backpack.crates,
      water: player.backpack.water,
      milk: player.backpack.milk,
      meat: player.backpack.meat,
    };
  }, [
    player.backpack.wood,
    player.backpack.planks,
    player.backpack.crates,
    player.backpack.water,
    player.backpack.milk,
    player.backpack.meat,
    player.x,
    player.y
  ]);

  // Viewport camera logic based on player coordinates (1500x1100 map boundaries)
  const VIEWPORT_WIDTH = 800;
  const VIEWPORT_HEIGHT = 600;

  let camX = VIEWPORT_WIDTH / 2 - player.x;
  let camY = VIEWPORT_HEIGHT / 2 - player.y;

  camX = Math.min(0, Math.max(VIEWPORT_WIDTH - 1500, camX));
  camY = Math.min(0, Math.max(VIEWPORT_HEIGHT - 1100, camY));

  return (
    <div className="w-full flex justify-center py-4 px-2">
      <div 
        className="relative w-full max-w-[800px] aspect-[4/3] bg-[#1a2d1f] rounded-3xl border-[8px] border-[#293d30] shadow-[0_20px_50px_rgba(0,0,0,0.8)] overflow-hidden select-none cursor-pointer"
        style={{ imageRendering: 'pixelated' }}
        id="game-board"
        onMouseDown={(e) => handlePointerDown(e.clientX, e.clientY, e)}
        onTouchStart={(e) => {
          if (e.touches.length > 0) {
            handlePointerDown(e.touches[0].clientX, e.touches[0].clientY, e);
          }
        }}
      >
        {/* VIEWPORT CAMERA WORLD WRAPPER */}
        <div 
          id="game-world"
          className="absolute inset-0 pointer-events-none"
          style={{
            width: '1500px',
            height: '1100px',
            transform: `translate(${camX}px, ${camY}px)`,
          }}
        >
          {/* Organic Ground & Gridless Terrain Style */}
          <div className="absolute inset-0 bg-[#1e2f23]">
            {/* Subtle grass particles background style */}
            <div className="absolute inset-0 opacity-15" style={{
              backgroundImage: 'radial-gradient(#142218 15%, transparent 15%), radial-gradient(#142218 15%, transparent 15%)',
              backgroundPosition: '0 0, 8px 8px',
              backgroundSize: '16px 16px'
            }} />

            <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="river-grad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#2563eb" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.8" />
                </linearGradient>
                <linearGradient id="sand-grad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#eab308" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#ca8a04" stopOpacity="0.25" />
                </linearGradient>
              </defs>

              {/* Dynamic Winding Natural Rivers */}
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

              {/* Irregular pseudomorphic clearing paths/trails on the grass (No sharp frames!) */}
              {/* Forest area */}
              <path d="M 50,110 Q 150,80 250,120 Q 280,220 220,300 Q 120,320 60,260 Q 30,180 50,110 Z" fill="#14261b" opacity="0.75" />
              {/* Water Well area */}
              <path d="M 280,210 Q 350,180 420,220 Q 450,290 390,340 Q 310,340 280,290 Q 260,240 280,210 Z" fill="#1b2e23" opacity="0.6" />
              {/* Cow pasture patch */}
              <path d="M 830,160 Q 950,130 1060,170 Q 1100,250 1040,310 Q 930,340 850,300 Q 800,240 830,160 Z" fill="#2d281a" opacity="0.5" />
              {/* Sawmill chip yard */}
              <path d="M 390,790 Q 500,750 610,780 Q 640,860 580,930 Q 480,950 410,910 Q 360,850 390,790 Z" fill="#45311e" opacity="0.55" />
              {/* Crate Machine factory patch */}
              <path d="M 820,790 Q 950,760 1060,800 Q 1090,870 1030,940 Q 910,960 840,910 Q 800,850 820,790 Z" fill="#2c2d30" opacity="0.6" />
              {/* Sell Market courtyard */}
              <path d="M 1220,520 Q 1350,480 1460,530 Q 1480,620 1420,690 Q 1300,710 1240,650 Q 1190,590 1220,520 Z" fill="#3a2b1f" opacity="0.6" />
              {/* Recruitment clearing */}
              <path d="M 640,430 Q 750,400 850,440 Q 880,510 820,570 Q 700,590 650,540 Q 610,490 640,430 Z" fill="#2d221c" opacity="0.5" />

              {/* Natural Organic Trails Connecting Everything */}
              {[
                "M 150,200 Q 250,225 350,250", // Forest to Water Well
                "M 350,250 Q 550,360 750,480", // Water Well to Recruitment
                "M 750,480 Q 850,350 950,220", // Recruitment to Cow Pasture
                "M 150,200 Q 320,525 500,850", // Forest to Sawmill
                "M 500,850 H 950",             // Sawmill to Crate Machine
                "M 950,850 Q 1150,725 1350,600",// Crate Machine to Sell Station
                "M 750,480 Q 1050,540 1350,600" // Recruitment to Sell Station
              ].map((d, index) => (
                <g key={index}>
                  <path d={d} fill="none" stroke="#16120e" strokeWidth="22" strokeLinecap="round" opacity="0.3" />
                  <path d={d} fill="none" stroke="#664d35" strokeWidth="14" strokeLinecap="round" />
                  <path d={d} fill="none" stroke="#8c6c4f" strokeWidth="6" strokeLinecap="round" strokeDasharray="30 20" opacity="0.5" />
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
            } else if (station.id === 'cowPasture') {
              const distInput = getDistance(player.x, player.y, 900, 220);
              const distOutput = getDistance(player.x, player.y, 1000, 220);
              if (distInput < 55) {
                activeLabel = '💧 給水餵牛';
              } else if (distOutput < 55) {
                activeLabel = '🥛 拿取牛奶';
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
                  <div className="absolute -top-16 z-40 bg-zinc-950/95 text-zinc-100 text-xl px-4 py-2 rounded-xl border-2 border-emerald-800 shadow-[0_8px_20px_rgba(0,0,0,0.7)] font-sans font-black text-center whitespace-nowrap animate-bounce">
                    {isLockedCrate ? (
                      <span className="flex items-center gap-1.5 text-amber-400 font-bold">
                        <Lock className="w-5 h-5 text-red-500" /> 解鎖裝箱廠 ($500)
                      </span>
                    ) : (
                      <span>{activeLabel}</span>
                    )}
                  </div>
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
                    {/* --- FOREST INTERACTIVE CAMP RENDER --- */}
                    {station.id === 'forest' && (
                      <div className="relative w-full h-full flex items-center justify-center pointer-events-none">
                        <div className="bg-emerald-950/80 border-2 border-emerald-800/60 px-4 py-1.5 rounded-xl text-emerald-300 text-lg font-black font-sans shadow-lg">
                          ⛺ 林木大本營
                        </div>
                      </div>
                    )}

                    {/* --- WATER WELL STATION RENDER --- */}
                    {station.id === 'waterWell' && (
                      <div className="relative w-full h-full flex flex-col items-center justify-between p-2">
                        <div className="text-lg font-black text-sky-400">汲水井</div>
                        {/* Custom 3D isometric styled stone well */}
                        <div className="relative w-16 h-16 flex items-center justify-center">
                          <svg width="48" height="48" viewBox="0 0 48 48" className="overflow-visible">
                            {/* Base shadow */}
                            <ellipse cx="24" cy="44" rx="16" ry="4" fill="rgba(0,0,0,0.3)" />
                            {/* Stone cylinder blocks */}
                            <rect x="12" y="26" width="24" height="14" rx="2" fill="#71717a" stroke="#3f3f46" strokeWidth="1.2" />
                            <rect x="10" y="24" width="28" height="4" rx="1" fill="#a1a1aa" />
                            {/* Wooden pillars */}
                            <rect x="15" y="10" width="2" height="14" fill="#78350f" />
                            <rect x="31" y="10" width="2" height="14" fill="#78350f" />
                            {/* Wooden roof */}
                            <polygon points="24,2 6,12 42,12" fill="#451a03" stroke="#1c0d02" strokeWidth="1" />
                            {/* Hanging bucket inside well */}
                            <rect x="22" y="16" width="4" height="5" fill="#a1a1aa" />
                            <line x1="24" y1="10" x2="24" y2="16" stroke="#d97706" strokeWidth="0.8" />
                          </svg>
                        </div>
                        <span className="text-xl">🚰</span>
                      </div>
                    )}

                    {/* --- COW PASTURE RENDER --- */}
                    {station.id === 'cowPasture' && (
                      <div className="relative w-full h-full flex flex-col items-center justify-between p-2">
                        <div className="text-lg font-black text-amber-200">牧牛牧場 Lv.{cowPasture.level}</div>
                        {/* The Cow! */}
                        <div className="relative w-20 h-14 flex items-center justify-center">
                          <div className="text-5xl animate-[bounce_1.4s_ease-in-out_infinite] transform scale-x-[-1]">🐄</div>
                        </div>

                        {/* Pile of Water & Milk on the Ground next to Cow */}
                        <div className="absolute inset-0 pointer-events-none">
                          {/* Water Input (Left bucket stack) */}
                          {Array.from({ length: Math.min(8, cowPasture.waterInput) }).map((_, i) => {
                            const row = Math.floor(i / 3);
                            const col = i % 3;
                            return (
                              <div key={i} className="absolute" style={{ left: `${-35 + col * 12}px`, top: `${45 - row * 6}px`, zIndex: row }}>
                                <PixelWater />
                              </div>
                            );
                          })}
                          {/* Milk Output (Right bottle stack) */}
                          {Array.from({ length: Math.min(8, cowPasture.milkOutput) }).map((_, i) => {
                            const row = Math.floor(i / 3);
                            const col = i % 3;
                            return (
                              <div key={i} className="absolute animate-pulse" style={{ right: `${-35 + col * 12}px`, top: `${45 - row * 6}px`, zIndex: row }}>
                                <PixelMilk />
                              </div>
                            );
                          })}
                        </div>

                        <div className="flex justify-between w-full bg-black/65 px-2 py-0.5 rounded-lg text-xs font-mono font-bold text-amber-200">
                          <span>💧 {cowPasture.waterInput}</span>
                          <span>🥛 {cowPasture.milkOutput}</span>
                        </div>
                      </div>
                    )}

                    {/* --- SAWMILL FACILITY --- */}
                    {station.id === 'sawmill' && (
                      <div className="relative w-full h-full flex flex-col items-center justify-between p-2">
                        <div className="text-lg font-sans font-black text-amber-300">鋸木廠 Lv.{sawmill.level}</div>

                        {/* Animated Circular Saw Blade representation */}
                        <div className="relative w-12 h-12 flex items-center justify-center my-0.5">
                          <svg 
                            width="32" 
                            height="32" 
                            viewBox="0 0 32 32" 
                            className={`${sawmill.isProcessing ? 'animate-[spin-fast_0.2s_linear_infinite]' : 'animate-spin-slow'}`}
                          >
                            <circle cx="16" cy="16" r="12" fill="#71717a" stroke="#27272a" strokeWidth="1" />
                            <polygon points="16,2 18,6 16,6" fill="#18181b" />
                            <polygon points="30,16 26,18 26,16" fill="#18181b" />
                            <polygon points="16,30 14,26 16,26" fill="#18181b" />
                            <polygon points="2,16 6,14 6,16" fill="#18181b" />
                            <circle cx="16" cy="16" r="3" fill="#e4e4e7" />
                          </svg>
                          {sawmill.isProcessing && (
                            <div className="absolute top-0 right-0 w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
                          )}
                        </div>

                        {/* Stacking Wood & Planks on Ground */}
                        <div className="absolute inset-0 pointer-events-none">
                          {/* Wood input stack on Left */}
                          {Array.from({ length: Math.min(8, sawmill.woodInput) }).map((_, i) => {
                            const row = Math.floor(i / 3);
                            const col = i % 3;
                            return (
                              <div key={i} className="absolute" style={{ left: `${-38 + col * 12}px`, top: `${40 - row * 6}px`, zIndex: row }}>
                                <PixelLog />
                              </div>
                            );
                          })}
                          {/* Planks output stack on Right */}
                          {Array.from({ length: Math.min(8, sawmill.plankOutput) }).map((_, i) => {
                            const row = Math.floor(i / 3);
                            const col = i % 3;
                            return (
                              <div key={i} className="absolute animate-pulse" style={{ right: `${-38 + col * 12}px`, top: `${40 - row * 6}px`, zIndex: row }}>
                                <PixelPlank />
                              </div>
                            );
                          })}
                        </div>

                        <div className="w-full bg-black/65 py-0.5 px-2 rounded-lg text-xs text-center border border-amber-900/30">
                          <div className="flex justify-between text-amber-300 font-mono font-bold">
                            <span>🪵 {sawmill.woodInput}</span>
                            <span>🧱 {sawmill.plankOutput}</span>
                          </div>
                          <div className="w-full h-1.5 bg-zinc-950 rounded-full overflow-hidden mt-0.5">
                            <div className="h-full bg-amber-400 transition-all duration-100 ease-linear" style={{ width: `${sawmill.progress}%` }} />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* --- CRATE MACHINE FACILITY --- */}
                    {station.id === 'crateMachine' && (
                      <div className="relative w-full h-full flex flex-col items-center justify-between p-2">
                        <div className="text-lg font-sans font-black text-orange-300">裝箱廠 Lv.{crateMachine.level}</div>
                        <div className="relative w-12 h-10 flex items-center justify-center">
                          <span className={`text-4xl ${crateMachine.isProcessing ? 'animate-bounce' : ''}`}>⚙️</span>
                        </div>

                        {/* Stacking Planks & Crates on Ground */}
                        <div className="absolute inset-0 pointer-events-none">
                          {/* Planks Input Left */}
                          {Array.from({ length: Math.min(8, crateMachine.plankInput) }).map((_, i) => {
                            const row = Math.floor(i / 3);
                            const col = i % 3;
                            return (
                              <div key={i} className="absolute" style={{ left: `${-38 + col * 12}px`, top: `${40 - row * 6}px`, zIndex: row }}>
                                <PixelPlank />
                              </div>
                            );
                          })}
                          {/* Crates Output Right */}
                          {Array.from({ length: Math.min(8, crateMachine.crateOutput) }).map((_, i) => {
                            const row = Math.floor(i / 3);
                            const col = i % 3;
                            return (
                              <div key={i} className="absolute animate-pulse" style={{ right: `${-38 + col * 12}px`, top: `${40 - row * 6}px`, zIndex: row }}>
                                <PixelCrate />
                              </div>
                            );
                          })}
                        </div>

                        <div className="w-full bg-black/65 py-0.5 px-2 rounded-lg text-xs text-center border border-orange-900/30">
                          <div className="flex justify-between text-orange-300 font-mono font-bold">
                            <span>🧱 {crateMachine.plankInput}</span>
                            <span>📦 {crateMachine.crateOutput}</span>
                          </div>
                          <div className="w-full h-1.5 bg-zinc-950 rounded-full overflow-hidden mt-0.5">
                            <div className="h-full bg-orange-500 transition-all duration-100 ease-linear" style={{ width: `${crateMachine.progress}%` }} />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Sell Station */}
                    {station.id === 'sellStation' && (
                      <div className="relative w-full h-full flex flex-col items-center justify-between p-2">
                        <div className="text-lg font-black text-green-300">出售販售部</div>
                        <div className="text-4xl animate-pulse">🏪</div>
                        <div className="w-full bg-black/75 py-1 px-2 rounded-lg text-[10px] font-mono text-green-400 font-black border border-green-900/30 text-center leading-tight whitespace-nowrap">
                          <div className="flex gap-x-2 justify-center">
                            <span>🧱$6</span>
                            <span>📦$18</span>
                            <span>🥛$30</span>
                            <span>🥩$45</span>
                          </div>
                        </div>
                      </div>
                    )}
                    {station.id === 'upgrades' && (
                      <div className="relative w-full h-full flex flex-col items-center justify-between p-2">
                        <div className="text-lg font-black text-blue-300">升級工坊</div>
                        <div className="text-4xl animate-[spin_4s_linear_infinite]">🛠️</div>
                        <span className="text-xs font-black text-blue-400">點擊開啟</span>
                      </div>
                    )}

                    {/* --- RECRUITMENT CAMP --- */}
                    {station.id === 'recruitment' && (
                      <div className="relative w-full h-full flex flex-col items-center justify-between p-2">
                        <div className="text-lg font-black text-purple-300">招募中心</div>
                        <div className="text-4xl animate-bounce">⛺</div>
                        <span className="text-xs font-black text-purple-400">點擊招募</span>
                      </div>
                    )}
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

          {/* --- GROUND ITEMS LAYER --- */}
          {(groundItems || []).map((item) => {
            let itemEmoji = '🪵';
            let color = 'bg-[#e0b878]/90 border-[#8c6c4f]';
            if (item.type === 'meat') { itemEmoji = '🥩'; color = 'bg-rose-500/95 border-rose-700'; }
            if (item.type === 'plank') { itemEmoji = '🧱'; color = 'bg-[#e0b878]/90 border-[#8c6c4f]'; }
            if (item.type === 'crate') { itemEmoji = '📦'; color = 'bg-amber-600/90 border-amber-800'; }
            if (item.type === 'water') { itemEmoji = '💧'; color = 'bg-sky-500/90 border-sky-700'; }
            if (item.type === 'milk') { itemEmoji = '🥛'; color = 'bg-zinc-100/90 border-zinc-300 text-zinc-900'; }

            return (
              <div
                key={item.id}
                className="absolute flex flex-col items-center justify-center pointer-events-none select-none"
                style={{
                  left: `${item.x - 20}px`,
                  top: `${item.y - 20}px`,
                  width: '40px',
                  height: '40px',
                  zIndex: Math.floor(item.y / 10) - 1,
                }}
              >
                {/* Floating item emoji with shadow and bounce */}
                <div 
                  className="relative text-3xl select-none filter drop-shadow-[0_4px_6px_rgba(0,0,0,0.5)] animate-bounce" 
                  style={{ animationDuration: '2s' }}
                >
                  {itemEmoji}
                </div>
                {/* Amount badge */}
                <div className={`mt-0.5 px-1 py-0.2 text-[8px] rounded font-black border ${color} text-zinc-100 shadow-md whitespace-nowrap scale-90`}>
                  x{item.amount}
                </div>
              </div>
            );
          })}

          {/* --- DEERS LAYER (Deer hunting + roam) --- */}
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
                <div className={`relative text-4xl leading-none select-none pointer-events-none ${deer.status === 'shake' ? 'animate-[tree-shake_0.25s_infinite]' : ''}`}>
                  🦌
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
              carryType={player.backpack.crates > 0 ? 'crate' : player.backpack.planks > 0 ? 'plank' : player.backpack.wood > 0 ? 'wood' : 'none'}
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

          {/* --- DYNAMIC FLYING ITEMS --- */}
          {flyingItems.map((item) => {
            let itemEmoji = '🪙';
            if (item.type === 'wood') itemEmoji = '🪵';
            if (item.type === 'plank') itemEmoji = '🧱';
            if (item.type === 'crate') itemEmoji = '📦';
            if (item.type === 'water') itemEmoji = '💧';
            if (item.type === 'milk') itemEmoji = '🥛';
            if (item.type === 'meat') itemEmoji = '🥩';

            return (
              <div
                key={item.id}
                className="absolute pointer-events-none select-none z-45 text-2xl transition-all duration-75 ease-linear"
                style={{
                  left: `${item.x}px`,
                  top: `${item.y}px`,
                  transform: 'translate(-50%, -50%) scale(1.15)',
                  filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.65))',
                }}
              >
                {itemEmoji}
              </div>
            );
          })}
        </div>

        {/* --- DYNAMIC FLOATING NOTIFICATIONS LAYER --- */}
        {effects.map((eff) => (
          <div
            key={eff.id}
            className={`absolute pointer-events-none select-none z-50 font-sans ${eff.colorClass}`}
            style={{
              left: `${eff.x + camX}px`, // translate to match viewport camera offsets
              top: `${eff.y + camY}px`,
              transform: 'translate(-50%, -50%)',
            }}
          >
            {eff.text}
          </div>
        ))}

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
        {showTip && (
          <div className="absolute bottom-3 left-3 right-3 z-40 pointer-events-auto bg-zinc-950/90 border border-emerald-950/60 rounded-xl px-3.5 py-2.5 flex items-start gap-3 shadow-2xl max-h-[30%] overflow-y-auto">
            <Info className="w-4 h-4 text-[#7bd88f] shrink-0 mt-0.5" />
            <div className="flex-grow text-[10px] sm:text-xs text-slate-100 font-bold leading-relaxed pr-6 text-left">
              {getContextualTip()}
            </div>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setShowTip(false);
              }}
              className="absolute top-2 right-2 text-slate-400 hover:text-white transition-colors p-1 cursor-pointer"
              title="關閉提示"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
