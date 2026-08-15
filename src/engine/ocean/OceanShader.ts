import * as THREE from 'three';

export function getWaveHeight(x: number, z: number, t: number): number {
  let y = 0;
  y += Math.sin(x * 0.15 + t * 0.8) * 0.35;
  y += Math.sin(x * 0.35 + z * 0.2 + t * 1.2) * 0.18;
  y += Math.cos(z * 0.25 + t * 0.6) * 0.28;
  y += Math.sin((x + z) * 0.12 + t * 0.5) * 0.12;
  return y;
}

export interface OceanShaderConfig {
  size: number;
  segments: number;
  shallowColor: number;
  deepColor: number;
  foamColor: number;
  skyColor: number;
  sunReflectColor: number;
  sunDir: THREE.Vector3;
}

const DEFAULT_CONFIG: OceanShaderConfig = {
  size: 200,
  segments: 160,
  shallowColor: 0x2a8fa8,
  deepColor: 0x0a2540,
  foamColor: 0xeef8ff,
  skyColor: 0xffb98a,
  sunReflectColor: 0xfff2c8,
  sunDir: new THREE.Vector3(0.35, 0.18, -0.92).normalize(),
};

const VERT_SHADER = `
  uniform float uTime;
  uniform vec2 uBoatPos;
  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying float vWaveHeight;
  varying vec2 vBoatDist;

  float gerstnerHeight(float x, float z, float t) {
    float y = 0.0;
    y += sin(x * 0.12 + t * 0.7) * 0.45;
    y += sin(x * 0.28 + z * 0.18 + t * 1.1) * 0.22;
    y += cos(z * 0.22 + t * 0.55) * 0.32;
    y += sin((x + z) * 0.10 + t * 0.45) * 0.15;
    y += sin(x * 0.5 - z * 0.3 + t * 1.5) * 0.08;
    return y;
  }

  void main() {
    vec3 pos = position;
    float waveY = gerstnerHeight(pos.x, pos.z, uTime);
    pos.y += waveY;

    float eps = 0.5;
    float hL = gerstnerHeight(pos.x - eps, pos.z, uTime);
    float hR = gerstnerHeight(pos.x + eps, pos.z, uTime);
    float hD = gerstnerHeight(pos.x, pos.z - eps, uTime);
    float hU = gerstnerHeight(pos.x, pos.z + eps, uTime);
    vec3 normal = normalize(vec3(hL - hR, 2.0 * eps, hD - hU));

    vNormal = normal;
    vWaveHeight = waveY;
    vWorldPos = pos;
    vBoatDist = vec2(pos.x - uBoatPos.x, pos.z - uBoatPos.y);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAG_SHADER = `
  uniform float uTime;
  uniform vec3 uSunDir;
  uniform vec3 uCameraPos;
  uniform vec3 uShallowColor;
  uniform vec3 uDeepColor;
  uniform vec3 uFoamColor;
  uniform vec3 uSkyColor;
  uniform vec3 uSunReflectColor;
  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying float vWaveHeight;
  varying vec2 vBoatDist;

  void main() {
    vec3 viewDir = normalize(uCameraPos - vWorldPos);
    vec3 N = normalize(vNormal);

    float NdotV = max(0.0, dot(N, viewDir));
    float fresnel = pow(1.0 - NdotV, 5.0);
    fresnel = mix(0.02, 1.0, fresnel);

    float depthMix = smoothstep(-0.6, 0.6, vWaveHeight);
    vec3 waterColor = mix(uDeepColor, uShallowColor, depthMix);

    float depthDark = smoothstep(0.0, -0.5, vWaveHeight);
    waterColor *= (1.0 - depthDark * 0.4);

    vec3 reflectDir = reflect(-viewDir, N);
    float skyReflect = reflectDir.y * 0.5 + 0.5;
    vec3 skyReflection = mix(uSkyColor, vec3(0.55, 0.7, 0.85), skyReflect);

    vec3 R = reflect(-uSunDir, N);
    float sunSpec = pow(max(0.0, dot(R, viewDir)), 80.0);
    vec3 sunPath = uSunReflectColor * sunSpec * 2.2;

    float sparkle = pow(max(0.0, vWaveHeight + 0.15), 2.5) * 0.6;
    sparkle += sin(vWorldPos.x * 4.0 + uTime * 2.5) * sin(vWorldPos.z * 4.0 + uTime * 1.8) * 0.15;
    sparkle += sin(vWorldPos.x * 8.0 - uTime * 3.0) * cos(vWorldPos.z * 6.0 + uTime * 2.2) * 0.08;
    sparkle *= pow(max(0.0, dot(reflectDir, uSunDir)), 3.5);
    sunPath += vec3(sparkle * 1.4, sparkle * 1.15, sparkle * 0.6);

    vec3 finalColor = mix(waterColor, skyReflection, fresnel);
    finalColor += sunPath;

    float foam = smoothstep(0.35, 0.55, vWaveHeight);
    float foamNoise = sin(vWorldPos.x * 5.0 + uTime) * sin(vWorldPos.z * 5.0 + uTime * 0.7);
    foam = max(0.0, foam + foamNoise * 0.1);
    finalColor = mix(finalColor, uFoamColor, foam * 0.5);

    float boatDist = length(vBoatDist);
    float wakeFoam = smoothstep(3.0, 0.0, boatDist) * 0.5;
    vec2 wakeDir = normalize(vec2(vBoatDist.x, vBoatDist.y) + 0.001);
    float wakeStreak = smoothstep(10.0, 0.0, boatDist) * smoothstep(-0.5, 1.0, -wakeDir.y);
    wakeFoam += wakeStreak * 0.4;
    wakeFoam *= sin(vBoatDist.y * 3.0 + uTime * 4.0) * 0.5 + 0.5;
    finalColor = mix(finalColor, uFoamColor, clamp(wakeFoam, 0.0, 0.55));

    float distFog = smoothstep(40.0, 95.0, length(vWorldPos.xz));
    vec3 fogColor = vec3(0.18, 0.32, 0.48);
    finalColor = mix(finalColor, fogColor, distFog * 0.7);

    gl_FragColor = vec4(finalColor, 0.95);
  }
`;

export function createOcean(scene: THREE.Scene, config: Partial<OceanShaderConfig> = {}): {
  mesh: THREE.Mesh;
  geometry: THREE.PlaneGeometry;
  material: THREE.ShaderMaterial;
} {
  const c = { ...DEFAULT_CONFIG, ...config };

  const geometry = new THREE.PlaneGeometry(c.size, c.size, c.segments, c.segments);
  geometry.rotateX(-Math.PI / 2);

  const material = new THREE.ShaderMaterial({
    vertexShader: VERT_SHADER,
    fragmentShader: FRAG_SHADER,
    uniforms: {
      uTime: { value: 0 },
      uBoatPos: { value: new THREE.Vector2(0, 0) },
      uSunDir: { value: c.sunDir.clone() },
      uCameraPos: { value: new THREE.Vector3(0, 7, 14) },
      uShallowColor: { value: new THREE.Color(c.shallowColor) },
      uDeepColor: { value: new THREE.Color(c.deepColor) },
      uFoamColor: { value: new THREE.Color(c.foamColor) },
      uSkyColor: { value: new THREE.Color(c.skyColor) },
      uSunReflectColor: { value: new THREE.Color(c.sunReflectColor) },
    },
    transparent: true,
    side: THREE.DoubleSide,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.y = -0.2;
  mesh.receiveShadow = true;
  scene.add(mesh);

  return { mesh, geometry, material };
}
