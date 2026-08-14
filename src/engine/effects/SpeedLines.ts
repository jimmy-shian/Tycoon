import * as THREE from 'three';

interface SpeedLineUserData {
  life: number;
  angle: number;
}

export interface SpeedLinesConfig {
  count: number;
  minLength: number;
  lengthJitter: number;
  spawnOffsetMin: number;
  spawnOffsetMax: number;
  spawnSideOffset: number;
  baseY: number;
  maxLife: number;
  fadeMultiplier: number;
  sinkSpeed: number;
  opacityScale: number;
  minSpeedRatio: number;
}

const DEFAULT_CONFIG: SpeedLinesConfig = {
  count: 12,
  minLength: 1.5,
  lengthJitter: 1.5,
  spawnOffsetMin: 3,
  spawnOffsetMax: 5,
  spawnSideOffset: 1.5,
  baseY: 0.2,
  maxLife: 0.5,
  fadeMultiplier: 3,
  sinkSpeed: 5,
  opacityScale: 0.4,
  minSpeedRatio: 0.3,
};

/**
 * 高速行駛時的白色速度線條，模擬破風感。
 * 當 speedRatio 超過閾值時才會生成，否則全部隱藏。
 */
export class SpeedLines {
  private scene: THREE.Scene;
  private group: THREE.Group;
  private list: THREE.Mesh[] = [];
  private config: SpeedLinesConfig;

  constructor(scene: THREE.Scene, config: Partial<SpeedLinesConfig> = {}) {
    this.scene = scene;
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.group = new THREE.Group();
    this.scene.add(this.group);

    const lineMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    for (let i = 0; i < this.config.count; i++) {
      const line = new THREE.Mesh(
        new THREE.PlaneGeometry(0.1, this.config.minLength + Math.random() * this.config.lengthJitter),
        lineMat.clone()
      );
      line.rotation.x = -Math.PI / 2;
      line.visible = false;
      const userData: SpeedLineUserData = { life: 0, angle: (i / this.config.count) * Math.PI * 2 };
      line.userData = userData;
      this.list.push(line);
      this.group.add(line);
    }
  }

  update(
    dt: number,
    speedRatio: number,
    boatPosition: THREE.Vector3,
    boatRotationY: number
  ): void {
    if (speedRatio > this.config.minSpeedRatio) {
      for (const line of this.list) {
        const data = line.userData as SpeedLineUserData;
        const mat = line.material as THREE.MeshBasicMaterial;
        if (data.life <= 0) {
          const offsetAngle = data.angle + (Math.random() - 0.5) * 0.5;
          const dist = this.config.spawnOffsetMin + Math.random() * (this.config.spawnOffsetMax - this.config.spawnOffsetMin);
          line.position.set(
            boatPosition.x - Math.sin(boatRotationY) * dist + Math.cos(offsetAngle) * this.config.spawnSideOffset,
            this.config.baseY,
            boatPosition.z - Math.cos(boatRotationY) * dist + Math.sin(offsetAngle) * this.config.spawnSideOffset
          );
          line.scale.y = 1 + Math.random() * 1.5;
          mat.opacity = speedRatio * this.config.opacityScale;
          data.life = this.config.maxLife;
          line.visible = true;
        } else {
          data.life -= dt * this.config.fadeMultiplier;
          mat.opacity = data.life * speedRatio * this.config.opacityScale;
          line.position.y -= dt * this.config.sinkSpeed;
          if (data.life <= 0) line.visible = false;
        }
      }
    } else {
      for (const line of this.list) {
        line.visible = false;
        (line.userData as SpeedLineUserData).life = 0;
      }
    }
  }

  dispose(): void {
    this.scene.remove(this.group);
    for (const line of this.list) {
      line.geometry.dispose();
      (line.material as THREE.Material).dispose();
    }
    this.list.length = 0;
  }
}
