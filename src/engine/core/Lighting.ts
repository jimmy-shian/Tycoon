import * as THREE from 'three';

export interface LightingConfig {
  sunColor: number;
  sunIntensity: number;
  sunPosition: THREE.Vector3;
  ambientColor: number;
  ambientIntensity: number;
  hemiSkyColor: number;
  hemiGroundColor: number;
  hemiIntensity: number;
  underwaterColor: number;
  underwaterIntensity: number;
  underwaterDistance: number;
  underwaterPosition: THREE.Vector3;
}

const DEFAULT_CONFIG: LightingConfig = {
  sunColor: 0xffd9a0,
  sunIntensity: 1.25,
  sunPosition: new THREE.Vector3(25, 30, 12),
  ambientColor: 0x6080a0,
  ambientIntensity: 0.7,
  hemiSkyColor: 0xffcc88,
  hemiGroundColor: 0x1a3040,
  hemiIntensity: 0.55,
  underwaterColor: 0x00ccaa,
  underwaterIntensity: 0.8,
  underwaterDistance: 25,
  underwaterPosition: new THREE.Vector3(0, -3, 0),
};

export function createLighting(scene: THREE.Scene, config: Partial<LightingConfig> = {}): {
  sunLight: THREE.DirectionalLight;
  ambientLight: THREE.AmbientLight;
  hemiLight: THREE.HemisphereLight;
  underwaterLight: THREE.PointLight;
} {
  const c = { ...DEFAULT_CONFIG, ...config };

  const sunLight = new THREE.DirectionalLight(c.sunColor, c.sunIntensity);
  sunLight.position.copy(c.sunPosition);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.left = -30;
  sunLight.shadow.camera.right = 30;
  sunLight.shadow.camera.top = 30;
  sunLight.shadow.camera.bottom = -30;
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 100;
  scene.add(sunLight);

  const ambientLight = new THREE.AmbientLight(c.ambientColor, c.ambientIntensity);
  scene.add(ambientLight);

  const hemiLight = new THREE.HemisphereLight(c.hemiSkyColor, c.hemiGroundColor, c.hemiIntensity);
  scene.add(hemiLight);

  const underwaterLight = new THREE.PointLight(c.underwaterColor, c.underwaterIntensity, c.underwaterDistance);
  underwaterLight.position.copy(c.underwaterPosition);
  scene.add(underwaterLight);

  return { sunLight, ambientLight, hemiLight, underwaterLight };
}
