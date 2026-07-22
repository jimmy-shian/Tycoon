import React, { useState } from 'react';
import { useGameStore } from '../state/gameStore';
import { getBackpackCapacity, getBackpackUpgradeCost, getSawmillProcessingTimeMs, getSawmillUpgradeCost, getCrateMachineProcessingTimeMs, getCrateMachineUpgradeCost, getCowPastureProcessingTimeMs, getCowPastureUpgradeCost, getJamFactoryProcessingTimeMs, getJamFactoryUpgradeCost } from '../engine/economy';
import { BALANCE } from '../config/balance';
import { formatCurrency, formatNumber } from '../utils/format';
import { X, ArrowUp, Zap, HardHat, Award, HelpCircle, RefreshCw, Coins, Shirt, Palette } from 'lucide-react';
import { PixelArtSprite } from './PixelArtSprite';

export function UpgradesPanel() {
  const {
    player,
    money,
    sawmill,
    crateMachine,
    cowPasture,
    jamFactory,
    workers,
    workerSpeedLevel,
    stats,
    activeModal,
    setActiveModal,
    buyBackpackUpgrade,
    buyMachineUpgrade,
    unlockCrateMachine,
    buyForestExpansion,
    forestExpanded,
    buyToolsUpgrade,
    hireWorker,
    resetGame,
    buyCrateMachineUpgrade,
    buyCowPastureUpgrade,
    buyJamFactoryUpgrade,
    buyWorkerSpeedUpgrade,
  } = useGameStore();

  const [activeTab, setActiveTab] = useState<'upgrades' | 'workers' | 'workerSpeed'>('upgrades');

  React.useEffect(() => {
    if (activeModal === 'recruitment') {
      setActiveTab('workers');
    } else if (activeModal === 'upgrades') {
      setActiveTab('upgrades');
    }
  }, [activeModal]);

  if (activeModal === 'none') return null;

  // Economy calculation bindings
  const backpackCap = getBackpackCapacity(player.backpackLevel);
  const nextBackpackCap = getBackpackCapacity(player.backpackLevel + 1);
  const backpackCost = getBackpackUpgradeCost(player.backpackLevel);

  const sawmillSpeedMs = getSawmillProcessingTimeMs(sawmill.level);
  const nextSawmillSpeedMs = getSawmillProcessingTimeMs(sawmill.level + 1);
  const sawmillCost = getSawmillUpgradeCost(sawmill.level);

  const crateSpeedMs = getCrateMachineProcessingTimeMs(crateMachine.level);
  const nextCrateSpeedMs = getCrateMachineProcessingTimeMs(crateMachine.level + 1);
  const crateCost = getCrateMachineUpgradeCost(crateMachine.level);

  const cowSpeedMs = getCowPastureProcessingTimeMs(cowPasture.level);
  const nextCowSpeedMs = getCowPastureProcessingTimeMs(cowPasture.level + 1);
  const cowCost = getCowPastureUpgradeCost(cowPasture.level);

  const jamSpeedMs = getJamFactoryProcessingTimeMs(jamFactory.level);
  const nextJamSpeedMs = getJamFactoryProcessingTimeMs(jamFactory.level + 1);
  const jamCost = getJamFactoryUpgradeCost(jamFactory.level);

  const handleClose = () => setActiveModal('none');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-[fadeIn_0.2s_ease-out]">
      {/* Modal Card Container */}
      <div className="relative w-full max-w-[620px] bg-[#27342c] rounded-3xl border-4 border-[#32453a] shadow-2xl flex flex-col max-h-[85vh] overflow-hidden text-[#e0e7e1] font-sans animate-[scaleIn_0.2s_ease-out]">
        
        {/* Modal Header */}
        <div className="flex justify-between items-center bg-[#1f2a24]/90 px-6 py-4 border-b border-[#32453a] shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-2xl">
              {activeModal === 'upgrades' && '⚙️'}
              {activeModal === 'recruitment' && '👷'}
              {activeModal === 'stats' && '📊'}
              {activeModal === 'instructions' && '📜'}
              {(activeModal === 'outfit' || activeModal === 'dressingRoom') && '👕'}
            </span>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#7bd88f]">
              {activeModal === 'upgrades' && '工坊總管理處 (Workshop Center)'}
              {activeModal === 'recruitment' && '自動化招募中心 (Recruitment Center)'}
              {activeModal === 'stats' && '帝國數據室 (Stats & Trophies)'}
              {activeModal === 'instructions' && '工坊指導手冊 (Guidebook)'}
              {(activeModal === 'outfit' || activeModal === 'dressingRoom') && '更衣室與外觀自訂 (Dressing Room)'}
            </h2>
          </div>
          
          <button 
            onClick={handleClose}
            className="p-1.5 rounded-xl bg-black/30 border border-white/5 hover:bg-[#7bd88f]/10 text-[#7bd88f] hover:text-white transition-all duration-150 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dynamic Inner Content */}
        <div className="flex-grow overflow-y-auto p-5 sm:p-6 space-y-4">
          
          {/* =======================================================
              VIEW: UPGRADES & WORKERS (COMBINED MANAGEMENT)
              ======================================================= */}
          {(activeModal === 'upgrades' || activeModal === 'recruitment') && (
            <div className="space-y-4">
              {/* Internal Tab Controls */}
              <div className="flex border-b border-[#32453a] pb-2.5 gap-2 flex-wrap">
                <button
                  onClick={() => setActiveTab('upgrades')}
                  className={`flex-grow sm:flex-grow-0 flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-xl font-black transition-all duration-150 border cursor-pointer
                    ${activeTab === 'upgrades'
                      ? 'bg-[#c08a4a] border-[#b5763c] text-black shadow-lg'
                      : 'bg-[#1a231e]/50 border border-[#32453a] text-slate-300 hover:bg-[#1a231e]/80'
                    }`}
                >
                  <ArrowUp className="w-5 h-5" /> 設備升級
                </button>
                <button
                  onClick={() => setActiveTab('workers')}
                  className={`flex-grow sm:flex-grow-0 flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-xl font-black transition-all duration-150 border cursor-pointer
                    ${activeTab === 'workers'
                      ? 'bg-[#7bd88f] border-[#7bd88f] text-black shadow-lg'
                      : 'bg-[#1a231e]/50 border border-[#32453a] text-slate-300 hover:bg-[#1a231e]/80'
                    }`}
                >
                  <HardHat className="w-5 h-5" /> 招募工人
                </button>
                <button
                  onClick={() => setActiveTab('workerSpeed')}
                  className={`flex-grow sm:flex-grow-0 flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-xl font-black transition-all duration-150 border cursor-pointer
                    ${activeTab === 'workerSpeed'
                      ? 'bg-purple-500 border-purple-600 text-white shadow-lg'
                      : 'bg-[#1a231e]/50 border border-[#32453a] text-slate-300 hover:bg-[#1a231e]/80'
                    }`}
                >
                  <Zap className="w-5 h-5" /> 工人加速
                </button>
              </div>

              {/* Prominent Current Balance Banner */}
              <div className="bg-[#1b2520] border-2 border-amber-500/50 p-4 rounded-2xl flex items-center justify-between shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-amber-500/10 rounded-xl border border-amber-500/20 text-amber-400">
                    <Coins className="w-6 h-6 animate-pulse" />
                  </div>
                  <div>
                    <span className="block text-xs text-slate-400 font-sans font-black">當前可用資金 (Your Money)</span>
                    <span className="block text-2xl sm:text-3xl font-mono font-black text-[#7bd88f]">{formatCurrency(money)}</span>
                  </div>
                </div>
                <div className="text-[11px] sm:text-xs text-amber-400 font-black bg-amber-950/40 px-3 py-1.5 rounded-lg border border-amber-800/30 font-sans">
                  💎 資金充裕
                </div>
              </div>

              {/* TAB: UPGRADES */}
              {activeTab === 'upgrades' && (() => {
                const toolsNames = ["鐵製工具 (Iron Tools)", "鋼鐵工具套組 (Steel Tools)", "黃金工具套組 (Golden Tools)", "神級神聖工具 (Divine Tools)"];
                const toolsDescs = [
                  "基本工具。砍樹和獵鹿需要 2 下。",
                  "高級鋼鐵工具。砍樹與獵鹿縮短至 1 下，且採集時產出 2 倍資源！",
                  "黃金尊貴工具。砍樹與獵鹿只需 1 下，且採集時產出 3 倍資源！",
                  "神聖造物工具。砍樹與獵鹿只需 1 下，且採集時產出驚人的 4 倍資源！"
                ];
                const toolsCosts = [0, 250, 800, 2500];

                return (
                  <div className="space-y-4 pt-1">
                    {/* Card 1: Backpack Capacity */}
                    <div className="bg-black/40 border border-[#32453a] rounded-xl p-4 hover:border-[#7bd88f]/50 transition-colors">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-1.5">
                          <span className="text-2xl">🎒</span>
                          <h3 className="font-black text-white text-xl sm:text-2xl">玩家搬運背包</h3>
                        </div>
                        <span className="text-lg font-mono font-black text-[#7bd88f] bg-[#7bd88f]/10 px-2.5 py-1 rounded border border-[#7bd88f]/20">LV. {player.backpackLevel < 10 ? `0${player.backpackLevel}` : player.backpackLevel}</span>
                      </div>
                      <p className="text-base sm:text-lg opacity-80 mb-3">增加玩家最大資源攜帶量。容量: {backpackCap} → {nextBackpackCap}</p>
                      <button
                        disabled={money < backpackCost}
                        onClick={buyBackpackUpgrade}
                        className={`w-full py-3 rounded-lg font-black text-lg sm:text-xl shadow-inner transition-all duration-150
                          ${money >= backpackCost
                            ? 'bg-[#c08a4a] text-black hover:bg-[#e0b878] active:scale-[0.99] cursor-pointer'
                            : 'bg-zinc-850 text-zinc-500 border border-zinc-700/50 cursor-not-allowed'
                          }`}
                      >
                        UPGRADE - {formatCurrency(backpackCost)}
                      </button>
                    </div>

                    {/* Card 2: Sawmill Speed */}
                    <div className="bg-black/40 border border-[#32453a] rounded-xl p-4 hover:border-[#e0b878]/50 transition-colors">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-1.5">
                          <span className="text-2xl">🪚</span>
                          <h3 className="font-black text-white text-xl sm:text-2xl">鋸木廠加工速度</h3>
                        </div>
                        <span className="text-lg font-mono font-black text-[#e0b878] bg-[#e0b878]/10 px-2.5 py-1 rounded border border-[#e0b878]/20">LV. {sawmill.level < 10 ? `0${sawmill.level}` : sawmill.level}</span>
                      </div>
                      <p className="text-base sm:text-lg opacity-80 mb-3">
                        降低 2 木頭 → 1 木板的加工耗時。耗時:{' '}
                        {sawmillSpeedMs}ms
                        {sawmillSpeedMs > BALANCE.minSawmillTimeMs ? ` → ${nextSawmillSpeedMs}ms` : ' (已達最快)'}
                      </p>
                      <button
                        disabled={money < sawmillCost || sawmillSpeedMs <= BALANCE.minSawmillTimeMs}
                        onClick={buyMachineUpgrade}
                        className={`w-full py-3 rounded-lg font-black text-lg sm:text-xl shadow-inner transition-all duration-150
                          ${sawmillSpeedMs <= BALANCE.minSawmillTimeMs
                            ? 'bg-[#e0b878] text-black font-extrabold opacity-50 cursor-not-allowed'
                            : money >= sawmillCost
                              ? 'bg-[#e0b878] text-black hover:bg-white active:scale-[0.99] cursor-pointer'
                              : 'bg-zinc-850 text-zinc-500 border border-zinc-700/50 cursor-not-allowed'
                          }`}
                      >
                        {sawmillSpeedMs <= BALANCE.minSawmillTimeMs ? 'MAX LEVEL' : `UPGRADE - ${formatCurrency(sawmillCost)}`}
                      </button>
                    </div>

                    {/* Card 2.5: Forest Area Expansion */}
                    <div className="bg-black/40 border border-[#32453a] rounded-xl p-4 hover:border-emerald-500/50 transition-colors">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-1.5">
                          <span className="text-2xl">🌲</span>
                          <h3 className="font-black text-white text-xl sm:text-2xl">林區面積擴張</h3>
                        </div>
                        <span className={`text-lg font-mono font-black px-2.5 py-1 rounded border ${
                          forestExpanded 
                            ? 'text-[#7bd88f] bg-[#7bd88f]/10 border-[#7bd88f]/20' 
                            : 'text-yellow-400 bg-yellow-950/40 border-yellow-800/20'
                        }`}>
                          {forestExpanded ? 'MAX LEVEL' : 'LOCKED'}
                        </span>
                      </div>
                      <p className="text-base sm:text-lg opacity-80 mb-3">
                        擴墾增加林區邊界：樹木上限翻倍 (12 → 24 棵 overlapping 森林)，且林木重生速度提升 2 倍！
                      </p>
                      <button
                        disabled={forestExpanded || money < 1000}
                        onClick={buyForestExpansion}
                        className={`w-full py-3 rounded-lg font-black text-lg sm:text-xl shadow-inner transition-all duration-150
                          ${forestExpanded
                            ? 'bg-emerald-900/40 text-emerald-300 font-extrabold cursor-not-allowed border border-emerald-800/40'
                            : money >= 1000
                              ? 'bg-[#7bd88f] text-black hover:bg-white active:scale-[0.99] cursor-pointer'
                              : 'bg-zinc-850 text-zinc-500 border border-zinc-700/50 cursor-not-allowed'
                          }`}
                      >
                        {forestExpanded ? '已完成最大擴張 (MAX)' : 'EXPAND FOREST - $1,000'}
                      </button>
                    </div>

                    {/* Card 2.6: Gathering Tools Upgrade */}
                    <div className="bg-black/40 border border-[#32453a] rounded-xl p-4 hover:border-[#7bd88f]/50 transition-colors">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-1.5">
                          <span className="text-2xl">
                            {(player.toolsLevel || 1) === 1 && '🪓'}
                            {(player.toolsLevel || 1) === 2 && '🪓⚡'}
                            {(player.toolsLevel || 1) === 3 && '🔱'}
                            {(player.toolsLevel || 1) >= 4 && '🌌'}
                          </span>
                          <h3 className="font-black text-white text-xl sm:text-2xl">
                            {toolsNames[(player.toolsLevel || 1) - 1]}
                          </h3>
                        </div>
                        <span className="text-lg font-mono font-black text-[#7bd88f] bg-[#7bd88f]/10 px-2.5 py-1 rounded border border-[#7bd88f]/20">LV. {player.toolsLevel || 1}</span>
                      </div>
                      <div className="text-base sm:text-lg opacity-80 mb-3">
                        <p>{toolsDescs[(player.toolsLevel || 1) - 1]}</p>
                        {player.toolsLevel < 4 && (
                          <p className="mt-1 text-sm text-[#7bd88f] font-bold">下一級：{toolsNames[player.toolsLevel]}</p>
                        )}
                      </div>
                      <button
                        disabled={player.toolsLevel >= 4 || money < toolsCosts[player.toolsLevel]}
                        onClick={buyToolsUpgrade}
                        className={`w-full py-3 rounded-lg font-black text-lg sm:text-xl shadow-inner transition-all duration-150
                          ${player.toolsLevel >= 4
                            ? 'bg-[#7bd88f]/20 text-[#7bd88f]/60 font-extrabold cursor-not-allowed border border-[#7bd88f]/10'
                            : money >= toolsCosts[player.toolsLevel]
                              ? 'bg-[#7bd88f] text-black hover:bg-white active:scale-[0.99] cursor-pointer'
                              : 'bg-zinc-850 text-zinc-500 border border-zinc-700/50 cursor-not-allowed'
                          }`}
                      >
                        {player.toolsLevel >= 4 
                          ? '已達神級巔峰 (MAX)' 
                          : `UPGRADE - $${toolsCosts[player.toolsLevel]}`
                        }
                      </button>
                    </div>

                    {/* Card 3: Crate Production Area Unlock */}
                    {!crateMachine.unlocked && (
                      <div className="bg-black/40 border border-[#32453a] rounded-xl p-4 hover:border-[#c08a4a]/50 transition-colors">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-1.5">
                            <span className="text-2xl">📦</span>
                            <h3 className="font-black text-orange-200 text-xl sm:text-2xl">解鎖裝箱廠</h3>
                          </div>
                          <span className="text-lg font-mono font-black text-orange-400 bg-orange-950/40 px-2.5 py-1 rounded border border-orange-800/20">LOCKED</span>
                        </div>
                        <p className="text-base sm:text-lg opacity-80 mb-3">開闢裝箱機：將 1 木板 → 1 木箱，並以高達 $18 售出！</p>
                        <button
                          disabled={money < BALANCE.crateUnlockCost}
                          onClick={unlockCrateMachine}
                          className={`w-full h-14 bg-gradient-to-br from-[#b5763c] to-[#c08a4a] text-black font-black rounded-lg shadow-inner flex items-center justify-center gap-2.5 transition-all duration-150 active:scale-[0.99] text-lg sm:text-xl
                            ${money >= BALANCE.crateUnlockCost ? 'hover:scale-[1.01] cursor-pointer' : 'opacity-40 cursor-not-allowed'}`}
                        >
                          <span>📦</span>
                          <span className="uppercase tracking-tighter">UNLOCK CRATE WORKSHOP</span>
                          <span className="bg-black/20 px-2 rounded">${BALANCE.crateUnlockCost}</span>
                        </button>
                      </div>
                    )}

                    {/* Card 3.5: Crate Machine Speed Upgrade */}
                    {crateMachine.unlocked && (
                      <div className="bg-black/40 border border-[#32453a] rounded-xl p-4 hover:border-orange-500/50 transition-colors">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-1.5">
                            <span className="text-2xl">⚙️📦</span>
                            <h3 className="font-black text-white text-xl sm:text-2xl">裝箱廠加工速度</h3>
                          </div>
                          <span className="text-lg font-mono font-black text-orange-400 bg-orange-950/40 px-2.5 py-1 rounded border border-orange-800/20">LV. {crateMachine.level < 10 ? `0${crateMachine.level}` : crateMachine.level}</span>
                        </div>
                        <p className="text-base sm:text-lg opacity-80 mb-3">
                          降低 1 木板 → 1 木箱的加工耗時。耗時:{' '}
                          {crateSpeedMs}ms
                          {crateSpeedMs > BALANCE.minCrateMachineTimeMs ? ` → ${nextCrateSpeedMs}ms` : ' (已達最快)'}
                        </p>
                        <button
                          disabled={money < crateCost || crateSpeedMs <= BALANCE.minCrateMachineTimeMs}
                          onClick={buyCrateMachineUpgrade}
                          className={`w-full py-3 rounded-lg font-black text-lg sm:text-xl shadow-inner transition-all duration-150
                            ${crateSpeedMs <= BALANCE.minCrateMachineTimeMs
                              ? 'bg-orange-900/40 text-orange-300 font-extrabold opacity-50 cursor-not-allowed'
                              : money >= crateCost
                                ? 'bg-orange-500 text-black hover:bg-orange-400 active:scale-[0.99] cursor-pointer'
                                : 'bg-zinc-850 text-zinc-500 border border-zinc-700/50 cursor-not-allowed'
                            }`}
                        >
                          {crateSpeedMs <= BALANCE.minCrateMachineTimeMs ? 'MAX LEVEL' : `UPGRADE - ${formatCurrency(crateCost)}`}
                        </button>
                      </div>
                    )}

                    {/* Card 3.6: Cow Pasture Speed Upgrade */}
                    <div className="bg-black/40 border border-[#32453a] rounded-xl p-4 hover:border-blue-500/50 transition-colors">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-1.5">
                          <span className="text-2xl">🐄⚡</span>
                          <h3 className="font-black text-white text-xl sm:text-2xl">牧牛場產奶速度</h3>
                        </div>
                        <span className="text-lg font-mono font-black text-blue-400 bg-blue-950/40 px-2.5 py-1 rounded border border-blue-800/20">LV. {cowPasture.level < 10 ? `0${cowPasture.level}` : cowPasture.level}</span>
                      </div>
                      <p className="text-base sm:text-lg opacity-80 mb-3">
                        降低 1 水分 → 1 牛奶的加工耗時。耗時:{' '}
                        {cowSpeedMs}ms
                        {cowSpeedMs > BALANCE.minCowPastureTimeMs ? ` → ${nextCowSpeedMs}ms` : ' (已達最快)'}
                      </p>
                      <button
                        disabled={money < cowCost || cowSpeedMs <= BALANCE.minCowPastureTimeMs}
                        onClick={buyCowPastureUpgrade}
                        className={`w-full py-3 rounded-lg font-black text-lg sm:text-xl shadow-inner transition-all duration-150
                          ${cowSpeedMs <= BALANCE.minCowPastureTimeMs
                            ? 'bg-blue-900/40 text-blue-300 font-extrabold opacity-50 cursor-not-allowed'
                            : money >= cowCost
                              ? 'bg-blue-500 text-black hover:bg-blue-400 active:scale-[0.99] cursor-pointer'
                              : 'bg-zinc-850 text-zinc-500 border border-zinc-700/50 cursor-not-allowed'
                          }`}
                      >
                        {cowSpeedMs <= BALANCE.minCowPastureTimeMs ? 'MAX LEVEL' : `UPGRADE - ${formatCurrency(cowCost)}`}
                      </button>
                    </div>

                    {/* Card 3.7: Jam Factory Speed Upgrade */}
                    {jamFactory.unlocked && (
                      <div className="bg-black/40 border border-[#32453a] rounded-xl p-4 hover:border-rose-500/50 transition-colors">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-1.5">
                            <span className="text-2xl">🍯⚡</span>
                            <h3 className="font-black text-white text-xl sm:text-2xl">果醬工廠製作速度</h3>
                          </div>
                          <span className="text-lg font-mono font-black text-rose-400 bg-rose-950/40 px-2.5 py-1 rounded border border-rose-800/20">LV. {jamFactory.level < 10 ? `0${jamFactory.level}` : jamFactory.level}</span>
                        </div>
                        <p className="text-base sm:text-lg opacity-80 mb-3">
                          降低果醬製作耗時。耗時:{' '}
                          {jamSpeedMs}ms
                          {jamSpeedMs > BALANCE.minJamFactoryTimeMs ? ` → ${nextJamSpeedMs}ms` : ' (已達最快)'}
                        </p>
                        <button
                          disabled={money < jamCost || jamSpeedMs <= BALANCE.minJamFactoryTimeMs}
                          onClick={buyJamFactoryUpgrade}
                          className={`w-full py-3 rounded-lg font-black text-lg sm:text-xl shadow-inner transition-all duration-150
                            ${jamSpeedMs <= BALANCE.minJamFactoryTimeMs
                              ? 'bg-rose-900/40 text-rose-300 font-extrabold opacity-50 cursor-not-allowed'
                              : money >= jamCost
                                ? 'bg-rose-500 text-black hover:bg-rose-400 active:scale-[0.99] cursor-pointer'
                                : 'bg-zinc-850 text-zinc-500 border border-zinc-700/50 cursor-not-allowed'
                            }`}
                        >
                          {jamSpeedMs <= BALANCE.minJamFactoryTimeMs ? 'MAX LEVEL' : `UPGRADE - ${formatCurrency(jamCost)}`}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* TAB: WORKERS */}
              {activeTab === 'workers' && (
                <div className="space-y-4 pt-1">
                  <p className="text-lg text-slate-300 bg-black/25 border border-[#32453a] p-4 rounded-xl leading-relaxed">
                    💡 <strong>招募自動化工人</strong>：工人會在林木區、鋸木廠、裝箱廠與販售站之間勤勞搬運，讓你的工廠即使在閒置時也能持續賺取高額財富！
                  </p>

                  {/* Worker Row 1: Harvest */}
                  <div className="bg-black/40 border border-[#32453a] rounded-xl p-4 hover:border-[#7bd88f]/50 transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-2xl">🌲👷</span>
                        <h4 className="font-black text-white text-xl sm:text-2xl">採伐工人 (Harvest Worker)</h4>
                      </div>
                      <span className="text-lg font-mono font-black text-[#7bd88f] bg-[#7bd88f]/10 px-2.5 py-1 rounded border border-[#7bd88f]/20">已雇用: {workers.harvest} 名</span>
                    </div>
                    <p className="text-base opacity-80 mb-3">負責採集林木，送往鋸木廠。自動投遞原料。</p>
                    <button
                      disabled={money < BALANCE.workerCosts.harvest}
                      onClick={() => hireWorker('harvest')}
                      className={`w-full py-3 border-2 font-black text-lg sm:text-xl rounded-lg transition-all duration-150
                        ${money >= BALANCE.workerCosts.harvest
                          ? 'border-[#7bd88f] text-[#7bd88f] hover:bg-[#7bd88f] hover:text-black cursor-pointer shadow-[0_0_15px_rgba(123,216,143,0.15)]'
                          : 'bg-zinc-850 border-zinc-700/50 text-zinc-500 cursor-not-allowed'
                        }`}
                    >
                      HIRE - {formatCurrency(BALANCE.workerCosts.harvest)}
                    </button>
                  </div>

                  {/* Worker Row 2: Process Carrier */}
                  <div className="bg-black/40 border border-[#32453a] rounded-xl p-4 hover:border-[#7bd88f]/50 transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-2xl">🪚🧑‍🔧</span>
                        <h4 className="font-black text-white text-xl sm:text-2xl">加工搬運工 (Plank Carrier)</h4>
                      </div>
                      <span className="text-lg font-mono font-black text-[#7bd88f] bg-[#7bd88f]/10 px-2.5 py-1 rounded border border-[#7bd88f]/20">已雇用: {workers.process} 名</span>
                    </div>
                    <p className="text-base opacity-80 mb-3">從鋸木廠取出木板送往裝箱廠。未解鎖或塞滿時直接送至販售站！</p>
                    <button
                      disabled={money < BALANCE.workerCosts.process}
                      onClick={() => hireWorker('process')}
                      className={`w-full py-3 border-2 font-black text-lg sm:text-xl rounded-lg transition-all duration-150
                        ${money >= BALANCE.workerCosts.process
                          ? 'border-[#7bd88f] text-[#7bd88f] hover:bg-[#7bd88f] hover:text-black cursor-pointer shadow-[0_0_15px_rgba(123,216,143,0.15)]'
                          : 'bg-zinc-850 border-zinc-700/50 text-zinc-500 cursor-not-allowed'
                        }`}
                    >
                      HIRE - {formatCurrency(BALANCE.workerCosts.process)}
                    </button>
                  </div>

                  {/* Worker Row 3: Sell */}
                  <div className="bg-black/40 border border-[#32453a] rounded-xl p-4 hover:border-[#7bd88f]/50 transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-2xl">🧱💼</span>
                        <h4 className="font-black text-white text-xl sm:text-2xl">板材經銷商 (Plank Seller)</h4>
                      </div>
                      <span className="text-lg font-mono font-black text-[#7bd88f] bg-[#7bd88f]/10 px-2.5 py-1 rounded border border-[#7bd88f]/20">已雇用: {workers.sell} 名</span>
                    </div>
                    <p className="text-base opacity-80 mb-3">自動將鋸木廠做好的木板直接送往販售站，每片 $6。</p>
                    <button
                      disabled={money < BALANCE.workerCosts.sell}
                      onClick={() => hireWorker('sell')}
                      className={`w-full py-3 border-2 font-black text-lg sm:text-xl rounded-lg transition-all duration-150
                        ${money >= BALANCE.workerCosts.sell
                          ? 'border-[#7bd88f] text-[#7bd88f] hover:bg-[#7bd88f] hover:text-black cursor-pointer shadow-[0_0_15px_rgba(123,216,143,0.15)]'
                          : 'bg-zinc-850 border-zinc-700/50 text-zinc-500 cursor-not-allowed'
                        }`}
                    >
                      HIRE - {formatCurrency(BALANCE.workerCosts.sell)}
                    </button>
                  </div>

                  {/* Worker Row 4: Crate */}
                  <div className="bg-black/40 border border-[#32453a] rounded-xl p-4 hover:border-[#7bd88f]/50 transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-2xl">📦👷</span>
                        <h4 className="font-black text-white text-xl sm:text-2xl">木箱銷售員 (Crate Seller)</h4>
                      </div>
                      <span className="text-lg font-mono font-black text-[#7bd88f] bg-[#7bd88f]/10 px-2.5 py-1 rounded border border-[#7bd88f]/20">已雇用: {workers.crate} 名</span>
                    </div>
                    <p className="text-base opacity-80 mb-3">負責自裝箱廠提取木箱，搬送至販售站直接賣出，每箱 $18！</p>
                    <button
                      disabled={money < BALANCE.workerCosts.crate || !crateMachine.unlocked}
                      onClick={() => hireWorker('crate')}
                      className={`w-full py-3 border-2 font-black text-lg sm:text-xl rounded-lg transition-all duration-150
                        ${!crateMachine.unlocked 
                          ? 'bg-zinc-900 border-zinc-850 text-zinc-650 cursor-not-allowed'
                          : money >= BALANCE.workerCosts.crate
                            ? 'border-[#7bd88f] text-[#7bd88f] hover:bg-[#7bd88f] hover:text-black cursor-pointer shadow-[0_0_15px_rgba(123,216,143,0.15)]'
                            : 'bg-zinc-850 border-zinc-700/50 text-zinc-500 cursor-not-allowed'
                        }`}
                    >
                      {!crateMachine.unlocked ? '未解鎖裝箱廠 (LOCKED)' : `HIRE - ${formatCurrency(BALANCE.workerCosts.crate)}`}
                    </button>
                  </div>

                  {/* Worker Row 5: Hunter */}
                  <div className="bg-black/40 border border-rose-900/50 rounded-xl p-4 hover:border-rose-500/50 transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-2xl">🦌👷</span>
                        <h4 className="font-black text-white text-xl sm:text-2xl">獵人 (Hunter)</h4>
                      </div>
                      <span className="text-lg font-mono font-black text-rose-400 bg-rose-950/40 px-2.5 py-1 rounded border border-rose-800/20">已雇用: {workers.hunter} 名</span>
                    </div>
                    <p className="text-base opacity-80 mb-3">在森林中狩獵鹿隻，收集肉塊送至販售站，每塊 $45。</p>
                    <button
                      disabled={money < BALANCE.workerCosts.hunter}
                      onClick={() => hireWorker('hunter')}
                      className={`w-full py-3 border-2 font-black text-lg sm:text-xl rounded-lg transition-all duration-150
                        ${money >= BALANCE.workerCosts.hunter
                          ? 'border-rose-500 text-rose-400 hover:bg-rose-500 hover:text-black cursor-pointer shadow-[0_0_15px_rgba(244,63,94,0.15)]'
                          : 'bg-zinc-850 border-zinc-700/50 text-zinc-500 cursor-not-allowed'
                        }`}
                    >
                      HIRE - {formatCurrency(BALANCE.workerCosts.hunter)}
                    </button>
                  </div>

                  {/* Worker Row 6: Gatherer */}
                  <div className="bg-black/40 border border-cyan-900/50 rounded-xl p-4 hover:border-cyan-500/50 transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-2xl">📦🔍</span>
                        <h4 className="font-black text-white text-xl sm:text-2xl">採集員 (Gatherer)</h4>
                      </div>
                      <span className="text-lg font-mono font-black text-cyan-400 bg-cyan-950/40 px-2.5 py-1 rounded border border-cyan-800/20">已雇用: {workers.gatherer} 名</span>
                    </div>
                    <p className="text-base opacity-80 mb-3">自動撿取地面散落的物品，投放到對應的加工站。</p>
                    <button
                      disabled={money < BALANCE.workerCosts.gatherer}
                      onClick={() => hireWorker('gatherer')}
                      className={`w-full py-3 border-2 font-black text-lg sm:text-xl rounded-lg transition-all duration-150
                        ${money >= BALANCE.workerCosts.gatherer
                          ? 'border-cyan-500 text-cyan-400 hover:bg-cyan-500 hover:text-black cursor-pointer shadow-[0_0_15px_rgba(34,211,238,0.15)]'
                          : 'bg-zinc-850 border-zinc-700/50 text-zinc-500 cursor-not-allowed'
                        }`}
                    >
                      HIRE - {formatCurrency(BALANCE.workerCosts.gatherer)}
                    </button>
                  </div>
                </div>
              )}

              {/* TAB: WORKER SPEED UPGRADE */}
              {activeTab === 'workerSpeed' && (
                <div className="space-y-4 pt-1">
                  <p className="text-lg text-slate-300 bg-black/25 border border-[#32453a] p-4 rounded-xl leading-relaxed">
                    💡 <strong>工人加速系統</strong>：提升所有工人的移動速度，讓自動化流程更加高效！起始 1.5x，最高 3x。
                  </p>

                  <div className="bg-black/40 border border-purple-900/50 rounded-xl p-4 hover:border-purple-500/50 transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-2xl">⚡🏃</span>
                        <h3 className="font-black text-white text-xl sm:text-2xl">工人移動速度</h3>
                      </div>
                      <span className="text-lg font-mono font-black text-purple-400 bg-purple-950/40 px-2.5 py-1 rounded border border-purple-800/20">LV. {workerSpeedLevel}</span>
                    </div>
                    <p className="text-base sm:text-lg opacity-80 mb-3">
                      當前速度: <span className="text-purple-400 font-bold">{(1 + (workerSpeedLevel - 1) * 0.5).toFixed(1)}x</span>
                      {workerSpeedLevel < 5 && (
                        <span className="text-slate-400"> → <span className="text-purple-300 font-bold">{(1 + workerSpeedLevel * 0.5).toFixed(1)}x</span></span>
                      )}
                      {workerSpeedLevel >= 5 && <span className="text-green-400 ml-2">(已達上限)</span>}
                    </p>
                    <div className="w-full bg-purple-900/30 rounded-full h-3 mb-3 overflow-hidden">
                      <div 
                        className="h-full bg-purple-500 transition-all duration-300"
                        style={{ width: `${((workerSpeedLevel - 1) / 4) * 100}%` }}
                      />
                    </div>
                    <button
                      disabled={workerSpeedLevel >= 5 || money < Math.round(BALANCE.workers.speedUpgradeBaseCost * Math.pow(BALANCE.workers.speedUpgradeGrowth, workerSpeedLevel - 1))}
                      onClick={buyWorkerSpeedUpgrade}
                      className={`w-full py-3 rounded-lg font-black text-lg sm:text-xl shadow-inner transition-all duration-150
                        ${workerSpeedLevel >= 5
                          ? 'bg-purple-900/40 text-purple-300 font-extrabold opacity-50 cursor-not-allowed'
                          : money >= Math.round(BALANCE.workers.speedUpgradeBaseCost * Math.pow(BALANCE.workers.speedUpgradeGrowth, workerSpeedLevel - 1))
                            ? 'bg-purple-500 text-white hover:bg-purple-400 active:scale-[0.99] cursor-pointer'
                            : 'bg-zinc-850 text-zinc-500 border border-zinc-700/50 cursor-not-allowed'
                        }`}
                    >
                      {workerSpeedLevel >= 5 
                        ? '已達最大速度 (MAX)' 
                        : `升級速度 - ${formatCurrency(Math.round(BALANCE.workers.speedUpgradeBaseCost * Math.pow(BALANCE.workers.speedUpgradeGrowth, workerSpeedLevel - 1)))}`
                      }
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* =======================================================
              VIEW: GAME STATISTICS (STATS OVERLAY)
              ======================================================= */}
          {activeModal === 'stats' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-300 bg-black/25 border border-[#32453a] p-3 rounded-xl leading-relaxed">
                🏆 <strong>工坊成就統計表</strong>：這裡記錄了你的林業帝國的所有核心指標與累積成果，透過解鎖自動化擴張這項統計吧！
              </p>

              <div className="grid grid-cols-2 gap-3.5 font-mono">
                {/* Stat block 1 */}
                <div className="bg-black/40 border border-[#32453a] p-4 rounded-xl text-center">
                  <span className="text-2xl">🪵</span>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider font-sans mt-1">累計採伐木頭</p>
                  <h5 className="text-lg font-bold text-[#7bd88f] mt-0.5">{formatNumber(stats.totalWoodHarvested)} 根</h5>
                </div>

                {/* Stat block 2 */}
                <div className="bg-black/40 border border-[#32453a] p-4 rounded-xl text-center">
                  <span className="text-2xl">🧱</span>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider font-sans mt-1">累計生產木板</p>
                  <h5 className="text-lg font-bold text-[#e0b878] mt-0.5">{formatNumber(stats.totalPlanksProduced)} 片</h5>
                </div>

                {/* Stat block 3 */}
                <div className="bg-black/40 border border-[#32453a] p-4 rounded-xl text-center">
                  <span className="text-2xl">📦</span>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider font-sans mt-1">累計裝配木箱</p>
                  <h5 className="text-lg font-bold text-[#c08a4a] mt-0.5">{formatNumber(stats.totalCratesProduced)} 箱</h5>
                </div>

                {/* Stat block 4 */}
                <div className="bg-[#1f2a24] border border-[#32453a] p-4 rounded-xl text-center">
                  <span className="text-2xl">💵</span>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider font-sans mt-1">累計賺取金錢</p>
                  <h5 className="text-lg font-bold text-[#7bd88f] mt-0.5">{formatCurrency(stats.totalMoneyEarned)}</h5>
                </div>
              </div>

              {/* Workforce status table */}
              <div className="bg-black/40 border border-[#32453a] p-4 rounded-xl space-y-2">
                <h4 className="text-xs font-bold text-[#7bd88f] border-b border-[#32453a] pb-1 font-sans">當前自動化勞動力</h4>
                <div className="grid grid-cols-4 gap-2 font-mono text-[10px] sm:text-xs text-center text-slate-300">
                  <div className="bg-[#1a231e]/70 p-2.5 rounded border border-[#32453a]/40">
                    <span className="block text-base">🌲👷</span>
                    <span className="text-slate-400 block mt-0.5 text-[9px] sm:text-[10px] font-sans">伐木工</span>
                    <span className="font-bold text-[#7bd88f]">{workers.harvest} 名</span>
                  </div>
                  <div className="bg-[#1a231e]/70 p-2.5 rounded border border-[#32453a]/40">
                    <span className="block text-base">🪚🧑‍🔧</span>
                    <span className="text-slate-400 block mt-0.5 text-[9px] sm:text-[10px] font-sans">搬運工</span>
                    <span className="font-bold text-[#7bd88f]">{workers.process} 名</span>
                  </div>
                  <div className="bg-[#1a231e]/70 p-2.5 rounded border border-[#32453a]/40">
                    <span className="block text-base">🧱💼</span>
                    <span className="text-slate-400 block mt-0.5 text-[9px] sm:text-[10px] font-sans">板商</span>
                    <span className="font-bold text-[#7bd88f]">{workers.sell} 名</span>
                  </div>
                  <div className="bg-[#1a231e]/70 p-2.5 rounded border border-[#32453a]/40">
                    <span className="block text-base">📦👷</span>
                    <span className="text-slate-400 block mt-0.5 text-[9px] sm:text-[10px] font-sans">箱商</span>
                    <span className="font-bold text-[#7bd88f]">{workers.crate} 名</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =======================================================
              VIEW: PLAYER OUTFIT CUSTOMIZATION PANEL
              ======================================================= */}
          {(activeModal === 'outfit' || activeModal === 'dressingRoom') && (
            <div className="space-y-4 text-xs sm:text-sm">
              {/* Header preview & Live Character Sprite */}
              <div className="bg-[#1f2a24] p-4 rounded-2xl border border-[#32453a] flex items-center justify-between gap-4 shadow-lg">
                <div className="flex items-center gap-3.5">
                  <div className="w-16 h-16 bg-black/50 rounded-2xl border-2 border-[#7bd88f]/40 flex items-center justify-center shadow-inner relative overflow-hidden">
                    <PixelArtSprite
                      facing="down"
                      isMoving={true}
                      isInteracting={false}
                      type="player"
                      size={52}
                      toolsLevel={player.toolsLevel}
                      outfit={player.outfit}
                    />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-[#7bd88f] text-base sm:text-lg flex items-center gap-1.5">
                      👕 更衣試衣間 (Dressing Room)
                    </h3>
                    <p className="text-slate-400 text-xs mt-0.5">點擊下方色塊自訂造型，左側即時預覽外觀動態！</p>
                  </div>
                </div>

                {/* Preset Outfit Quick Switch Buttons */}
                <div className="hidden sm:flex flex-col gap-1.5 shrink-0">
                  <span className="text-[10px] text-amber-400 font-bold tracking-wider uppercase">快速風格預設</span>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => useGameStore.getState().updateOutfit({ shirtColor: '#dc2626', overallsColor: '#1e3a8a', hatColor: '#451a03', skinColor: '#fed7aa' })}
                      className="px-2 py-1 bg-red-950/70 border border-red-800/40 rounded text-[10px] text-red-300 font-bold hover:bg-red-900 transition cursor-pointer"
                      title="經典伐木工"
                    >
                      🌲 伐木
                    </button>
                    <button
                      onClick={() => useGameStore.getState().updateOutfit({ shirtColor: '#2563eb', overallsColor: '#18181b', hatColor: '#f59e0b', skinColor: '#fed7aa' })}
                      className="px-2 py-1 bg-blue-950/70 border border-blue-800/40 rounded text-[10px] text-blue-300 font-bold hover:bg-blue-900 transition cursor-pointer"
                      title="皇家工程師"
                    >
                      🏰 皇家
                    </button>
                    <button
                      onClick={() => useGameStore.getState().updateOutfit({ shirtColor: '#ea580c', overallsColor: '#4c1d95', hatColor: '#e11d48', skinColor: '#fde047' })}
                      className="px-2 py-1 bg-orange-950/70 border border-orange-800/40 rounded text-[10px] text-orange-300 font-bold hover:bg-orange-900 transition cursor-pointer"
                      title="霓虹酷炫工裝"
                    >
                      ⚡ 霓虹
                    </button>
                    <button
                      onClick={() => useGameStore.getState().updateOutfit({ shirtColor: '#16a34a', overallsColor: '#374151', hatColor: '#0f172a', skinColor: '#fed7aa' })}
                      className="px-2 py-1 bg-emerald-950/70 border border-emerald-800/40 rounded text-[10px] text-emerald-300 font-bold hover:bg-emerald-900 transition cursor-pointer"
                      title="金融木業大亨"
                    >
                      👑 大亨
                    </button>
                  </div>
                </div>
              </div>

              {/* Outfit Controls Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Shirt Color */}
                <div className="bg-[#101b14] p-3.5 rounded-xl border border-[#32453a] space-y-2">
                  <span className="font-bold text-amber-300 block text-xs">👔 上衣襯衫顏色</span>
                  <div className="flex items-center gap-2">
                    {['#dc2626', '#2563eb', '#16a34a', '#d97706', '#9333ea', '#ea580c', '#ec4899', '#0284c7'].map((c) => (
                      <button
                        key={c}
                        onClick={() => useGameStore.getState().updateOutfit({ shirtColor: c })}
                        className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform hover:scale-110 ${
                          player.outfit?.shirtColor === c ? 'border-white scale-110 shadow-[0_0_10px_rgba(255,255,255,0.8)]' : 'border-transparent opacity-80'
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>

                {/* Overalls / Jeans Color */}
                <div className="bg-[#101b14] p-3.5 rounded-xl border border-[#32453a] space-y-2">
                  <span className="font-bold text-amber-300 block text-xs">👖 工裝褲/牛仔褲顏色</span>
                  <div className="flex items-center gap-2">
                    {['#1e3a8a', '#18181b', '#451a03', '#164e63', '#4c1d95', '#374151', '#854d0e', '#334155'].map((c) => (
                      <button
                        key={c}
                        onClick={() => useGameStore.getState().updateOutfit({ overallsColor: c })}
                        className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform hover:scale-110 ${
                          player.outfit?.overallsColor === c ? 'border-white scale-110 shadow-[0_0_10px_rgba(255,255,255,0.8)]' : 'border-transparent opacity-80'
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>

                {/* Hat Color */}
                <div className="bg-[#101b14] p-3.5 rounded-xl border border-[#32453a] space-y-2">
                  <span className="font-bold text-amber-300 block text-xs">🧢 帽子頭飾風格</span>
                  <div className="flex items-center gap-2">
                    {['#451a03', '#f59e0b', '#0f172a', '#b91c1c', '#047857', '#e11d48', '#7c3aed', '#15803d'].map((c) => (
                      <button
                        key={c}
                        onClick={() => useGameStore.getState().updateOutfit({ hatColor: c })}
                        className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform hover:scale-110 ${
                          player.outfit?.hatColor === c ? 'border-white scale-110 shadow-[0_0_10px_rgba(255,255,255,0.8)]' : 'border-transparent opacity-80'
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>

                {/* Skin Tone Color */}
                <div className="bg-[#101b14] p-3.5 rounded-xl border border-[#32453a] space-y-2">
                  <span className="font-bold text-amber-300 block text-xs">🧑 膚色選單</span>
                  <div className="flex items-center gap-2">
                    {['#fed7aa', '#fde047', '#d97706', '#78350f', '#451a03', '#faf5ff', '#f0fdf4', '#fef2f2'].map((c) => (
                      <button
                        key={c}
                        onClick={() => useGameStore.getState().updateOutfit({ skinColor: c })}
                        className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform hover:scale-110 ${
                          player.outfit?.skinColor === c ? 'border-white scale-110 shadow-[0_0_10px_rgba(255,255,255,0.8)]' : 'border-transparent opacity-80'
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =======================================================
              VIEW: HELP & GUIDEBOOK (INSTRUCTIONS)
              ======================================================= */}
          {activeModal === 'instructions' && (
            <div className="space-y-4 text-xs sm:text-sm text-slate-300">
              <div className="space-y-2">
                <h3 className="font-bold text-[#7bd88f] text-sm border-b border-[#32453a] pb-1.5">🪵 關於《木材工坊 Tycoon》</h3>
                <p className="leading-relaxed">
                  這是一款休閒模擬經營與自動化排程小遊戲。玩家將扮演一名白手起家的木材老闆，操作角色砍伐林木，將木頭送進鋸木廠做成板材出售，逐步建立屬於你的自動化木業帝國！
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="font-bold text-[#7bd88f] text-sm border-b border-[#32453a] pb-1.5">🎮 操作指南</h3>
                <table className="w-full text-left border-collapse border border-[#32453a]">
                  <thead>
                    <tr className="bg-[#1f2a24] font-sans text-white">
                      <th className="p-2.5 border border-[#32453a] font-bold text-[#e0b878]">鍵位</th>
                      <th className="p-2.5 border border-[#32453a] font-bold">動作</th>
                    </tr>
                  </thead>
                  <tbody className="font-mono text-[11px] sm:text-xs">
                    <tr>
                      <td className="p-2 border border-[#32453a] text-[#7bd88f] font-bold">W, A, S, D / 方向鍵</td>
                      <td className="p-2 border border-[#32453a] text-slate-300 font-sans">上下左右移動玩家角色</td>
                    </tr>
                    <tr>
                      <td className="p-2 border border-[#32453a] text-[#7bd88f] font-bold">E / Space / Enter</td>
                      <td className="p-2 border border-[#32453a] text-slate-300 font-sans">與鄰近站點互動（開闢升級、開啟招募）</td>
                    </tr>
                    <tr>
                      <td className="p-2 border border-[#32453a] text-[#7bd88f] font-bold">滑鼠左鍵點擊</td>
                      <td className="p-2 border border-[#32453a] text-slate-300 font-sans">點擊站點可作為鍵盤操作的替代方案</td>
                    </tr>
                    <tr>
                      <td className="p-2 border border-[#32453a] text-[#7bd88f] font-bold">觸控 / 滑鼠拖曳</td>
                      <td className="p-2 border border-[#32453a] text-slate-300 font-sans">在畫面上拖曳可顯示虛擬搖桿，替代鍵盤移動</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="space-y-2">
                <h3 className="font-bold text-[#7bd88f] text-sm border-b border-[#32453a] pb-1.5">⚡ 核心生產鏈機制</h3>
                <ul className="list-disc pl-5 space-y-1.5 leading-relaxed text-slate-300">
                  <li><strong>第一階段</strong>：在林木區採集木頭，背回鋸木廠（站在其上會自動投入木頭並在加工完成後提取木板）。</li>
                  <li><strong>第二階段</strong>：將木板帶往販售站賣出，每片可換得 <strong>$6</strong>。</li>
                  <li><strong>升級策略</strong>：利用賺得的錢升級<strong>背包容量</strong>與機器<strong>加工速度</strong>，極大化單人搬運效率！</li>
                  <li><strong>自動化第三階段（極致擴張）</strong>：累積 $500 解鎖<strong>裝箱廠</strong>。可以將 1 片木板加工成 1 個木箱，在販售站獲得高達 <strong>$18</strong> 的三倍收入！</li>
                  <li><strong>全自動流派</strong>：招募自動化工人！解鎖不同層次的工人來打通「砍木 → 鋸木 → 裝箱 → 販賣」的完整闭环，不用動手指金幣也會源源不斷地入帳！</li>
                </ul>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="bg-[#101b14] px-6 py-4 border-t border-[#32453a] flex justify-end shrink-0">
          <button
            onClick={handleClose}
            className="px-6 py-2.5 rounded-xl bg-[#7bd88f] hover:bg-[#9cfcb0] text-black font-extrabold text-xs sm:text-sm transition-all duration-150 cursor-pointer shadow"
          >
            確定 (Okay)
          </button>
        </div>

      </div>
    </div>
  );
}
