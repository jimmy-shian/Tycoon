import React from 'react';
import { Coins, X, Package, Waves } from 'lucide-react';
import { useGameStore } from '../../state/gameStore';
import { FISH_SPECIES, COOKING_RECIPES } from '../../config/fishingConfig';

export const MarketModal: React.FC = () => {
  const { inventory, gold, sellItem, sellAll, setActiveModal } = useGameStore();

  const inventoryItems = Object.keys(inventory)
    .filter((id) => (inventory[id] || 0) > 0)
    .map((id) => {
      const count = inventory[id];
      const fish = FISH_SPECIES.find((f) => f.id === id);
      const recipe = COOKING_RECIPES.find((r) => r.id === id);

      return {
        id,
        name: fish ? fish.name : recipe ? recipe.name : id,
        icon: fish ? fish.icon : recipe ? recipe.icon : null,
        count,
        unitPrice: fish ? fish.basePrice : recipe ? recipe.sellPrice : 10,
        type: fish ? '鮮魚' : '料理'
      };
    });

  const grandTotal = inventoryItems.reduce((acc, item) => acc + item.unitPrice * item.count, 0);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-emerald-500/40 rounded-3xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-3">
            <Coins size={28} className="text-emerald-400" aria-hidden="true" />
            <div>
              <h2 className="text-xl font-black text-emerald-400">海鮮魚市場 (Seafood Market)</h2>
              <p className="text-xs text-slate-400">販售捕獲的生鮮漁獲與精緻海鮮料理，獲取豐厚金幣！</p>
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

        {/* Sell All Banner */}
        {inventoryItems.length > 0 && (
          <div className="bg-emerald-950/40 border-b border-slate-800 p-4 flex items-center justify-between px-6">
            <div>
              <span className="text-xs text-slate-400">當前背包總價值：</span>
              <span className="text-emerald-300 font-black text-lg ml-2">${grandTotal.toLocaleString()} 金幣</span>
            </div>
            <button
              onClick={sellAll}
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm px-6 py-2.5 rounded-xl shadow-lg transition-all active:scale-95"
            >
              一鍵清空全部出售
            </button>
          </div>
        )}

        {/* Items List */}
        <div className="p-6 overflow-y-auto space-y-3 flex-1">
          {inventoryItems.length === 0 ? (
            <div className="p-12 text-center text-slate-500 space-y-3">
              <Waves size={56} className="mx-auto text-slate-600" aria-hidden="true" />
              <p className="text-base font-bold">背包空空如也...</p>
              <p className="text-xs">快拋竿入海釣幾條魚或去廚房烹飪吧！</p>
            </div>
          ) : (
            inventoryItems.map((item) => (
              <div
                key={item.id}
                className="bg-slate-950/50 border border-slate-800 hover:border-emerald-500/30 p-4 rounded-2xl flex items-center justify-between transition-all"
              >
                <div className="flex items-center gap-3">
                  <span className="text-3xl" aria-hidden="true">
                    {item.icon ?? <Package size={28} className="text-slate-500" />}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-white text-base">{item.name}</h3>
                      <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-md">
                        {item.type}
                      </span>
                    </div>
                    <p className="text-xs text-emerald-400 font-semibold mt-0.5">
                      單價: ${item.unitPrice} / 數量: x{item.count}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => sellItem(item.id, 1)}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold px-3 py-2 rounded-xl transition-all"
                  >
                    賣出 1 個 (${item.unitPrice})
                  </button>
                  <button
                    onClick={() => sellItem(item.id, item.count)}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-md"
                  >
                    全賣出 (${item.unitPrice * item.count})
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
