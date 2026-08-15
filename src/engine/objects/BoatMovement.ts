import * as THREE from 'three';

export interface BoatMovementConfig {
  maxSpeed: number;
  accel: number;
  friction: number;
  rotationLerpBase: number;
  rotationLerpSpeed: number;
  worldBound: number;
  turnRateAtSpeed: number;
  tiltFromTurn: number;
  tiltFromSpeed: number;
}

const DEFAULT_CONFIG: BoatMovementConfig = {
  maxSpeed: 5.5,
  accel: 3.2,
  friction: 1.8,
  rotationLerpBase: 0.04,
  rotationLerpSpeed: 0.05,
  worldBound: 90,
  turnRateAtSpeed: 0.85,
  tiltFromTurn: 0.12,
  tiltFromSpeed: 0.06,
};

interface IslandObstacle {
  x: number;
  z: number;
  radius: number;
}

const ISLAND_OBSTACLES: IslandObstacle[] = [
  { x: -38, z: -45, radius: 16 },
  { x: 35, z: -55, radius: 19 },
  { x: -20, z: -60, radius: 8 },
];

export interface BoatWakeEvent {
  intensity: number;
  x: number;
  z: number;
  rotationY: number;
}

export class BoatMovement {
  private boatGroup: THREE.Group;
  private config: BoatMovementConfig;
  private velocity = new THREE.Vector3(0, 0, 0);
  private moveInput = { x: 0, z: 0 };
  private targetRotation = 0;
  private speedSmoothed = 0;
  private onWake?: (event: BoatWakeEvent) => void;
  private onPositionUpdate?: (x: number, z: number) => void;
  private lastWakeX = 0;
  private lastWakeZ = 0;
  private wakeDistanceAccum = 0;

  constructor(
    boatGroup: THREE.Group,
    config: Partial<BoatMovementConfig> = {},
    callbacks?: {
      onWake?: (event: BoatWakeEvent) => void;
      onPositionUpdate?: (x: number, z: number) => void;
    }
  ) {
    this.boatGroup = boatGroup;
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.onWake = callbacks?.onWake;
    this.onPositionUpdate = callbacks?.onPositionUpdate;
    this.lastWakeX = boatGroup.position.x;
    this.lastWakeZ = boatGroup.position.z;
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

  private checkIslandCollision(x: number, z: number): { x: number; z: number } {
    let resultX = x;
    let resultZ = z;
    for (const island of ISLAND_OBSTACLES) {
      const dx = resultX - island.x;
      const dz = resultZ - island.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      const minDist = island.radius + 2.0;
      if (dist < minDist) {
        if (dist < 0.001) {
          resultX = island.x + minDist;
        } else {
          const pushX = (dx / dist) * minDist;
          const pushZ = (dz / dist) * minDist;
          resultX = island.x + pushX;
          resultZ = island.z + pushZ;
        }
      }
    }
    return { x: resultX, z: resultZ };
  }

  update(dt: number, getWaveHeight: (x: number, z: number, t: number) => number, t: number): void {
    const { maxSpeed, accel, friction, worldBound, turnRateAtSpeed, tiltFromTurn, tiltFromSpeed } = this.config;

    const inputActive = this.moveInput.x !== 0 || this.moveInput.z !== 0;

    if (inputActive) {
      const targetRot = Math.atan2(this.moveInput.x, this.moveInput.z);

      let rotDiff = targetRot - this.targetRotation;
      while (rotDiff > Math.PI) rotDiff -= 2 * Math.PI;
      while (rotDiff < -Math.PI) rotDiff += 2 * Math.PI;
      this.targetRotation += rotDiff * 0.12;
      while (this.targetRotation > Math.PI) this.targetRotation -= 2 * Math.PI;
      while (this.targetRotation < -Math.PI) this.targetRotation += 2 * Math.PI;

      const forward = new THREE.Vector3(
        Math.sin(this.targetRotation),
        0,
        Math.cos(this.targetRotation)
      );
      const right = new THREE.Vector3(
        Math.cos(this.targetRotation),
        0,
        -Math.sin(this.targetRotation)
      );

      const inputVec = new THREE.Vector3(this.moveInput.x, 0, this.moveInput.z);
      const fwdComponent = Math.max(0, inputVec.dot(forward));
      const turnComponent = inputVec.dot(right);

      const currentSpeed = this.velocity.length();
      const turnPenalty = 1.0 - Math.min(1, currentSpeed / maxSpeed) * turnRateAtSpeed;

      this.velocity.x += (forward.x * fwdComponent * accel - this.velocity.x * friction * 0.4) * dt;
      this.velocity.z += (forward.z * fwdComponent * accel - this.velocity.z * friction * 0.4) * dt;

      this.velocity.x += right.x * turnComponent * accel * 0.6 * turnPenalty * dt;
      this.velocity.z += right.z * turnComponent * accel * 0.6 * turnPenalty * dt;

      this.onWake?.({
        intensity: Math.min(1, currentSpeed / maxSpeed),
        x: this.boatGroup.position.x,
        z: this.boatGroup.position.z,
        rotationY: this.boatGroup.rotation.y,
      });
    } else {
      const v = this.velocity.length();
      if (v > 0.001) {
        const dec = Math.min(v, friction * dt * 1.2);
        this.velocity.multiplyScalar((v - dec) / v);
      }
    }

    const vMag = this.velocity.length();
    if (vMag > maxSpeed) this.velocity.multiplyScalar(maxSpeed / vMag);

    let nextX = this.boatGroup.position.x + this.velocity.x * dt;
    let nextZ = this.boatGroup.position.z + this.velocity.z * dt;

    nextX = Math.max(-worldBound, Math.min(worldBound, nextX));
    nextZ = Math.max(-worldBound, Math.min(worldBound, nextZ));

    const collisionResult = this.checkIslandCollision(nextX, nextZ);
    if (collisionResult.x !== nextX || collisionResult.z !== nextZ) {
      this.velocity.x *= 0.2;
      this.velocity.z *= 0.2;
    }
    nextX = collisionResult.x;
    nextZ = collisionResult.z;

    this.boatGroup.position.x = nextX;
    this.boatGroup.position.z = nextZ;

    let rotDiff = this.targetRotation - this.boatGroup.rotation.y;
    while (rotDiff > Math.PI) rotDiff -= 2 * Math.PI;
    while (rotDiff < -Math.PI) rotDiff += 2 * Math.PI;
    const turnSpeed = this.config.rotationLerpBase + Math.min(vMag / maxSpeed, 1) * this.config.rotationLerpSpeed;
    this.boatGroup.rotation.y += rotDiff * turnSpeed;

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

    this.boatGroup.rotation.z = Math.sin(t * 1.4) * 0.02 + this.velocity.x * 0.05;
    this.boatGroup.rotation.x = pitch + Math.cos(t * 1.1) * 0.015 - speedRatio * 0.1;

    if (Math.abs(rotDiff) > 0.02 && moveSpeed > 0.5) {
      const tiltAmount = Math.min(1, moveSpeed / maxSpeed) * Math.abs(rotDiff) * tiltFromTurn * 8;
      this.boatGroup.rotation.z += Math.sign(rotDiff) * Math.min(tiltAmount, 0.18);
    }

    this.speedSmoothed += (moveSpeed - this.speedSmoothed) * 0.08;

    const wakeDist = Math.sqrt(
      (nextX - this.lastWakeX) ** 2 + (nextZ - this.lastWakeZ) ** 2
    );
    this.wakeDistanceAccum += wakeDist;
    this.lastWakeX = nextX;
    this.lastWakeZ = nextZ;

    const wakeSpacing = 2.5;
    if (this.wakeDistanceAccum > wakeSpacing && moveSpeed > 0.5) {
      const intensity = Math.min(1, moveSpeed / maxSpeed);
      this.onWake?.({
        intensity,
        x: nextX,
        z: nextZ,
        rotationY: this.boatGroup.rotation.y,
      });
      this.wakeDistanceAccum = 0;
    }

    this.onPositionUpdate?.(this.boatGroup.position.x, this.boatGroup.position.z);
  }
}