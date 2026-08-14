import React, { useState } from 'react';
import { Store, Coins, X, Fish, Worm, Bot, Zap, Sparkles, Star } from 'lucide-react';
import { useGameStore } from '../../state/gameStore';
import { ROD_UPGRADES, BAIT_ITEMS } from '../../config/fishingConfig';

export const OceanShopModal: React.FC = () => {
  const {
    gold,
    currentRodId,
    currentBaitId,
    autoFisherLevel,
    upgradeRod,
    selectBait,
    upgradeAutoFisher,
    setActiveModal
  } = useGameStore();

  const [activeTab, setActiveTab] = useState<'rod' | 'bait' | 'assistant'>('rod');

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-cyan-500/40 rounded-3xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-3">
            <Store size={28} className="text-cyan-400" aria-hidden="true" />
            <div>
              <h2 className="text-xl font-black text-cyan-400">漁具與助手商店</h2>
              <p className="text-xs text-slate-400">升級強韌釣竿、替換高級釣餌與聘請自動漁夫助手</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-amber-400 font-extrabold text-lg flex items-center gap-1.5">
              <Coins size={16} aria-hidden="true" />${gold.toLocaleString()}
            </span>
            <button
              onClick={() => setActiveModal(null)}
              aria-label="關閉"
              className="text-slate-400 hover:text-white text-2xl font-bold p-1"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 bg-slate-950/40 p-2 gap-2">
          <button
            onClick={() => setActiveTab('rod')}
            data-active={activeTab === 'rod'}
            className="hud-tab flex-1 justify-center"
          >
            <Fish size={16} aria-hidden="true" /> 升級釣竿
          </button>
          <button
            onClick={() => setActiveTab('bait')}
            data-active={activeTab === 'bait'}
            className="hud-tab flex-1 justify-center"
          >
            <Worm size={16} aria-hidden="true" /> 選擇釣餌
          </button>
          <button
            onClick={() => setActiveTab('assistant')}
            data-active={activeTab === 'assistant'}
            className="hud-tab flex-1 justify-center"
          >
            <Bot size={16} aria-hidden="true" /> 自動漁夫
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          {activeTab === 'rod' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {ROD_UPGRADES.map((rod) => {
                const isEquipped = currentRodId === rod.id;
                const canAfford = gold >= rod.price;

                return (
                  <div
                    key={rod.id}
                    className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                      isEquipped
                        ? 'border-cyan-400 bg-cyan-950/30'
                        : 'border-slate-800 bg-slate-950/50 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-3xl" aria-hidden="true">{rod.icon}</span>
                        {isEquipped && (
                          <span className="bg-cyan-500/20 text-cyan-300 text-xs px-2.5 py-1 rounded-full border border-cyan-500/40 font-bold">
                            使用中
                          </span>
                        )}
                      </div>
                      <h3 className="font-bold text-base text-white">{rod.name}</h3>
                      <p className="text-xs text-slate-400 my-2">{rod.description}</p>
                      <div className="text-xs text-cyan-300 font-semibold space-y-1 mb-3">
                        <div className="flex items-center gap-1.5"><Zap size={12} aria-hidden="true" />收線速度：+{Math.round((rod.reelSpeedMultiplier - 1) * 100)}%</div>
                        <div className="flex items-center gap-1.5"><Sparkles size={12} aria-hidden="true" />雙雙連釣機率：{Math.round(rod.doubleCatchChance * 100)}%</div>
                      </div>
                    </div>

                    {!isEquipped && (
                      <button
                        onClick={() => upgradeRod(rod.id)}
                        disabled={!canAfford}
                        className={`w-full py-2.5 rounded-xl font-bold text-sm transition-all ${
                          canAfford
                            ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-md'
                            : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        購買升級 (${rod.price})
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'bait' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {BAIT_ITEMS.map((bait) => {
                const isSelected = currentBaitId === bait.id;

                return (
                  <div
                    key={bait.id}
                    className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'border-amber-400 bg-amber-950/30'
                        : 'border-slate-800 bg-slate-950/50 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-3xl" aria-hidden="true">{bait.icon}</span>
                        {isSelected && (
                          <span className="bg-amber-500/20 text-amber-300 text-xs px-2.5 py-1 rounded-full border border-amber-500/40 font-bold">
                            裝備中
                          </span>
                        )}
                      </div>
                      <h3 className="font-bold text-base text-white">{bait.name}</h3>
                      <p className="text-xs text-slate-400 my-2">{bait.description}</p>
                      <div className="text-xs text-amber-300 font-semibold space-y-1 mb-3">
                        <div className="flex items-center gap-1.5"><Zap size={12} aria-hidden="true" />咬鉤速度：x{bait.biteSpeedMultiplier}</div>
                        <div className="flex items-center gap-1.5"><Star size={12} aria-hidden="true" />稀有魚加成：+{Math.round(bait.rareChanceBonus * 100)}%</div>
                      </div>
                    </div>

                    {!isSelected && (
                      <button
                        onClick={() => selectBait(bait.id)}
                        className="w-full py-2.5 rounded-xl font-bold text-sm bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md transition-all"
                      >
                        切換裝備此釣餌
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'assistant' && (
            <div className="p-6 rounded-2xl border border-slate-800 bg-slate-950/50 text-center space-y-4">
              <Bot size={56} className="text-emerald-400 inline-block" aria-hidden="true" />
              <h3 className="text-xl font-bold text-emerald-400">自動漁夫助理 (Auto Fisher Assistant)</h3>
              <p className="text-sm text-slate-300 max-w-md mx-auto">
                僱用自動漁夫助手，即使您在瀏覽商店或休息時，也會自動在背景幫您捕獲已解鎖的海洋生物！
              </p>
              <div className="bg-slate-900 p-4 rounded-xl inline-block border border-slate-800 text-emerald-300 font-bold">
                當前等級：Level {autoFisherLevel} (自動捕魚效率 +{autoFisherLevel * 50}%)
              </div>

              <div className="pt-2">
                <button
                  onClick={upgradeAutoFisher}
                  disabled={gold < (autoFisherLevel + 1) * 800}
                  className={`px-8 py-3 rounded-2xl font-bold text-base transition-all ${
                    gold >= (autoFisherLevel + 1) * 800
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-xl shadow-emerald-950'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  升級助手 Level {autoFisherLevel + 1} (${(autoFisherLevel + 1) * 800})
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
