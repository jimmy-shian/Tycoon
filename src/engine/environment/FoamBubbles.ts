import * as THREE from 'three';

interface BubbleUserData {
  basePhase: number;
  life: number;
}

export interface FoamBubblesConfig {
  count: number;
  innerRadius: number;
  outerRadius: number;
  bubbleSizeMin: number;
  bubbleSizeMax: number;
  yBaseline: number;
  bobAmplitude: number;
  bobFrequency: number;
  wrapRadius: number;
  wrapJitter: number;
  boatPushback: number;
  color: number;
  opacity: number;
}

const DEFAULT_CONFIG: FoamBubblesConfig = {
  count: 40,
  innerRadius: 8,
  outerRadius: 25,
  bubbleSizeMin: 0.05,
  bubbleSizeMax: 0.15,
  yBaseline: 0.1,
  bobAmplitude: 0.15,
  bobFrequency: 2,
  wrapRadius: 30,
  wrapJitter: 40,
  boatPushback: 0.02,
  color: 0xeefffa,
  opacity: 0.4,
};

/**
 * 海面泡沫氣泡群：跟隨船隻位置動態飄移與上下浮動。
 * 氣泡離船隻過遠時自動重生在船隻周圍。
 */
export class FoamBubbles {
  private scene: THREE.Scene;
  private group: THREE.Group;
  private list: THREE.Mesh[] = [];
  private config: FoamBubblesConfig;

  constructor(scene: THREE.Scene, config: Partial<FoamBubblesConfig> = {}) {
    this.scene = scene;
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.group = new THREE.Group();
    this.scene.add(this.group);

    const foamMat = new THREE.MeshBasicMaterial({
      color: this.config.color,
      transparent: true,
      opacity: this.config.opacity,
      depthWrite: false,
    });

    for (let i = 0; i < this.config.count; i++) {
      const size = this.config.bubbleSizeMin + Math.random() * (this.config.bubbleSizeMax - this.config.bubbleSizeMin);
      const bubble = new THREE.Mesh(new THREE.SphereGeometry(size, 6, 4), foamMat.clone());
      const angle = Math.random() * Math.PI * 2;
      const r = this.config.innerRadius + Math.random() * (this.config.outerRadius - this.config.innerRadius);
      bubble.position.set(Math.cos(angle) * r, this.config.yBaseline, Math.sin(angle) * r);
      const userData: BubbleUserData = { basePhase: Math.random() * Math.PI * 2, life: Math.random() };
      bubble.userData = userData;
      this.list.push(bubble);
      this.group.add(bubble);
    }
  }

  update(
    dt: number,
    t: number,
    boatPosition: THREE.Vector3,
    boatVelocity: THREE.Vector3
  ): void {
    const { yBaseline, bobAmplitude, bobFrequency, wrapRadius, wrapJitter, boatPushback } = this.config;
    for (const bubble of this.list) {
      const data = bubble.userData as BubbleUserData;
      const dx = bubble.position.x - boatPosition.x;
      const dz = bubble.position.z - boatPosition.z;
      if (Math.abs(dx) > wrapRadius) {
        bubble.position.x = boatPosition.x + (Math.random() - 0.5) * wrapJitter;
      }
      if (Math.abs(dz) > wrapRadius) {
        bubble.position.z = boatPosition.z + (Math.random() - 0.5) * wrapJitter;
      }
      bubble.position.y = yBaseline + Math.sin(t * bobFrequency + data.basePhase) * bobAmplitude;
      bubble.position.x -= boatVelocity.x * boatPushback * dt;
      bubble.position.z -= boatVelocity.z * boatPushback * dt;
    }
  }

  getGroup(): THREE.Group {
    return this.group;
  }

  dispose(): void {
    this.scene.remove(this.group);
    for (const bubble of this.list) {
      bubble.geometry.dispose();
      (bubble.material as THREE.Material).dispose();
    }
    this.list.length = 0;
  }
}
