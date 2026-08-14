import * as THREE from 'three';

export interface FishEntityConfig {
  bodyColor: number;
  finColor: number;
  bellyColor: number;
  bodyLength: number;
  bodyRadius: number;
}

const DEFAULT_CONFIG: FishEntityConfig = {
  bodyColor: 0x4d79ff,
  finColor: 0x3399cc,
  bellyColor: 0xeeeeee,
  bodyLength: 1.5,
  bodyRadius: 0.35,
};

export class FishEntity {
  private group: THREE.Group;
  private config: FishEntityConfig;

  constructor(config: Partial<FishEntityConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.group = this.build();
  }

  getGroup(): THREE.Group {
    return this.group;
  }

  setVisible(visible: boolean): void {
    this.group.visible = visible;
  }

  isVisible(): boolean {
    return this.group.visible;
  }

  setPosition(x: number, y: number, z: number): void {
    this.group.position.set(x, y, z);
  }

  setRotation(y: number): void {
    this.group.rotation.y = y;
  }

  private build(): THREE.Group {
    const group = new THREE.Group();
    const { bodyColor, finColor, bellyColor, bodyLength, bodyRadius } = this.config;

    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: bodyColor,
      roughness: 0.25,
      metalness: 0.3,
      clearcoat: 0.8,
      clearcoatRoughness: 0.15,
      iridescence: 0.5,
      iridescenceIOR: 1.3,
      flatShading: false,
    });

    const bellyMat = new THREE.MeshPhysicalMaterial({
      color: bellyColor,
      roughness: 0.4,
      metalness: 0.1,
      clearcoat: 0.3,
    });

    const finMat = new THREE.MeshStandardMaterial({
      color: finColor,
      roughness: 0.5,
      metalness: 0.2,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
    });

    const bodyGeo = new THREE.CylinderGeometry(bodyRadius * 0.6, bodyRadius, bodyLength, 24, 8);
    bodyGeo.rotateZ(Math.PI / 2);
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.castShadow = true;
    group.add(body);

    const bellyGeo = new THREE.CylinderGeometry(bodyRadius * 0.3, bodyRadius * 0.5, bodyLength * 0.7, 16, 4);
    bellyGeo.rotateZ(Math.PI / 2);
    bellyGeo.translate(0, -bodyRadius * 0.4, 0);
    const belly = new THREE.Mesh(bellyGeo, bellyMat);
    group.add(belly);

    const headGeo = new THREE.SphereGeometry(bodyRadius * 0.7, 16, 12);
    headGeo.scale(1.2, 0.9, 0.9);
    const head = new THREE.Mesh(headGeo, bodyMat);
    head.position.x = bodyLength * 0.5;
    head.castShadow = true;
    group.add(head);

    const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
    const eyeBlackMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.1, metalness: 0.5 });

    const eyeWhiteL = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), eyeWhiteMat);
    eyeWhiteL.position.set(bodyLength * 0.48, bodyRadius * 0.2, bodyRadius * 0.5);
    group.add(eyeWhiteL);
    const eyePupilL = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), eyeBlackMat);
    eyePupilL.position.set(bodyLength * 0.55, bodyRadius * 0.2, bodyRadius * 0.55);
    group.add(eyePupilL);

    const eyeWhiteR = eyeWhiteL.clone();
    eyeWhiteR.position.z = -bodyRadius * 0.5;
    group.add(eyeWhiteR);
    const eyePupilR = eyePupilL.clone();
    eyePupilR.position.z = -bodyRadius * 0.55;
    group.add(eyePupilR);

    const tailShaftGeo = new THREE.CylinderGeometry(bodyRadius * 0.2, bodyRadius * 0.4, bodyLength * 0.2, 8);
    tailShaftGeo.rotateZ(Math.PI / 2);
    const tailShaft = new THREE.Mesh(tailShaftGeo, bodyMat);
    tailShaft.position.x = -bodyLength * 0.55;
    group.add(tailShaft);

    const tailShape = new THREE.Shape();
    tailShape.moveTo(0, 0);
    tailShape.quadraticCurveTo(-0.3, 0.5, -0.6, 0.45);
    tailShape.lineTo(-0.5, 0);
    tailShape.lineTo(-0.6, -0.45);
    tailShape.quadraticCurveTo(-0.3, -0.5, 0, 0);
    const tailGeo = new THREE.ShapeGeometry(tailShape, 12);
    const tail = new THREE.Mesh(tailGeo, finMat);
    tail.position.x = -bodyLength * 0.62;
    tail.castShadow = true;
    group.add(tail);

    const dorsalShape = new THREE.Shape();
    dorsalShape.moveTo(0, 0);
    dorsalShape.quadraticCurveTo(0.1, 0.4, 0.3, 0.35);
    dorsalShape.lineTo(0.2, 0);
    dorsalShape.lineTo(0, 0);
    const dorsalGeo = new THREE.ShapeGeometry(dorsalShape, 8);
    const dorsal = new THREE.Mesh(dorsalGeo, finMat);
    dorsal.position.set(0, bodyRadius * 0.8, 0);
    dorsal.rotation.y = Math.PI / 2;
    group.add(dorsal);

    const pectoralGeo = new THREE.ShapeGeometry(
      (() => {
        const s = new THREE.Shape();
        s.moveTo(0, 0);
        s.quadraticCurveTo(-0.15, -0.25, -0.05, -0.3);
        s.lineTo(0.1, 0);
        s.lineTo(0, 0);
        return s;
      })(),
      6
    );
    const pectoralL = new THREE.Mesh(pectoralGeo, finMat);
    pectoralL.position.set(bodyLength * 0.2, -bodyRadius * 0.2, bodyRadius * 0.4);
    pectoralL.rotation.y = Math.PI / 2;
    pectoralL.rotation.z = 0.3;
    group.add(pectoralL);
    const pectoralR = pectoralL.clone();
    pectoralR.position.z = -bodyRadius * 0.4;
    pectoralR.scale.z = -1;
    group.add(pectoralR);

    const gillMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.3, metalness: 0.4 });
    const gillGeo = new THREE.TorusGeometry(bodyRadius * 0.5, 0.02, 4, 12, Math.PI * 0.6);
    const gillL = new THREE.Mesh(gillGeo, gillMat);
    gillL.position.set(bodyLength * 0.25, 0, bodyRadius * 0.05);
    gillL.rotation.set(0, Math.PI / 2, Math.PI * 0.1);
    group.add(gillL);
    const gillR = gillL.clone();
    gillR.position.z = -bodyRadius * 0.05;
    gillR.scale.z = -1;
    group.add(gillR);

    group.visible = false;

    // 整體縮放，避免相機距離下顯得偏小
    group.scale.setScalar(0.8);
    // 預設朝向：頭朝 +X 軸（身體 Geo 已 rotateZ(π/2)），
    // 但模型在場景中以 +Z 為「前進」方向較自然，故轉 -90°
    group.rotation.y = -Math.PI / 2;

    group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.frustumCulled = false;
      }
    });

    return group;
  }

  dispose(): void {
    this.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });
  }
}
