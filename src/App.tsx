import { useGameStore } from "./state/gameStore";
import { useKeyboardControls } from "./hooks/useKeyboard";
import { useGameLoop } from "./hooks/useGameLoop";
import { BALANCE } from "./config/balance";
import { GameScene } from "./components/GameScene";
import { HUD } from "./components/HUD";
import { ControlPanel } from "./components/ControlPanel";
import { ToastStack } from "./components/ui/Toast";
import { Modal } from "./components/ui/Modal";
import { Button } from "./components/ui/Button";
import { ModalIcon } from "./components/ui/ModalIcon";
import { WorkerIcon, type WorkerStatus } from "./components/ui/WorkerIcon";
import type { WorkerTier } from "./types/game";
import { WORKER_TIERS } from "./config/stations";

function App() {
  const {
    workers,
    crateUnlocked,
    backpackLevel,
    machineLevel,
    openModal,
    closeModal,
    upgradeBackpack,
    upgradeMachine,
    hireWorker,
    unlockCrate,
    reset,
  } = useGameStore();

  const controls = useKeyboardControls();

  useGameLoop(() => useGameStore.getState().tick(BALANCE.tickMs), BALANCE.tickMs);

  const nearbyStationId = useGameStore((s) => s.nearbyStationId);
  const setNearbyStationId = useGameStore((s) => s.setNearbyStationId);

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1 className="app-title">
          木材工坊 Tycoon
          <small>Casual Production Line</small>
        </h1>
        <Button variant="ghost" size="sm" onClick={reset}>
          重置遊戲
        </Button>
      </header>

      <HUD />

      <section aria-label="遊戲場景" className="scene-section">
        <GameScene
          controls={controls}
          onNearbyStationChange={setNearbyStationId}
        />
      </section>

      <ControlPanel stationId={nearbyStationId} key={nearbyStationId ?? "none"} />

      <ToastStack />

      <UpgradeModal
        open={openModal === "backpackUpgrade"}
        onClose={closeModal}
        onUpgrade={upgradeBackpack}
        level={backpackLevel}
        cost={BALANCE.upgradeBaseCost.backpack * Math.pow(BALANCE.upgradeCostGrowth.backpack, backpackLevel)}
        title="背包升級"
        description={`提升背包容量 (目前: ${20 + backpackLevel * 15}) → ${20 + (backpackLevel + 1) * 15}`}
        iconKey="modalUpgrade"
      />

      <UpgradeModal
        open={openModal === "machineUpgrade"}
        onClose={closeModal}
        onUpgrade={upgradeMachine}
        level={machineLevel}
        cost={BALANCE.upgradeBaseCost.machine * Math.pow(BALANCE.upgradeCostGrowth.machine, machineLevel)}
        title="機器升級"
        description={`縮短鋸木時間 (目前: ${900 - machineLevel * 70}ms) → ${Math.max(220, 900 - (machineLevel + 1) * 70)}ms`}
        iconKey="modalMachine"
      />

      <WorkerModal
        open={openModal === "workerStation"}
        onClose={closeModal}
        workers={workers}
        onHire={hireWorker}
      />

      <AreaUnlockModal
        open={openModal === "areaUnlock" && !crateUnlocked}
        onClose={closeModal}
        onUnlock={unlockCrate}
        cost={500}
        unlocked={crateUnlocked}
      />
    </div>
  );
}

interface UpgradeModalProps {
  open: boolean;
  onClose: () => void;
  onUpgrade: () => void;
  level: number;
  cost: number;
  title: string;
  description: string;
  iconKey: "modalUpgrade" | "modalMachine" | "modalMap";
}

function UpgradeModal({ open, onClose, onUpgrade, level, cost, title, description, iconKey }: UpgradeModalProps) {
  const { money } = useGameStore();
  const canAfford = money >= cost;

  return (
    <Modal open={open} title={title} onClose={onClose}>
      <div className="modal-content">
        <ModalIcon icon={iconKey} tone="accent" size={64} />
        <p className="upgrade-desc">{description}</p>
        <div className="upgrade-cost">
          成本: <span className={canAfford ? "affordable" : "unaffordable"}>${Math.round(cost).toLocaleString()}</span>
        </div>
        <div className="upgrade-level">目前等級: Lv.{level}</div>
        <div className="modal-actions">
          <Button
            variant={canAfford ? "primary" : "secondary"}
            block
            onClick={onUpgrade}
            disabled={!canAfford}
          >
            升級
          </Button>
        </div>
      </div>
    </Modal>
  );
}

interface WorkerModalProps {
  open: boolean;
  onClose: () => void;
  workers: WorkerTier[];
  onHire: (tier: WorkerTier) => void;
}

function WorkerModal({ open, onClose, workers, onHire }: WorkerModalProps) {
  const { money } = useGameStore();

  return (
    <Modal open={open} title="工人站" onClose={onClose}>
      <div className="modal-content worker-modal">
        <p className="section-label">可聘請的工人</p>
        <div className="worker-list">
          {WORKER_TIERS.map((tier) => {
            const hired = workers.includes(tier.tier);
            const canAfford = money >= tier.cost;
            const status: WorkerStatus = hired
              ? "hired"
              : canAfford
                ? "affordable"
                : "unaffordable";
            return (
              <div
                key={tier.tier}
                className={`worker-card${hired ? " hired" : canAfford ? " is-affordable" : " is-unaffordable"}`}
              >
                <div className="worker-info">
                  <span className="worker-icon" aria-hidden="true">
                    <WorkerIcon tier={tier.tier} status={status} />
                  </span>
                  <div>
                    <strong>{tier.name}</strong>
                    <div className="worker-desc">{tier.description}</div>
                  </div>
                </div>
                {hired ? (
                  <span className="worker-status">已聘請</span>
                ) : (
                  <Button
                    variant={canAfford ? "primary" : "secondary"}
                    size="sm"
                    onClick={() => onHire(tier.tier)}
                    disabled={!canAfford}
                  >
                    ${tier.cost.toLocaleString()}
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </Modal>
  );
}

interface AreaUnlockModalProps {
  open: boolean;
  onClose: () => void;
  onUnlock: () => void;
  cost: number;
  unlocked: boolean;
}

function AreaUnlockModal({ open, onClose, onUnlock, cost, unlocked }: AreaUnlockModalProps) {
  const { money } = useGameStore();
  const canAfford = money >= cost;

  if (unlocked) return null;

  return (
    <Modal open={open} title="區域解鎖" onClose={onClose}>
      <div className="modal-content">
        <ModalIcon icon="modalMap" tone="wood" size={64} pulse />
        <p className="upgrade-desc">解鎖木箱製作區，擴展生產鏈至高價值木箱</p>
        <div className="upgrade-cost">
          成本: <span className={canAfford ? "affordable" : "unaffordable"}>${cost.toLocaleString()}</span>
        </div>
        <div className="modal-actions">
          <Button
            variant={canAfford ? "primary" : "secondary"}
            block
            onClick={onUnlock}
            disabled={!canAfford}
          >
            解鎖區域
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default App;
