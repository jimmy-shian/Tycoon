import React from 'react';
import { BookOpen, X, Coins, Scale, Lock } from 'lucide-react';
import { useGameStore } from '../../state/gameStore';
import { FISH_SPECIES } from '../../config/fishingConfig';

export const EncyclopediaModal: React.FC = () => {
  const { gold, unlockedFish, unlockFishSpecies, setActiveModal } = useGameStore();

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-purple-500/40 rounded-3xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-3">
            <BookOpen size={28} className="text-purple-400" aria-hidden="true" />
            <div>
              <h2 className="text-xl font-black text-purple-400">海洋生物大圖鑑 (Sea Encyclopedia)</h2>
              <p className="text-xs text-slate-400">探索與解鎖全新深海物種，解鎖後即可在海洋中釣獲！</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-amber-300 font-bold text-sm flex items-center gap-1.5">
              <Coins size={14} aria-hidden="true" />{gold.toLocaleString()} 金幣
            </span>
            <button
              onClick={() => setActiveModal(null)}
              aria-label="關閉"
              className="text-slate-400 hover:text-white p-1"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Species Grid */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {FISH_SPECIES.map((fish) => {
              const isUnlocked = unlockedFish.includes(fish.id);
              const canAfford = gold >= fish.unlockCost;

              return (
                <div
                  key={fish.id}
                  className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                    isUnlocked
                      ? 'border-purple-500/40 bg-purple-950/20'
                      : 'border-slate-800 bg-slate-950/60 opacity-85'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-4xl filter drop-shadow-md" aria-hidden="true">
                        {isUnlocked ? fish.icon : <Lock size={36} className="text-slate-600" />}
                      </span>
                      <span
                        className="text-[10px] uppercase font-black px-2 py-0.5 rounded-full border"
                        style={{ color: fish.color, borderColor: `${fish.color}66` }}
                      >
                        {fish.rarity}
                      </span>
                    </div>

                    <h3 className="font-bold text-base text-white">
                      {isUnlocked ? fish.name : '神秘未解鎖物種'}
                    </h3>

                    {isUnlocked ? (
                      <>
                        <p className="text-xs text-slate-400 my-2">{fish.description}</p>
                        <div className="text-xs font-semibold space-y-1 mb-3 text-purple-300">
                          <div className="flex items-center gap-1.5"><Coins size={12} aria-hidden="true" />基礎價值 ${fish.basePrice}</div>
                          <div className="flex items-center gap-1.5"><Scale size={12} aria-hidden="true" />體重 {fish.minWeight}kg ~ {fish.maxWeight}kg</div>
                        </div>
                      </>
                    ) : (
                      <p className="text-xs text-slate-500 my-3">
                        潛伏於更深海域的物種，解鎖後即可在釣魚時遭遇。
                      </p>
                    )}
                  </div>

                  {!isUnlocked && (
                    <button
                      onClick={() => unlockFishSpecies(fish.id)}
                      disabled={!canAfford}
                      className={`w-full py-2.5 rounded-xl font-bold text-xs transition-all ${
                        canAfford
                          ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-950'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      解鎖物種 (${fish.unlockCost.toLocaleString()})
                    </button>
                  )}

                  {isUnlocked && (
                    <div className="bg-emerald-950/40 text-emerald-300 text-center text-xs py-1.5 rounded-xl border border-emerald-500/30 font-bold">
                      ✓ 已解鎖於海洋棲息
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
