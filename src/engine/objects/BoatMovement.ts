import * as THREE from 'three';

export interface BoatMovementConfig {
  maxSpeed: number;
  accel: number;
  friction: number;
  rotationLerpBase: number;
  rotationLerpSpeed: number;
}

const DEFAULT_CONFIG: BoatMovementConfig = {
  maxSpeed: 6.0,
  accel: 4.5,
  friction: 2.0,
  rotationLerpBase: 0.06,
  rotationLerpSpeed: 0.08,
};

export class BoatMovement {
  private boatGroup: THREE.Group;
  private config: BoatMovementConfig;
  private velocity = new THREE.Vector3(0, 0, 0);
  private moveInput = { x: 0, z: 0 };
  private targetRotation = 0;
  private speedSmoothed = 0;
  private onWake?: () => void;
  private onPositionUpdate?: (x: number, z: number) => void;

  constructor(
    boatGroup: THREE.Group,
    config: Partial<BoatMovementConfig> = {},
    callbacks?: {
      onWake?: () => void;
      onPositionUpdate?: (x: number, z: number) => void;
    }
  ) {
    this.boatGroup = boatGroup;
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.onWake = callbacks?.onWake;
    this.onPositionUpdate = callbacks?.onPositionUpdate;
  }

  setMoveInput(x: number, z: number): void {
    this.moveInput.x = x;
    this.moveInput.z = z;
  }

  getMoveInput(): { x: number; z: number } {
    return { ...this.moveInput };
  }

  getVelocity(): THREE.Vector3 {
    return this.velocity.clone();
  }

  getSpeed(): number {
    return this.velocity.length();
  }

  getSpeedSmoothed(): number {
    return this.speedSmoothed;
  }

  getSpeedRatio(): number {
    return this.speedSmoothed / this.config.maxSpeed;
  }

  getBoatGroup(): THREE.Group {
    return this.boatGroup;
  }

  update(dt: number, getWaveHeight: (x: number, z: number, t: number) => number, t: number): void {
    const { maxSpeed, accel, friction } = this.config;

    if (this.moveInput.x !== 0 || this.moveInput.z !== 0) {
      this.velocity.x += this.moveInput.x * accel * dt;
      this.velocity.z += this.moveInput.z * accel * dt;
      this.targetRotation = Math.atan2(this.moveInput.x, this.moveInput.z);
      this.onWake?.();
    } else {
      const v = this.velocity.length();
      if (v > 0.01) {
        const dec = Math.min(v, friction * dt);
        this.velocity.multiplyScalar((v - dec) / v);
      }
    }

    const vMag = this.velocity.length();
    if (vMag > maxSpeed) this.velocity.multiplyScalar(maxSpeed / vMag);

    this.boatGroup.position.x += this.velocity.x * dt;
    this.boatGroup.position.z += this.velocity.z * dt;

    let rotDiff = this.targetRotation - this.boatGroup.rotation.y;
    while (rotDiff > Math.PI) rotDiff -= 2 * Math.PI;
    while (rotDiff < -Math.PI) rotDiff += 2 * Math.PI;
    this.boatGroup.rotation.y += rotDiff * (this.config.rotationLerpBase + Math.min(vMag / maxSpeed, 1) * this.config.rotationLerpSpeed);

    const waveY = getWaveHeight(this.boatGroup.position.x, this.boatGroup.position.z, t);
    const waveYNext = getWaveHeight(
      this.boatGroup.position.x + this.velocity.x * 0.1,
      this.boatGroup.position.z + this.velocity.z * 0.1,
      t
    );
    const pitch = (waveYNext - waveY) * 0.5;

    this.boatGroup.position.y = waveY + 0.4;

    const moveSpeed = this.velocity.length();
    const speedRatio = moveSpeed / maxSpeed;
    this.boatGroup.rotation.z = Math.sin(t * 1.4) * 0.02 + this.velocity.x * 0.04;
    this.boatGroup.rotation.x = pitch + Math.cos(t * 1.1) * 0.015 - speedRatio * 0.08;

    this.speedSmoothed += (moveSpeed - this.speedSmoothed) * 0.1;

    this.onPositionUpdate?.(this.boatGroup.position.x, this.boatGroup.position.z);
  }
}
