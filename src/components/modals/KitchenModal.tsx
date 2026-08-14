import React from 'react';
import { ChefHat, X, Sparkles, Fish } from 'lucide-react';
import { useGameStore } from '../../state/gameStore';
import { COOKING_RECIPES, FISH_SPECIES } from '../../config/fishingConfig';

export const KitchenModal: React.FC = () => {
  const { inventory, gold, cookRecipe, setActiveModal } = useGameStore();

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-amber-500/40 rounded-3xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-3">
            <ChefHat size={28} className="text-amber-400" aria-hidden="true" />
            <div>
              <h2 className="text-xl font-black text-amber-400">船上海鮮廚房 (Seafood Kitchen)</h2>
              <p className="text-xs text-slate-400">將捕獲的生鮮魚獲烹飪成頂級美饌，大幅提升售價並獲得強烈 Buff！</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-amber-300 font-bold text-sm">{gold.toLocaleString()} 金幣</span>
            <button
              onClick={() => setActiveModal(null)}
              aria-label="關閉"
              className="text-slate-400 hover:text-white p-1"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Recipes Grid */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {COOKING_RECIPES.map((recipe) => {
              let hasIngredients = true;
              const ingredientDetails = Object.entries(recipe.ingredients).map(([fishId, reqCount]) => {
                const fish = FISH_SPECIES.find((f) => f.id === fishId);
                const currentCount = inventory[fishId] || 0;
                if (currentCount < reqCount) hasIngredients = false;

                return {
                  name: fish ? fish.name : fishId,
                  icon: fish ? fish.icon : null,
                  current: currentCount,
                  required: reqCount
                };
              });

              return (
                <div
                  key={recipe.id}
                  className="p-5 rounded-2xl border border-slate-800 bg-slate-950/50 flex flex-col justify-between hover:border-amber-500/40 transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-3xl" aria-hidden="true">{recipe.icon}</span>
                      <span className="text-amber-400 font-extrabold text-sm">
                        售價: ${recipe.sellPrice.toLocaleString()}
                      </span>
                    </div>
                    <h3 className="font-bold text-base text-white">{recipe.name}</h3>
                    <p className="text-xs text-slate-400 my-2">{recipe.description}</p>

                    {/* Buff Tag */}
                    <div className="bg-amber-950/40 border border-amber-500/30 text-amber-300 text-xs px-3 py-1.5 rounded-xl mb-3 font-semibold flex items-center gap-1.5">
                      <Sparkles size={12} aria-hidden="true" />
                      <span>Buff：{recipe.buffDescription}</span>
                    </div>

                    {/* Ingredients List */}
                    <div className="space-y-1 mb-4">
                      <div className="text-[11px] text-slate-400 uppercase font-bold">需求食材：</div>
                      {ingredientDetails.map((ing, idx) => (
                        <div
                          key={idx}
                          className={`text-xs flex items-center justify-between px-2.5 py-1 rounded-lg ${
                            ing.current >= ing.required
                              ? 'bg-emerald-950/40 text-emerald-300 border border-emerald-500/30'
                              : 'bg-rose-950/40 text-rose-300 border border-rose-500/30'
                          }`}
                        >
                          <span className="flex items-center gap-1.5">
                            {ing.icon ? <span aria-hidden="true">{ing.icon}</span> : <Fish size={12} aria-hidden="true" />}
                            {ing.name}
                          </span>
                          <span className="font-bold">
                            {ing.current} / {ing.required}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => cookRecipe(recipe.id)}
                    disabled={!hasIngredients}
                    className={`w-full py-2.5 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${
                      hasIngredients
                        ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg shadow-amber-950'
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <ChefHat size={14} aria-hidden="true" />
                    開始烹飪
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
