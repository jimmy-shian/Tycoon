import React from 'react';
import { useGameStore } from '../state/gameStore';
import { ROD_UPGRADES, BAIT_ITEMS } from '../config/fishingConfig';

export const FishingHUD: React.FC = () => {
  const {
    gold,
    fishingState,
    reelProgress,
    currentBaitId,
    currentRodId,
    activeBuffs,
    floatingNotices,
    castRod,
    reelIn,
    cancelFishing,
    setActiveModal
  } = useGameStore();

  const currentRod = ROD_UPGRADES.find((r) => r.id === currentRodId) || ROD_UPGRADES[0];
  const currentBait = BAIT_ITEMS.find((b) => b.id === currentBaitId) || BAIT_ITEMS[0];

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-4 selection:bg-cyan-500 selection:text-black">
      {/* Top Navigation & Status Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-3 pointer-events-auto">
        {/* Left: Brand & Currency */}
        <div className="flex items-center gap-3 bg-slate-900/80 backdrop-blur-md px-4 py-2 rounded-2xl border border-cyan-500/30 shadow-lg shadow-cyan-950/40">
          <span className="text-2xl">🛥️</span>
          <div>
            <h1 className="text-xs font-bold uppercase tracking-wider text-cyan-400">3D fixed ocean fishery</h1>
            <div className="text-xl font-extrabold text-amber-300 flex items-center gap-1 drop-shadow-md">
              💰 ${gold.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Center: Active Timed Buffs */}
        <div className="flex items-center gap-2 overflow-x-auto">
          {activeBuffs.map((buff) => {
            const timeLeft = Math.max(0, Math.ceil((buff.expiresAt - Date.now()) / 1000));
            return (
              <div
                key={buff.id}
                className="bg-amber-950/80 backdrop-blur-md text-amber-200 text-xs px-3 py-1.5 rounded-xl border border-amber-500/40 animate-pulse flex items-center gap-1.5 shadow"
              >
                <span>✨ {buff.name}</span>
                <span className="font-bold text-amber-400">({timeLeft}s)</span>
              </div>
            );
          })}
        </div>

        {/* Right: Modals & Navigation Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveModal('shop')}
            className="bg-slate-800/90 hover:bg-cyan-600/90 text-white text-xs sm:text-sm font-semibold px-3 py-2 rounded-xl border border-cyan-400/40 transition-all flex items-center gap-1.5 shadow-md hover:scale-105 active:scale-95"
          >
            <span>🏪</span> 漁具與解鎖
          </button>
          <button
            onClick={() => setActiveModal('kitchen')}
            className="bg-slate-800/90 hover:bg-amber-600/90 text-white text-xs sm:text-sm font-semibold px-3 py-2 rounded-xl border border-amber-400/40 transition-all flex items-center gap-1.5 shadow-md hover:scale-105 active:scale-95"
          >
            <span>🍳</span> 海鮮廚房
          </button>
          <button
            onClick={() => setActiveModal('market')}
            className="bg-slate-800/90 hover:bg-emerald-600/90 text-white text-xs sm:text-sm font-semibold px-3 py-2 rounded-xl border border-emerald-400/40 transition-all flex items-center gap-1.5 shadow-md hover:scale-105 active:scale-95"
          >
            <span>💰</span> 賣海鮮
          </button>
          <button
            onClick={() => setActiveModal('encyclopedia')}
            className="bg-slate-800/90 hover:bg-purple-600/90 text-white text-xs sm:text-sm font-semibold px-3 py-2 rounded-xl border border-purple-400/40 transition-all flex items-center gap-1.5 shadow-md hover:scale-105 active:scale-95"
          >
            <span>📖</span> 海洋圖鑑
          </button>
        </div>
      </div>

      {/* Center Fishing Action & Progress Overlay */}
      <div className="self-center flex flex-col items-center gap-4 my-auto pointer-events-auto">
        {fishingState === 'idle' && (
          <button
            onClick={castRod}
            className="group relative bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xl font-black px-10 py-5 rounded-3xl shadow-2xl shadow-cyan-500/40 border-2 border-cyan-200/50 transition-all transform hover:scale-110 active:scale-95 flex items-center gap-3"
          >
            <span className="text-3xl animate-bounce">🎣</span>
            <span>拋竿入海 (Cast Rod)</span>
          </button>
        )}

        {fishingState === 'casting' && (
          <div className="bg-slate-900/80 backdrop-blur-md px-6 py-3 rounded-2xl border border-cyan-400/30 text-cyan-300 font-bold flex items-center gap-2 animate-pulse">
            <span>🌊 甩竿入海中...</span>
          </div>
        )}

        {fishingState === 'waiting' && (
          <div className="flex flex-col items-center gap-2">
            <div className="bg-slate-900/90 backdrop-blur-md px-8 py-4 rounded-2xl border border-cyan-500/50 text-white font-bold flex items-center gap-3 shadow-xl animate-pulse">
              <span className="text-2xl animate-spin">🌀</span>
              <span>海浪輕搖... 靜待魚兒咬鉤</span>
            </div>
            <button
              onClick={cancelFishing}
              className="text-xs text-slate-400 hover:text-white underline bg-slate-800/60 px-3 py-1 rounded-lg"
            >
              收回釣竿 (Cancel)
            </button>
          </div>
        )}

        {(fishingState === 'biting' || fishingState === 'reeling') && (
          <div className="flex flex-col items-center gap-3 bg-slate-900/95 backdrop-blur-lg p-6 rounded-3xl border-2 border-amber-400/60 shadow-2xl shadow-amber-950/80 max-w-sm w-full animate-bounce-short">
            <div className="text-amber-300 font-extrabold text-lg flex items-center gap-2">
              <span className="text-2xl">🚨</span> 提竿搏魚！狂點按鈕收線！
            </div>

            {/* Reel Progress Bar */}
            <div className="w-full bg-slate-800 rounded-full h-5 border border-slate-700 overflow-hidden relative">
              <div
                className="bg-gradient-to-r from-amber-500 to-emerald-400 h-full transition-all duration-150 rounded-full"
                style={{ width: `${Math.min(100, reelProgress)}%` }}
              />
              <span className="absolute inset-0 text-center text-xs font-bold text-slate-900 flex items-center justify-center">
                {Math.floor(reelProgress)}%
              </span>
            </div>

            <button
              onClick={reelIn}
              className="w-full bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-xl py-4 rounded-2xl shadow-lg border border-amber-200 transition-transform active:scale-95 flex items-center justify-center gap-2"
            >
              <span>⚡ 收線提竿 (PULL!)</span>
            </button>
          </div>
        )}
      </div>

      {/* Bottom Footer Info & Floating Notices */}
      <div className="w-full flex items-end justify-between gap-4 pointer-events-none">
        {/* Floating Notices Log */}
        <div className="flex flex-col gap-1.5 max-w-md">
          {floatingNotices.map((notice) => (
            <div
              key={notice.id}
              className="bg-slate-900/85 backdrop-blur-md text-sm font-semibold px-4 py-2 rounded-xl border border-slate-700/60 shadow-md animate-fade-in flex items-center gap-2"
              style={{ color: notice.color }}
            >
              {notice.text}
            </div>
          ))}
        </div>

        {/* Current Rod & Bait Badge */}
        <div className="pointer-events-auto bg-slate-900/85 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-slate-700 flex items-center gap-4 text-xs shadow-lg">
          <div className="flex items-center gap-1.5 text-slate-300">
            <span className="text-base">{currentRod.icon}</span>
            <div>
              <div className="text-[10px] text-slate-400 uppercase">當前釣竿</div>
              <div className="font-bold text-cyan-300">{currentRod.name}</div>
            </div>
          </div>
          <div className="w-px h-6 bg-slate-700" />
          <div className="flex items-center gap-1.5 text-slate-300">
            <span className="text-base">{currentBait.icon}</span>
            <div>
              <div className="text-[10px] text-slate-400 uppercase">當前釣餌</div>
              <div className="font-bold text-amber-300">{currentBait.name}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
