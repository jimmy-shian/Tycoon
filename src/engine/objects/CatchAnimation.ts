import * as THREE from 'three';
import { FishEntity } from './FishEntity';

export interface CatchAnimationConfig {
  duration: number;
  arcHeight: number;
}

const DEFAULT_CONFIG: CatchAnimationConfig = {
  duration: 1.5,
  arcHeight: 3.0,
};

/**
 * 捕獲動畫管理器：負責將 FishEntity 從水面彈起、拋物線飛向船頭，
 * 並以尾鰭擺動（取代純翻滾）呈現自然姿態。
 */
export class CatchAnimation {
  private fishEntity: FishEntity;
  private scene: THREE.Scene;
  private config: CatchAnimationConfig;
  private startPos = new THREE.Vector3();
  private endPos = new THREE.Vector3();
  private progress = 0;
  private active = false;
  private onComplete?: () => void;

  constructor(
    scene: THREE.Scene,
    fishEntity: FishEntity,
    config: Partial<CatchAnimationConfig> = {}
  ) {
    this.scene = scene;
    this.fishEntity = fishEntity;
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.scene.add(this.fishEntity.getGroup());
  }

  /** 觸發捕獲動畫：由水面位置飛到目標點 */
  trigger(
    fromPos: THREE.Vector3,
    toPos: THREE.Vector3,
    onComplete?: () => void
  ): void {
    this.startPos.copy(fromPos);
    this.endPos.copy(toPos);
    this.progress = 0;
    this.active = true;
    this.onComplete = onComplete;
    this.fishEntity.setPosition(fromPos.x, fromPos.y, fromPos.z);
    this.fishEntity.setVisible(true);
  }

  update(dt: number): void {
    if (!this.active) return;

    const stepDt = (dt * 1.5) / this.config.duration;
    this.progress = Math.min(this.progress + stepDt, 1.0);
    const p = this.progress;

    const x = this.startPos.x + (this.endPos.x - this.startPos.x) * p;
    const z = this.startPos.z + (this.endPos.z - this.startPos.z) * p;
    const y = this.startPos.y + (this.endPos.y - this.startPos.y) * p + Math.sin(p * Math.PI) * this.config.arcHeight;

    this.fishEntity.setPosition(x, y, z);

    const group = this.fishEntity.getGroup();
    // 尾鰭擺動（sin 振盪）+ 輕微翻滾，比純翻滾自然
    group.rotation.y = -Math.PI / 2 + Math.sin(p * Math.PI * 4) * 0.6;
    group.rotation.z = Math.sin(p * Math.PI * 2) * 0.3;

    if (p >= 1.0) {
      this.active = false;
      this.fishEntity.setVisible(false);
      this.onComplete?.();
    }
  }

  isActive(): boolean {
    return this.active;
  }

  dispose(): void {
    const group = this.fishEntity.getGroup();
    this.scene.remove(group);
    this.fishEntity.dispose();
  }
}
