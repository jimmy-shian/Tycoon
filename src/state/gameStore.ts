import { create } from "zustand";
import { BALANCE, carryCapacity, upgradeCost } from "../config/balance";
import type { StationId, ToastMessage, WorkerTier } from "../types/game";
import {
  makeCrates,
  sellCrates,
  sellPlanks,
} from "../engine/economy";
import {
  runTick,
  startSawmillBatch,
  type AutomationState,
} from "../engine/automation";
import { createId } from "../utils/math";
import { triggerVfxAtStation } from "../hooks/useVfx";

interface GameStore extends AutomationState {
  toasts: ToastMessage[];
  openModal: StationId | null;
  nearbyStationId: StationId | null;

  setOpenModal: (id: StationId | null) => void;
  setNearbyStationId: (id: StationId | null) => void;
  closeModal: () => void;

  harvest: () => void;
  processSawmill: () => void;
  sellPlanks: () => void;
  makeCrates: () => void;
  sellCrates: () => void;
  upgradeBackpack: () => void;
  upgradeMachine: () => void;
  hireWorker: (tier: WorkerTier) => void;
  unlockCrate: () => void;
  tick: (dtMs: number) => void;
  pushToast: (text: string, tone?: ToastMessage["tone"]) => void;
  dismissToast: (id: string) => void;
  reset: () => void;
}

const INITIAL: AutomationState & {
  openModal: StationId | null;
  nearbyStationId: StationId | null;
} = {
  money: BALANCE.startMoney,
  carryWood: 0,
  plank: 0,
  crate: 0,
  backpackLevel: 0,
  machineLevel: 0,
  workers: [],
  crateUnlocked: false,
  sawmillBusy: false,
  sawmillProgress: 0,
  openModal: null,
  nearbyStationId: null,
};

export const useGameStore = create<GameStore>((set, get) => ({
  ...INITIAL,
  toasts: [],

  setOpenModal: (id) => set({ openModal: id }),
  setNearbyStationId: (id) => set({ nearbyStationId: id }),
  closeModal: () => set({ openModal: null }),

  harvest: () => {
    const { carryWood, backpackLevel } = get();
    const capacity = carryCapacity(backpackLevel);
    if (carryWood >= capacity) {
      get().pushToast("背包已滿，請先加工或升級背包", "warn");
      return;
    }
    const added = Math.min(
      BALANCE.woodPerHarvest,
      capacity - carryWood,
    );
    set({ carryWood: carryWood + added });
    triggerVfxAtStation("woodChip", "woodArea");
    triggerVfxAtStation("harvestLeaf", "woodArea");
  },

  processSawmill: () => {
    const before = get();
    const after = startSawmillBatch(before);
    if (after === before) {
      if (before.carryWood < BALANCE.sawmillRatio) {
        get().pushToast("木頭不足，無法啟動鋸木", "warn");
      }
      return;
    }
    set(after);
    triggerVfxAtStation("sawdust", "sawmill");
  },

  sellPlanks: () => {
    const { plank, money } = get();
    if (plank <= 0) {
      get().pushToast("沒有可販售的木板", "warn");
      return;
    }
    set({ money: sellPlanks(plank, money), plank: 0 });
    triggerVfxAtStation("coin", "sellStation");
  },

  makeCrates: () => {
    const { crateUnlocked, plank, crate } = get();
    if (!crateUnlocked) {
      get().pushToast("請先解鎖木箱製作區", "warn");
      return;
    }
    if (plank <= 0) {
      get().pushToast("沒有可製作的木板", "warn");
      return;
    }
    const result = makeCrates(plank, crate);
    set({ plank: result.plank, crate: result.crate });
  },

  sellCrates: () => {
    const { crate, money } = get();
    if (crate <= 0) {
      get().pushToast("沒有可販售的木箱", "warn");
      return;
    }
    set({ money: sellCrates(crate, money), crate: 0 });
    triggerVfxAtStation("coin", "sellStation");
    triggerVfxAtStation("sparkle", "sellStation");
  },

  upgradeBackpack: () => {
    const { backpackLevel, money } = get();
    const cost = upgradeCost("backpack", backpackLevel);
    if (money < cost) {
      get().pushToast("金錢不足，無法升級背包", "warn");
      return;
    }
    set({ money: money - cost, backpackLevel: backpackLevel + 1 });
    triggerVfxAtStation("upgradeFlash", "backpackUpgrade");
    get().pushToast(`背包容量提升！（Lv.${backpackLevel + 1}）`, "success");
  },

  upgradeMachine: () => {
    const { machineLevel, money } = get();
    const cost = upgradeCost("machine", machineLevel);
    if (money < cost) {
      get().pushToast("金錢不足，無法升級機器", "warn");
      return;
    }
    set({ money: money - cost, machineLevel: machineLevel + 1 });
    triggerVfxAtStation("upgradeFlash", "machineUpgrade");
    get().pushToast(`鋸木速度提升！（Lv.${machineLevel + 1}）`, "success");
  },

  hireWorker: (tier) => {
    const { workers, money } = get();
    if (workers.includes(tier)) return;
    const def = BALANCE.workerTiers.find((t) => t.tier === tier);
    if (!def) return;
    if (money < def.cost) {
      get().pushToast("金錢不足，無法聘請工人", "warn");
      return;
    }
    set({ money: money - def.cost, workers: [...workers, tier] });
    triggerVfxAtStation("upgradeFlash", "workerStation");
    get().pushToast(`已聘請 ${def.name}`, "success");
  },

  unlockCrate: () => {
    const { crateUnlocked, money } = get();
    if (crateUnlocked) return;
    if (money < BALANCE.crateUnlockCost) {
      get().pushToast("金錢不足，無法解鎖區域", "warn");
      return;
    }
    set({ money: money - BALANCE.crateUnlockCost, crateUnlocked: true });
    triggerVfxAtStation("unlockAura", "areaUnlock", { duration: BALANCE.vfx.unlockAuraDurationSec });
    triggerVfxAtStation("upgradeFlash", "areaUnlock");
    get().pushToast("已解鎖木箱製作區！", "success");
  },

  tick: (dtMs) => {
    const before = get();
    const after = runTick(before, dtMs);
    set(after);

    if (before.sawmillBusy && !after.sawmillBusy) {
      triggerVfxAtStation("sawdust", "sawmill");
    }
    if (after.money > before.money) {
      triggerVfxAtStation("coin", "sellStation");
    }
  },

  pushToast: (text, tone = "info") => {
    const toast: ToastMessage = { id: createId("toast"), text, tone };
    set({ toasts: [...get().toasts, toast] });
  },

  dismissToast: (id) => {
    set({ toasts: get().toasts.filter((t) => t.id !== id) });
  },

  reset: () => {
    set({ ...INITIAL, toasts: [] });
  },
}));
