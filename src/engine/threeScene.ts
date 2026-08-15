import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { FishEntity } from './objects/FishEntity';
import { CatchAnimation } from './objects/CatchAnimation';
import { BoatMovement, BoatWakeEvent } from './objects/BoatMovement';
import { createLighting } from './core/Lighting';
import { createOcean, getWaveHeight as oceanGetWaveHeight } from './ocean/OceanShader';
import { FoamBubbles } from './environment/FoamBubbles';
import { SpeedLines } from './effects/SpeedLines';
import { useGameStore } from '../state/gameStore';

export interface FloatingText {
  id: string;
  text: string;
  color: string;
  x: number;
  y: number;
  opacity: number;
}

export class OceanThreeScene {
  private container: HTMLDivElement;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private raycaster = new THREE.Raycaster();
  private mouseNDC = new THREE.Vector2();

  // Post-processing System
  private composer!: EffectComposer;
  private bloomPass!: UnrealBloomPass;
  private vignettePass!: ShaderPass;

  // Scene Objects
  private oceanMesh!: THREE.Mesh;
  private oceanGeometry!: THREE.PlaneGeometry;
  private oceanMaterial!: THREE.ShaderMaterial;
  private seabedMesh!: THREE.Mesh;
  private seabedMaterial!: THREE.ShaderMaterial;
  private boatGroup!: THREE.Group;
  private fishermanGroup!: THREE.Group;
  private rodMesh!: THREE.Line;
  private bobberGroup!: THREE.Group;
  private fishGroup!: THREE.Group;
  private splashParticles!: THREE.Points;
  private bittenEffectGroup!: THREE.Group;
  private backgroundIslands!: THREE.Group;
  private lighthouseBeamGroup!: THREE.Group;
  private rodCursor!: THREE.Group;
  private sunMesh!: THREE.Mesh;
  private birdGroup!: THREE.Group;
  private wakeGroup!: THREE.Group;
  private catchFish!: THREE.Group;
  private fishEntity!: FishEntity;
  private catchAnimation!: CatchAnimation;
  private skyMesh!: THREE.Mesh;
  private godRayGroup!: THREE.Group;
  private speedLines!: SpeedLines;
  private cameraShake = new THREE.Vector3(0, 0, 0);
  private buoyGroup!: THREE.Group;
  private sprayGroup!: THREE.Group;
  private sprayParticles: THREE.Points | null = null;

  // Animation & Gameplay State
  private clock = new THREE.Clock();
  private animationFrameId: number | null = null;
  private fishingState: 'idle' | 'casting' | 'waiting' | 'biting' | 'reeling' = 'idle';

  // Boat movement state (delegated to BoatMovement module)
  private boatMovement: BoatMovement | null = null;

  // Rod cursor state
  private rodCursorWorld = new THREE.Vector3(0, 0, 8);
  private mouseControlled = false;

  // Dynamic parameters
  private castProgress = 0;
  private lineTargetPos = new THREE.Vector3(0, 0, 8);
  private currentBobberPos = new THREE.Vector3(0, 0, 8);
  private swimFishList: THREE.Group[] = [];
  private birdList: THREE.Group[] = [];
  private wakeList: THREE.Mesh[] = [];
  private foamBubbles!: FoamBubbles;
  private catchAnimProgress = 0;
  private catchActive = false;

  // Scratch vectors (zero-allocation in frame loop)
  private scratchVec = new THREE.Vector3();
  private scratchVec2 = new THREE.Vector3();

  constructor(container: HTMLDivElement) {
    this.container = container;

    // Scene & Background - warm sunset gradient
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1a3a5c);
    this.scene.fog = new THREE.FogExp2(0x2a5070, 0.008);

    // Camera - lower angle for more immersive view
    const aspect = container.clientWidth / container.clientHeight;
    this.camera = new THREE.PerspectiveCamera(55, aspect, 0.1, 1000);
    this.camera.position.set(10, 9, 14);
    this.camera.lookAt(0, 1, 0);

    // Renderer with cinematic tone mapping
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);

    // Initialize all systems
    this.initLights();
    this.initSkyGradient();
    this.initGodRays();
    this.initSeabedAndCaustics();
    this.initOceanShader();
    this.initFoamBubbles();
    this.initBackgroundIslands();
    this.initSun();
    this.initBirds();
    this.initBuoys();
    this.initSprayParticles();
    this.initBoatAndFisherman();
    this.initWake();
    this.initSpeedLines();
    this.initRodCursor();
    this.initBobberAndLine();
    this.initParticles();
    this.initSwimmingFish();
    this.initCatchFish();

    // Post-processing Pipeline
    this.initPostprocessing();

    // Input handlers
    this.renderer.domElement.addEventListener('mousemove', this.onMouseMove);
    this.renderer.domElement.addEventListener('click', this.onClick);

    window.addEventListener('resize', this.onResize);
    this.animate();
  }

  // ─── Gerstner Wave Height Function (shared JS/GLSL logic) ───
  private getWaveHeight(x: number, z: number, t: number): number {
    return oceanGetWaveHeight(x, z, t);
  }

  private onMouseMove = (e: MouseEvent) => {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.mouseNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouseNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.mouseControlled = true;

    this.raycaster.setFromCamera(this.mouseNDC, this.camera);
    const oceanPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const hit = new THREE.Vector3();
    if (this.raycaster.ray.intersectPlane(oceanPlane, hit)) {
      const dx = hit.x - this.boatGroup.position.x;
      const dz = hit.z - this.boatGroup.position.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      const maxDist = 15;
      if (dist > maxDist) {
        const scale = maxDist / dist;
        this.rodCursorWorld.x = this.boatGroup.position.x + dx * scale;
        this.rodCursorWorld.z = this.boatGroup.position.z + dz * scale;
      } else {
        this.rodCursorWorld.x = hit.x;
        this.rodCursorWorld.z = hit.z;
      }
    }
  };

  private onClick = () => {
    this.rodCursor.visible = true;
  };

  public setBoatMoveInput(x: number, z: number) {
    this.boatMovement?.setMoveInput(x, z);
  }

  public moveRodCursor(dx: number, dz: number) {
    this.rodCursorWorld.x += dx;
    this.rodCursorWorld.z += dz;
    const ddx = this.rodCursorWorld.x - this.boatGroup.position.x;
    const ddz = this.rodCursorWorld.z - this.boatGroup.position.z;
    const dist = Math.sqrt(ddx * ddx + ddz * ddz);
    const maxDist = 15;
    if (dist > maxDist) {
      const scale = maxDist / dist;
      this.rodCursorWorld.x = this.boatGroup.position.x + ddx * scale;
      this.rodCursorWorld.z = this.boatGroup.position.z + ddz * scale;
    }
    this.mouseControlled = false;
  }

  public getRodCursorPos(): THREE.Vector3 {
    return this.rodCursorWorld.clone();
  }

  // ─── Postprocessing: Bloom, Vignette, Warm Sunset Color Grading ───
  private initPostprocessing() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;

    this.composer = new EffectComposer(this.renderer);

    const renderPass = new RenderPass(this.scene, this.camera);
    this.composer.addPass(renderPass);

    // Soft Bloom for golden sun, god rays, lantern, windows & wave crest glints
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(w, h),
      0.38, // strength
      0.45, // radius
      0.82  // threshold
    );
    this.composer.addPass(this.bloomPass);

    // Vignette & Cinematic Color Grading
    const VignetteShader = {
      uniforms: {
        tDiffuse: { value: null },
        uVignetteDarkness: { value: 0.42 },
        uVignetteOffset: { value: 0.85 },
        uWarmth: { value: 0.08 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D tDiffuse;
        uniform float uVignetteDarkness;
        uniform float uVignetteOffset;
        uniform float uWarmth;
        varying vec2 vUv;

        void main() {
          vec4 color = texture2D(tDiffuse, vUv);

          // Radial Vignette
          vec2 uv = (vUv - 0.5) * 2.0;
          float dist = length(uv);
          float vignette = smoothstep(uVignetteOffset, uVignetteOffset - 0.5, dist * (uVignetteDarkness + 0.5));
          color.rgb *= mix(1.0, vignette, uVignetteDarkness);

          // Warm Sunset Color Grading
          color.r += uWarmth * 0.12 * color.r;
          color.g += uWarmth * 0.05 * color.g;
          color.b -= uWarmth * 0.04 * color.b;

          gl_FragColor = color;
        }
      `
    };

    this.vignettePass = new ShaderPass(VignetteShader);
    this.composer.addPass(this.vignettePass);

    const outputPass = new OutputPass();
    this.composer.addPass(outputPass);
  }

  // ─── Lighting: warm golden hour ───
  private initLights() {
    createLighting(this.scene);
  }

  // ─── Sky Gradient (atmospheric golden hour) ───
  private initSkyGradient() {
    const skyGeo = new THREE.SphereGeometry(450, 32, 16);
    const skyMat = new THREE.ShaderMaterial({
      uniforms: {
        uZenithColor: { value: new THREE.Color(0x1a3a6c) },
        uHorizonColor: { value: new THREE.Color(0xffb98a) },
        uSunDir: { value: new THREE.Vector3(0.35, 0.18, -0.92).normalize() },
        uSunColor: { value: new THREE.Color(0xfff0d0) },
      },
      vertexShader: `
        varying vec3 vWorldDir;
        void main() {
          vWorldDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uZenithColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        varying vec3 vWorldDir;

        void main() {
          vec3 dir = normalize(vWorldDir);
          float h = clamp(dir.y * 1.2, -0.2, 1.0);

          float horizonFactor = 1.0 - smoothstep(0.0, 0.6, h);
          vec3 sky = mix(uZenithColor, uHorizonColor, horizonFactor);

          float sunDot = max(0.0, dot(dir, uSunDir));
          float miePhase = pow(sunDot, 4.0) * 0.4;
          float mieGlow = pow(sunDot, 32.0) * 1.6;
          sky += uSunColor * miePhase * 0.6;
          sky += uSunColor * mieGlow;

          float blueScatter = smoothstep(0.0, 0.8, h) * 0.2;
          sky += vec3(0.1, 0.2, 0.4) * blueScatter;

          float band = sin(h * 12.0) * 0.02;
          sky += vec3(band);

          gl_FragColor = vec4(sky, 1.0);
        }
      `,
      side: THREE.BackSide,
      depthWrite: false,
    });
    this.skyMesh = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(this.skyMesh);

    this.generateEnvironment();
  }

  // ─── Generate PMREM Environment for PBR reflections ───
  private generateEnvironment() {
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    pmremGenerator.compileEquirectangularShader();

    const cubeRenderTarget = new THREE.WebGLCubeRenderTarget(512, {
      format: THREE.RGBAFormat,
      generateMipmaps: true,
      minFilter: THREE.LinearMipmapLinearFilter,
    });
    const cubeCamera = new THREE.CubeCamera(0.1, 1000, cubeRenderTarget);

    const tempBg = this.scene.background;
    const tempFog = this.scene.fog;
    this.scene.background = null;
    this.scene.fog = null;

    const visibility: boolean[] = [];
    this.scene.traverse((obj) => {
      if (obj === this.skyMesh) return;
      visibility.push(obj.visible);
      obj.visible = false;
    });

    cubeCamera.position.set(0, 5, 0);
    cubeCamera.update(this.renderer, this.scene);

    let idx = 0;
    this.scene.traverse((obj) => {
      if (obj === this.skyMesh) return;
      obj.visible = visibility[idx];
      idx++;
    });
    this.scene.background = tempBg;
    this.scene.fog = tempFog;

    const envMap = pmremGenerator.fromCubemap(cubeRenderTarget.texture).texture;
    this.scene.environment = envMap;
    cubeRenderTarget.dispose();
    pmremGenerator.dispose();
  }

  // ─── Seabed & Animated Procedural Caustics ───
  private initSeabedAndCaustics() {
    const seabedGeo = new THREE.PlaneGeometry(220, 220, 100, 100);
    seabedGeo.rotateX(-Math.PI / 2);

    const vertexShader = `
      uniform float uTime;
      varying vec3 vWorldPos;
      varying vec3 vNormal;
      varying float vRipple;

      float rippleHeight(float x, float z) {
        float r = 0.0;
        r += sin(x * 0.3 + z * 0.2) * 0.35;
        r += cos(x * 0.5 - z * 0.4) * 0.22;
        r += sin((x + z) * 0.15) * 0.18;
        return r;
      }

      void main() {
        vec3 pos = position;
        float rip = rippleHeight(pos.x, pos.z);
        pos.y += rip;
        vRipple = rip;

        float eps = 0.4;
        float rL = rippleHeight(pos.x - eps, pos.z);
        float rR = rippleHeight(pos.x + eps, pos.z);
        float rD = rippleHeight(pos.x, pos.z - eps);
        float rU = rippleHeight(pos.x, pos.z + eps);
        vec3 n = normalize(vec3(rL - rR, 2.0 * eps, rD - rU));

        vNormal = n;
        vWorldPos = pos;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `;

    const fragmentShader = `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uSandColor;
      uniform vec3 uDeepSandColor;
      uniform vec3 uCausticsColor;
      varying vec3 vWorldPos;
      varying vec3 vNormal;
      varying float vRipple;

      float causticsPattern(vec2 p, float t) {
        vec2 p1 = p * 0.4 + vec2(t * 0.6, t * 0.4);
        vec2 p2 = p * 0.5 - vec2(t * 0.5, -t * 0.7);
        vec2 p3 = p * 0.3 + vec2(-t * 0.3, t * 0.8);

        float c1 = sin(p1.x * 2.0 + p1.y * 3.0) + cos(p1.x * 3.0 - p1.y * 2.0);
        float c2 = sin(p2.x * 3.5 - p2.y * 2.5) + cos(p2.x * 2.5 + p2.y * 3.5);
        float c3 = sin(p3.x * 1.8 + p3.y * 2.2) + cos(p3.x * 2.8 - p3.y * 1.8);

        float caustics = pow(abs(c1 + c2 + c3) * 0.33, 3.5);
        return clamp(caustics * 2.2, 0.0, 1.0);
      }

      void main() {
        vec3 N = normalize(vNormal);
        float lightDot = max(0.0, dot(N, uSunDir));

        float ripFactor = vRipple * 0.5 + 0.5;
        vec3 sandBase = mix(uDeepSandColor, uSandColor, ripFactor);
        sandBase *= (0.4 + lightDot * 0.6);

        float caustics = causticsPattern(vWorldPos.xz, uTime * 1.2);
        vec3 causticsLight = uCausticsColor * caustics * lightDot * 1.5;

        vec3 finalColor = sandBase + causticsLight;

        float dist = length(vWorldPos.xz);
        float underwaterFog = smoothstep(30.0, 95.0, dist);
        vec3 fogColor = vec3(0.04, 0.12, 0.22);
        finalColor = mix(finalColor, fogColor, underwaterFog * 0.85);

        gl_FragColor = vec4(finalColor, 1.0);
      }
    `;

    this.seabedMaterial = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uSunDir: { value: new THREE.Vector3(0.35, 0.18, -0.92).normalize() },
        uSunColor: { value: new THREE.Color(0xffd9a0) },
        uSandColor: { value: new THREE.Color(0x948259) },
        uDeepSandColor: { value: new THREE.Color(0x4a422d) },
        uCausticsColor: { value: new THREE.Color(0x44eeff) },
      },
    });

    this.seabedMesh = new THREE.Mesh(seabedGeo, this.seabedMaterial);
    this.seabedMesh.position.y = -7.5;
    this.seabedMesh.receiveShadow = true;
    this.scene.add(this.seabedMesh);

    this.initUnderwaterScenery();
  }

  private initUnderwaterScenery() {
    const rockGroup = new THREE.Group();
    const rockMat = new THREE.MeshStandardMaterial({
      color: 0x3d3a33,
      roughness: 0.85,
      metalness: 0.1,
    });
    const coralMat1 = new THREE.MeshStandardMaterial({
      color: 0xe85d4e,
      roughness: 0.6,
      emissive: 0x551111,
      emissiveIntensity: 0.3,
    });
    const coralMat2 = new THREE.MeshStandardMaterial({
      color: 0x3aa89b,
      roughness: 0.5,
      emissive: 0x003333,
      emissiveIntensity: 0.4,
    });

    for (let i = 0; i < 14; i++) {
      const scale = 1.2 + Math.random() * 2.5;
      const rockGeo = new THREE.DodecahedronGeometry(scale, 1);
      const rock = new THREE.Mesh(rockGeo, rockMat);
      const angle = (i / 14) * Math.PI * 2 + Math.random() * 0.4;
      const dist = 12 + Math.random() * 45;
      rock.position.set(
        Math.cos(angle) * dist,
        -7.0 + scale * 0.4,
        Math.sin(angle) * dist
      );
      rock.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
      rockGroup.add(rock);

      if (i % 2 === 0) {
        const coralGeo = new THREE.ConeGeometry(0.4 * scale, 1.2 * scale, 5);
        const coral = new THREE.Mesh(coralGeo, i % 4 === 0 ? coralMat1 : coralMat2);
        coral.position.set(rock.position.x + 0.3, rock.position.y + scale * 0.6, rock.position.z);
        rockGroup.add(coral);
      }
    }
    this.scene.add(rockGroup);
  }

  // ─── God Rays (volumetric light cones from sun) ───
  private initGodRays() {
    const rayGroup = new THREE.Group();
    const rayMat = new THREE.MeshBasicMaterial({
      color: 0xffd699,
      transparent: true,
      opacity: 0.06,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    for (let i = 0; i < 5; i++) {
      const rayGeo = new THREE.ConeGeometry(2 + i * 0.8, 60, 8, 1, true);
      const ray = new THREE.Mesh(rayGeo, rayMat.clone());
      (ray.material as THREE.MeshBasicMaterial).opacity = 0.04 + i * 0.01;
      ray.position.set(25 + i * 2, 30, -40 - i * 1);
      ray.rotation.z = Math.PI * 0.15;
      ray.rotation.x = -Math.PI * 0.1 + i * 0.05;
      rayGroup.add(ray);
    }
    this.godRayGroup = rayGroup;
    this.scene.add(rayGroup);
  }

  // ─── Foam Bubbles ───
  private initFoamBubbles() {
    this.foamBubbles = new FoamBubbles(this.scene);
  }

  // ─── Speed Lines ───
  private initSpeedLines() {
    this.speedLines = new SpeedLines(this.scene);
  }

  // ─── Ocean Shader with Gerstner waves + fresnel + sky reflection ───
  private initOceanShader() {
    const ocean = createOcean(this.scene);
    this.oceanMesh = ocean.mesh;
    this.oceanGeometry = ocean.geometry;
    this.oceanMaterial = ocean.material;
  }

  // ─── Sun with glow halo ───
  private initSun() {
    const sunGeo = new THREE.SphereGeometry(5, 16, 16);
    const sunMat = new THREE.MeshBasicMaterial({
      color: 0xffeebb,
      transparent: true,
      opacity: 0.95,
    });
    this.sunMesh = new THREE.Mesh(sunGeo, sunMat);
    this.sunMesh.position.set(30, 28, -40);
    this.scene.add(this.sunMesh);

    for (let i = 0; i < 3; i++) {
      const glowSize = 8 + i * 6;
      const glowOpacity = 0.12 - i * 0.03;
      const glowGeo = new THREE.SphereGeometry(glowSize, 8, 8);
      const glowMat = new THREE.MeshBasicMaterial({
        color: 0xffcc66,
        transparent: true,
        opacity: glowOpacity,
        depthWrite: false,
      });
      const glow = new THREE.Mesh(glowGeo, glowMat);
      glow.position.copy(this.sunMesh.position);
      this.scene.add(glow);
    }
  }

  // ─── Birds ───
  private initBirds() {
    this.birdGroup = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const bird = new THREE.Group();
      const birdMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });

      const body = new THREE.Mesh(new THREE.SphereGeometry(0.18, 6, 4), birdMat);
      bird.add(body);

      const wingGeo = new THREE.PlaneGeometry(0.6, 0.2);
      const wingL = new THREE.Mesh(wingGeo, birdMat);
      wingL.position.set(-0.3, 0, 0);
      wingL.rotation.y = Math.PI / 2;
      bird.add(wingL);

      const wingR = new THREE.Mesh(wingGeo, birdMat);
      wingR.position.set(0.3, 0, 0);
      wingR.rotation.y = Math.PI / 2;
      bird.add(wingR);

      bird.userData = {
        wingL, wingR,
        baseY: 10 + Math.random() * 8,
        angle: (i / 6) * Math.PI * 2,
        radius: 15 + Math.random() * 15,
        speed: 0.15 + Math.random() * 0.1,
        diveTimer: Math.random() * 10,
        diving: false,
        diveY: 0,
      };

      this.birdList.push(bird);
      this.birdGroup.add(bird);
    }
    this.scene.add(this.birdGroup);
  }

  // ─── Buoys ───
  private initBuoys() {
    this.buoyGroup = new THREE.Group();
    const buoyPositions = [
      { x: 8, z: 18 },
      { x: -12, z: 25 },
      { x: 20, z: -15 },
      { x: -25, z: -10 },
      { x: 0, z: 30 },
    ];

    buoyPositions.forEach((pos) => {
      const buoy = new THREE.Group();

      const bodyMat = new THREE.MeshStandardMaterial({ color: 0xff2200, roughness: 0.3, metalness: 0.1 });
      const stripeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, metalness: 0.1 });
      const poleMat = new THREE.MeshStandardMaterial({ color: 0x333333, roughness: 0.6, metalness: 0.4 });

      const body = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 8), bodyMat);
      body.scale.set(1, 0.7, 1);
      buoy.add(body);

      const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.04, 8, 16), stripeMat);
      stripe.rotation.x = Math.PI / 2;
      buoy.add(stripe);

      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 6), poleMat);
      pole.position.y = 0.5;
      buoy.add(pole);

      const topBall = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 4), poleMat);
      topBall.position.y = 0.95;
      buoy.add(topBall);

      buoy.position.set(pos.x, 0.3, pos.z);
      buoy.userData = { baseY: 0.3, phase: Math.random() * Math.PI * 2 };
      this.buoyGroup.add(buoy);
    });

    this.scene.add(this.buoyGroup);
  }

  // ─── Spray Particles ───
  private initSprayParticles() {
    this.sprayGroup = new THREE.Group();
    const count = 120;
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const lifetimes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = 0;
      positions[i * 3 + 1] = -10;
      positions[i * 3 + 2] = 0;
      velocities[i * 3] = 0;
      velocities[i * 3 + 1] = 0;
      velocities[i * 3 + 2] = 0;
      lifetimes[i] = 0;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      color: 0xeeffff,
      size: 0.12,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.sprayParticles = new THREE.Points(geo, mat);
    this.sprayParticles.userData = { velocities, lifetimes, nextIndex: 0 };
    this.sprayGroup.add(this.sprayParticles);
    this.scene.add(this.sprayGroup);
  }

  private emitSpray(x: number, z: number, y: number, count: number, speed: number) {
    if (!this.sprayParticles) return;
    const positions = this.sprayParticles.geometry.attributes.position.array as Float32Array;
    const { velocities, lifetimes, nextIndex } = this.sprayParticles.userData;

    for (let i = 0; i < count; i++) {
      const idx = (nextIndex as number) % 120;
      positions[idx * 3] = x + (Math.random() - 0.5) * 1.5;
      positions[idx * 3 + 1] = y + Math.random() * 0.3;
      positions[idx * 3 + 2] = z + (Math.random() - 0.5) * 1.5;

      (velocities as Float32Array)[idx * 3] = (Math.random() - 0.5) * speed * 0.8;
      (velocities as Float32Array)[idx * 3 + 1] = speed * (0.8 + Math.random() * 1.2);
      (velocities as Float32Array)[idx * 3 + 2] = (Math.random() - 0.5) * speed * 0.8;
      (lifetimes as Float32Array)[idx] = 0.6 + Math.random() * 0.6;

      (this.sprayParticles.userData.nextIndex as number)++;
    }
    this.sprayParticles.geometry.attributes.position.needsUpdate = true;
  }

  // ─── Rod cursor ───
  private initRodCursor() {
    this.rodCursor = new THREE.Group();

    const cursorMat = new THREE.MeshBasicMaterial({
      color: 0x66ffff,
      transparent: true,
      opacity: 0.6,
    });
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 12), cursorMat);
    this.rodCursor.add(sphere);

    const ringGeo = new THREE.RingGeometry(0.4, 0.7, 20);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x66ffff, transparent: true, opacity: 0.3, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.y = 0.02;
    this.rodCursor.add(ring);

    const ring2Geo = new THREE.RingGeometry(0.8, 1.2, 20);
    ring2Geo.rotateX(-Math.PI / 2);
    const ring2 = new THREE.Mesh(ring2Geo, ringMat.clone());
    (ring2.material as THREE.MeshBasicMaterial).opacity = 0.15;
    ring2.position.y = 0.01;
    ring2.name = 'pulseRing';
    this.rodCursor.add(ring2);

    this.rodCursor.position.copy(this.rodCursorWorld);
    this.scene.add(this.rodCursor);
  }

  // ─── Upgraded PBR Background Islands + Lighthouse Landmark ───
  private initBackgroundIslands() {
    this.backgroundIslands = new THREE.Group();

    // ─── PBR Materials (upgraded to MeshPhysicalMaterial) ───
    const wetSandMat = new THREE.MeshPhysicalMaterial({
      color: 0xc2b07e,
      roughness: 0.3,
      metalness: 0.05,
      clearcoat: 0.3,
      clearcoatRoughness: 0.4,
    });
    const drySandMat = new THREE.MeshPhysicalMaterial({
      color: 0xdfd096,
      roughness: 0.8,
      clearcoat: 0.1,
    });
    const rockMat = new THREE.MeshPhysicalMaterial({
      color: 0x4a4842,
      roughness: 0.9,
      metalness: 0.1,
      clearcoat: 0.05,
    });
    const mossRockMat = new THREE.MeshPhysicalMaterial({
      color: 0x3d5a42,
      roughness: 0.8,
      clearcoat: 0.1,
    });
    const trunkMat = new THREE.MeshPhysicalMaterial({
      color: 0x5c4028,
      roughness: 0.75,
      clearcoat: 0.15,
    });
    const leafMat = new THREE.MeshPhysicalMaterial({
      color: 0x2d7a3e,
      roughness: 0.45,
      metalness: 0.05,
      clearcoat: 0.25,
      clearcoatRoughness: 0.5,
    });
    const bushMat = new THREE.MeshPhysicalMaterial({
      color: 0x388e4a,
      roughness: 0.6,
      clearcoat: 0.15,
    });

    // Helper for refined Palm Tree
    const createPalmTree = (x: number, y: number, z: number) => {
      const tree = new THREE.Group();
      // Segmented trunk with rings
      const trunkSegments = 5;
      for (let s = 0; s < trunkSegments; s++) {
        const tFrac = s / trunkSegments;
        const segRadius = 0.45 - tFrac * 0.2;
        const segHeight = 4.5 / trunkSegments;
        const trunkSeg = new THREE.Mesh(
          new THREE.CylinderGeometry(segRadius, segRadius + 0.04, segHeight, 12),
          trunkMat
        );
        trunkSeg.position.y = 2.25 - 2.25 + segHeight * (s + 0.5);
        trunkSeg.position.x = Math.sin(tFrac * 2.5) * 0.15;
        trunkSeg.castShadow = true;
        trunkSeg.receiveShadow = true;
        tree.add(trunkSeg);
      }

      // Coconut cluster
      for (let c = 0; c < 3; c++) {
        const coconut = new THREE.Mesh(
          new THREE.SphereGeometry(0.22, 10, 8),
          new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.7 })
        );
        const cAngle = (c / 3) * Math.PI * 2;
        coconut.position.set(Math.cos(cAngle) * 0.35, 2.1, Math.sin(cAngle) * 0.35);
        coconut.castShadow = true;
        tree.add(coconut);
      }

      // Fronds (more detailed cones)
      for (let i = 0; i < 8; i++) {
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.38, 3.0, 6), leafMat);
        const angle = (i / 8) * Math.PI * 2;
        leaf.position.set(Math.cos(angle) * 1.1, 4.3 + Math.sin(angle) * 0.1, Math.sin(angle) * 1.1);
        leaf.rotation.z = Math.cos(angle) * 0.7 + 0.35;
        leaf.rotation.x = Math.sin(angle) * 0.7;
        leaf.rotation.y = angle;
        leaf.castShadow = true;
        tree.add(leaf);
      }
      // Center crown
      const crown = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), leafMat);
      crown.position.y = 4.3;
      crown.scale.y = 0.5;
      tree.add(crown);

      tree.position.set(x, y, z);
      return tree;
    };

    // ─── Island 1: Main Island with Lighthouse ───
    const island1Group = new THREE.Group();

    // Base wet sand (higher segment count for smoother curves)
    const island1Wet = new THREE.Mesh(new THREE.CylinderGeometry(12, 16, 2.5, 32), wetSandMat);
    island1Wet.position.set(-38, 0, -45);
    island1Wet.receiveShadow = true;
    island1Wet.castShadow = true;
    island1Group.add(island1Wet);

    // Terraced dry sand
    const island1Sand = new THREE.Mesh(new THREE.CylinderGeometry(9, 13, 2.5, 28), drySandMat);
    island1Sand.position.set(-38, 1.8, -45);
    island1Sand.receiveShadow = true;
    island1Sand.castShadow = true;
    island1Group.add(island1Sand);

    // Rocky Peak (smoother cone)
    const island1Peak = new THREE.Mesh(new THREE.ConeGeometry(8.5, 9, 24), mossRockMat);
    island1Peak.position.set(-38, 6.0, -45);
    island1Peak.castShadow = true;
    island1Peak.receiveShadow = true;
    island1Group.add(island1Peak);

    // Grass patches on peak
    const grassMat = new THREE.MeshPhysicalMaterial({ color: 0x4a8a3e, roughness: 0.6, clearcoat: 0.2 });
    for (let i = 0; i < 6; i++) {
      const gAngle = Math.random() * Math.PI * 2;
      const gRadius = Math.random() * 5;
      const grass = new THREE.Mesh(new THREE.SphereGeometry(0.6 + Math.random() * 0.5, 12, 10), grassMat);
      grass.scale.y = 0.4;
      grass.position.set(-38 + Math.cos(gAngle) * gRadius, 8.5, -45 + Math.sin(gAngle) * gRadius);
      grass.castShadow = true;
      island1Group.add(grass);
    }

    // Shoreline Boulders (more detail)
    for (let i = 0; i < 10; i++) {
      const angle = (i / 10) * Math.PI * 2 + Math.random() * 0.2;
      const bSize = 0.8 + Math.random() * 1.0;
      const boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(bSize, 2), rockMat);
      boulder.position.set(-38 + Math.cos(angle) * (10 + Math.random() * 2), 0.4, -45 + Math.sin(angle) * (10 + Math.random() * 2));
      boulder.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      boulder.castShadow = true;
      boulder.receiveShadow = true;
      island1Group.add(boulder);
    }

    // Island 1 Palms & Bushes
    island1Group.add(createPalmTree(-42, 2.5, -42));
    island1Group.add(createPalmTree(-34, 2.5, -48));
    island1Group.add(createPalmTree(-36, 2.5, -40));

    // Bushes (smoother spheres)
    for (let i = 0; i < 6; i++) {
      const bush = new THREE.Mesh(new THREE.SphereGeometry(0.8 + Math.random() * 0.4, 12, 10), bushMat);
      bush.scale.y = 0.7;
      const bAngle = (i / 6) * Math.PI * 2;
      bush.position.set(-38 + Math.cos(bAngle) * 6, 3.2, -45 + Math.sin(bAngle) * 6);
      bush.castShadow = true;
      bush.receiveShadow = true;
      island1Group.add(bush);
    }

    // ─── Lighthouse Landmark on Main Island Peak ───
    const lighthouse = new THREE.Group();

    const whiteMat = new THREE.MeshPhysicalMaterial({ color: 0xf0f0f0, roughness: 0.4, clearcoat: 0.3 });
    const redMat = new THREE.MeshPhysicalMaterial({ color: 0xd4382c, roughness: 0.4, clearcoat: 0.3 });
    const lhRoofMat = new THREE.MeshPhysicalMaterial({ color: 0x222226, roughness: 0.3, metalness: 0.7, clearcoat: 0.6 });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xeeffff,
      roughness: 0.05,
      transparent: true,
      opacity: 0.5,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      emissive: 0xfff4cc,
      emissiveIntensity: 0.5,
    });

    // Alternating octagonal striped tower (smoother)
    for (let i = 0; i < 5; i++) {
      const secMat = i % 2 === 0 ? whiteMat : redMat;
      const secGeo = new THREE.CylinderGeometry(0.9 - i * 0.08, 1.05 - i * 0.08, 1.2, 16);
      const sec = new THREE.Mesh(secGeo, secMat);
      sec.position.y = 0.6 + i * 1.2;
      sec.castShadow = true;
      sec.receiveShadow = true;
      lighthouse.add(sec);
    }

    // Balcony Deck & Railing
    const balcony = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.15, 16), lhRoofMat);
    balcony.position.y = 6.65;
    balcony.castShadow = true;
    lighthouse.add(balcony);

    // Balcony railing posts
    for (let i = 0; i < 12; i++) {
      const rAngle = (i / 12) * Math.PI * 2;
      const rPost = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 6), lhRoofMat);
      rPost.position.set(Math.cos(rAngle) * 1.15, 6.9, Math.sin(rAngle) * 1.15);
      lighthouse.add(rPost);
    }

    // Glass Lamp House
    const lampHouse = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.9, 16), glassMat);
    lampHouse.position.y = 7.15;
    lighthouse.add(lampHouse);

    // Roof Cone
    const lhRoof = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.8, 16), lhRoofMat);
    lhRoof.position.y = 8.0;
    lhRoof.castShadow = true;
    lighthouse.add(lhRoof);

    // Weather vane on top
    const vane = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.02, 0.08), lhRoofMat);
    vane.position.y = 8.5;
    lighthouse.add(vane);
    const vanePole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.3, 6), lhRoofMat);
    vanePole.position.y = 8.35;
    lighthouse.add(vanePole);

    // Inner Lamp Bulb PointLight
    const lhLight = new THREE.PointLight(0xfff4cc, 2.5, 35);
    lhLight.position.y = 7.15;
    lighthouse.add(lhLight);

    // Rotating Spotlight Beam Group
    this.lighthouseBeamGroup = new THREE.Group();
    this.lighthouseBeamGroup.position.set(0, 7.15, 0);

    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xfff4c2,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const beamGeo = new THREE.ConeGeometry(8, 40, 16, 1, true);
    beamGeo.rotateX(Math.PI / 2);
    beamGeo.translate(0, 0, 20);

    const beamMesh = new THREE.Mesh(beamGeo, beamMat);
    this.lighthouseBeamGroup.add(beamMesh);

    const spotLight = new THREE.SpotLight(0xfff4c2, 3.0, 50, Math.PI / 8, 0.5, 1);
    spotLight.position.set(0, 0, 0);
    spotLight.target.position.set(0, -3, 30);
    this.lighthouseBeamGroup.add(spotLight);
    this.lighthouseBeamGroup.add(spotLight.target);

    lighthouse.add(this.lighthouseBeamGroup);
    lighthouse.position.set(-38, 9.8, -44);
    island1Group.add(lighthouse);

    this.backgroundIslands.add(island1Group);

    // ─── Island 2: Larger structured island ───
    const island2Group = new THREE.Group();

    const island2Wet = new THREE.Mesh(new THREE.CylinderGeometry(15, 19, 2.5, 32), wetSandMat);
    island2Wet.position.set(35, 0, -55);
    island2Wet.receiveShadow = true;
    island2Wet.castShadow = true;
    island2Group.add(island2Wet);

    // Terraced dry sand for island 2
    const island2Sand = new THREE.Mesh(new THREE.CylinderGeometry(11, 15, 2.0, 28), drySandMat);
    island2Sand.position.set(35, 1.8, -55);
    island2Sand.receiveShadow = true;
    island2Group.add(island2Sand);

    const island2Peak = new THREE.Mesh(new THREE.ConeGeometry(13, 11, 20), rockMat);
    island2Peak.position.set(35, 5.5, -55);
    island2Peak.castShadow = true;
    island2Peak.receiveShadow = true;
    island2Group.add(island2Peak);

    // Moss patches on island 2
    const mossPatchMat = new THREE.MeshPhysicalMaterial({ color: 0x4a7a42, roughness: 0.7, clearcoat: 0.15 });
    for (let i = 0; i < 4; i++) {
      const mAngle = Math.random() * Math.PI * 2;
      const mRadius = Math.random() * 8;
      const moss = new THREE.Mesh(new THREE.SphereGeometry(1.2 + Math.random() * 0.8, 12, 10), mossPatchMat);
      moss.scale.y = 0.3;
      moss.position.set(35 + Math.cos(mAngle) * mRadius, 8.5, -55 + Math.sin(mAngle) * mRadius);
      moss.castShadow = true;
      island2Group.add(moss);
    }

    // Shoreline boulders for island 2
    for (let i = 0; i < 8; i++) {
      const bAngle = (i / 8) * Math.PI * 2 + Math.random() * 0.3;
      const bSize = 0.8 + Math.random() * 0.8;
      const boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(bSize, 2), rockMat);
      boulder.position.set(35 + Math.cos(bAngle) * (14 + Math.random() * 2), 0.4, -55 + Math.sin(bAngle) * (14 + Math.random() * 2));
      boulder.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      boulder.castShadow = true;
      island2Group.add(boulder);
    }

    island2Group.add(createPalmTree(32, 2.2, -50));
    island2Group.add(createPalmTree(38, 2.2, -58));
    island2Group.add(createPalmTree(36, 2.2, -52));

    this.backgroundIslands.add(island2Group);

    // ─── Island 3: Reef Sandbar ───
    const island3Group = new THREE.Group();
    const island3Base = new THREE.Mesh(new THREE.CylinderGeometry(6, 8, 2, 20), wetSandMat);
    island3Base.position.set(-20, 0, -60);
    island3Base.receiveShadow = true;
    island3Base.castShadow = true;
    island3Group.add(island3Base);

    const island3Top = new THREE.Mesh(new THREE.CylinderGeometry(4, 6, 1.2, 16), drySandMat);
    island3Top.position.set(-20, 1.4, -60);
    island3Top.receiveShadow = true;
    island3Group.add(island3Top);

    island3Group.add(createPalmTree(-20, 1.2, -60));
    this.backgroundIslands.add(island3Group);

    // ─── Animated clouds (smoother spheres) ───
    const cloudMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.75,
      roughness: 1,
      clearcoat: 0,
    });
    for (let i = 0; i < 8; i++) {
      const cloudGroup = new THREE.Group();
      for (let j = 0; j < 4 + Math.floor(Math.random() * 3); j++) {
        const puff = new THREE.Mesh(
          new THREE.SphereGeometry(2 + Math.random() * 1.5, 12, 8),
          cloudMat
        );
        puff.position.set(j * 1.8 - 2.5, Math.random() * 0.5, Math.random() * 1.5);
        puff.scale.y = 0.7;
        cloudGroup.add(puff);
      }
      cloudGroup.position.set(
        (Math.random() - 0.5) * 80,
        14 + Math.random() * 8,
        -25 - Math.random() * 40
      );
      cloudGroup.userData.driftSpeed = 0.3 + Math.random() * 0.3;
      this.backgroundIslands.add(cloudGroup);
    }

    this.scene.add(this.backgroundIslands);
  }

  // ─── Boat with fisherman ───
  private initBoatAndFisherman() {
    this.boatGroup = new THREE.Group();

    // ─── PBR Materials (upgraded to MeshPhysicalMaterial for richer surfaces) ───
    const hullMat = new THREE.MeshPhysicalMaterial({
      color: 0xa0633a,
      roughness: 0.55,
      metalness: 0.1,
      clearcoat: 0.3,
      clearcoatRoughness: 0.4,
    });
    const hullDarkMat = new THREE.MeshPhysicalMaterial({
      color: 0x5a3520,
      roughness: 0.75,
      metalness: 0.05,
      clearcoat: 0.15,
    });
    const deckMat = new THREE.MeshPhysicalMaterial({
      color: 0xd4a070,
      roughness: 0.5,
      metalness: 0.0,
      clearcoat: 0.1,
    });
    const stripeMat = new THREE.MeshPhysicalMaterial({
      color: 0xeeeeee,
      roughness: 0.35,
      metalness: 0.2,
      clearcoat: 0.6,
    });
    const metalMat = new THREE.MeshPhysicalMaterial({
      color: 0xdcdccd,
      roughness: 0.2,
      metalness: 0.9,
      clearcoat: 0.5,
    });
    const ropeMat = new THREE.MeshStandardMaterial({
      color: 0xb89a6a,
      roughness: 0.95,
    });

    // ─── Hull with refined tapered bow/stern ───
    const hullShape = new THREE.Shape();
    hullShape.moveTo(-1.5, -2.5);
    hullShape.lineTo(-1.5, 2.0);
    hullShape.quadraticCurveTo(-1.5, 3.0, -0.8, 3.5);
    hullShape.lineTo(0.8, 3.5);
    hullShape.quadraticCurveTo(1.5, 3.0, 1.5, 2.0);
    hullShape.lineTo(1.5, -2.5);
    hullShape.quadraticCurveTo(1.5, -3.2, 0.8, -3.2);
    hullShape.lineTo(-0.8, -3.2);
    hullShape.quadraticCurveTo(-1.5, -3.2, -1.5, -2.5);
    const hullExtrudeSettings = { depth: 1.1, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 4, curveSegments: 24 };
    const hullGeo = new THREE.ExtrudeGeometry(hullShape, hullExtrudeSettings);
    hullGeo.rotateX(-Math.PI / 2);
    hullGeo.translate(0, -0.5, 0);
    hullGeo.computeVertexNormals();
    const hull = new THREE.Mesh(hullGeo, hullMat);
    hull.castShadow = true;
    hull.receiveShadow = true;
    this.boatGroup.add(hull);

    // ─── Hull inner shell (gives thickness illusion from deck view) ───
    const innerShellGeo = new THREE.ExtrudeGeometry(hullShape, { depth: 0.95, bevelEnabled: false, curveSegments: 20 });
    innerShellGeo.rotateX(-Math.PI / 2);
    innerShellGeo.translate(0, -0.45, 0);
    innerShellGeo.scale(0.92, 0.92, 0.92);
    const innerShell = new THREE.Mesh(innerShellGeo, hullDarkMat);
    innerShell.receiveShadow = true;
    this.boatGroup.add(innerShell);

    // ─── Refined waterline stripe ───
    const stripeGeo = new THREE.BoxGeometry(3.08, 0.15, 7.1, 2, 1, 16);
    const stripe = new THREE.Mesh(stripeGeo, stripeMat);
    stripe.position.y = -0.3;
    stripe.castShadow = true;
    this.boatGroup.add(stripe);

    // ─── Hull bottom keel ───
    const keelGeo = new THREE.BoxGeometry(0.5, 0.4, 6.0, 2, 1, 8);
    const keel = new THREE.Mesh(keelGeo, hullDarkMat);
    keel.position.y = -0.85;
    keel.castShadow = true;
    this.boatGroup.add(keel);

    // ─── Deck floor with beveled edges ───
    const deckGeo = new THREE.BoxGeometry(2.8, 0.1, 6.5, 4, 1, 8);
    const deck = new THREE.Mesh(deckGeo, deckMat);
    deck.position.y = 0.5;
    deck.receiveShadow = true;
    deck.castShadow = true;
    this.boatGroup.add(deck);

    // ─── Deck planks (more refined) ───
    const plankDarkMat = new THREE.MeshStandardMaterial({ color: 0x8a5a35, roughness: 0.7 });
    for (let i = 0; i < 7; i++) {
      const plankGeo = new THREE.BoxGeometry(2.85, 0.008, 0.04, 1, 1, 1);
      const plank = new THREE.Mesh(plankGeo, plankDarkMat);
      plank.position.set(0, 0.56, -3.0 + i * 1.0);
      this.boatGroup.add(plank);
    }

    // ─── Cabin / wheelhouse (rounded edges) ───
    const cabinMat = new THREE.MeshPhysicalMaterial({
      color: 0xf0e8d8,
      roughness: 0.4,
      metalness: 0.05,
      clearcoat: 0.3,
    });
    const cabinGeo = new THREE.BoxGeometry(2.2, 1.0, 1.8, 4, 2, 4);
    const cabin = new THREE.Mesh(cabinGeo, cabinMat);
    cabin.position.set(0, 1.05, -1.0);
    cabin.castShadow = true;
    cabin.receiveShadow = true;
    this.boatGroup.add(cabin);

    // ─── Cabin roof with overhang ───
    const roofGeo = new THREE.BoxGeometry(2.5, 0.12, 2.1, 4, 1, 4);
    const roofMat = new THREE.MeshPhysicalMaterial({ color: 0x8a4530, roughness: 0.6, metalness: 0.1, clearcoat: 0.2 });
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.set(0, 1.6, -1.0);
    roof.castShadow = true;
    this.boatGroup.add(roof);

    // ─── Cabin windows (glass with env reflection) ───
    const windowMat = new THREE.MeshPhysicalMaterial({
      color: 0x88ccee,
      roughness: 0.05,
      metalness: 0.3,
      transmission: 0.0,
      transparent: true,
      opacity: 0.65,
      emissive: 0x446688,
      emissiveIntensity: 0.3,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.5,
    });
    const winFrameMat = new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.4, metalness: 0.6 });
    for (let i = 0; i < 3; i++) {
      // Front windows
      const winGeo = new THREE.BoxGeometry(0.38, 0.48, 0.06, 2, 2, 1);
      const win = new THREE.Mesh(winGeo, windowMat);
      win.position.set(-0.7 + i * 0.7, 1.15, -1.91);
      this.boatGroup.add(win);
      // Window frames
      const frameGeo = new THREE.BoxGeometry(0.42, 0.52, 0.04, 1, 1, 1);
      const frame = new THREE.Mesh(frameGeo, winFrameMat);
      frame.position.set(-0.7 + i * 0.7, 1.15, -1.93);
      frame.scale.z = 0.5;
      this.boatGroup.add(frame);
      // Back windows
      const winB = new THREE.Mesh(winGeo.clone(), windowMat);
      winB.position.set(-0.7 + i * 0.7, 1.15, -0.09);
      this.boatGroup.add(winB);
      const frameB = new THREE.Mesh(frameGeo.clone(), winFrameMat);
      frameB.position.set(-0.7 + i * 0.7, 1.15, -0.07);
      frameB.scale.z = 0.5;
      this.boatGroup.add(frameB);
    }

    // ─── Railing (more posts + top rail) ───
    const railMat = metalMat;
    const railHeight = 0.6;
    const postPositions = [
      [-1.2, 0.0], [1.2, 0.0], [-1.2, 2.5], [1.2, 2.5], [-1.2, -2.0], [1.2, -2.0],
    ];
    for (const [px, pz] of postPositions) {
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.04, railHeight, 8),
        railMat
      );
      post.position.set(px, 1.35, pz);
      post.castShadow = true;
      this.boatGroup.add(post);
    }
    // Top rail along sides
    const topRailL = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 4.8, 8), railMat);
    topRailL.rotation.x = Math.PI / 2;
    topRailL.position.set(-1.2, 1.65, 0.25);
    this.boatGroup.add(topRailL);
    const topRailR = topRailL.clone();
    topRailR.position.x = 1.2;
    this.boatGroup.add(topRailR);

    // ─── Bow railing ───
    const bowRail = new THREE.Mesh(
      new THREE.TorusGeometry(0.8, 0.04, 8, 16, Math.PI),
      railMat
    );
    bowRail.rotation.x = -Math.PI / 2;
    bowRail.rotation.z = -Math.PI / 2;
    bowRail.position.set(0, 1.35, 3.0);
    bowRail.scale.set(1.5, 1, 1);
    this.boatGroup.add(bowRail);

    // ─── Lantern on mast ───
    const mastGeo = new THREE.CylinderGeometry(0.06, 0.08, 2.5, 12);
    const mast = new THREE.Mesh(mastGeo, metalMat);
    mast.position.set(0, 2.3, -1.0);
    mast.castShadow = true;
    this.boatGroup.add(mast);

    // Mast crossbar (yardarm)
    const yardarm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 8), metalMat);
    yardarm.rotation.z = Math.PI / 2;
    yardarm.position.set(0, 3.2, -1.0);
    this.boatGroup.add(yardarm);

    const lanternMat = new THREE.MeshPhysicalMaterial({
      color: 0xfff0c0,
      emissive: 0xffaa44,
      emissiveIntensity: 2.5,
      roughness: 0.15,
      metalness: 0.1,
      clearcoat: 1.0,
      transmission: 0.3,
      transparent: true,
      opacity: 0.9,
    });
    const lanternGeo = new THREE.SphereGeometry(0.22, 16, 12);
    const lantern = new THREE.Mesh(lanternGeo, lanternMat);
    lantern.position.set(0, 3.0, -1.0);
    this.boatGroup.add(lantern);

    const lanternLight = new THREE.PointLight(0xffaa44, 1.8, 14, 1.5);
    lanternLight.position.set(0, 3.0, -1.0);
    this.boatGroup.add(lanternLight);

    // Lantern frame
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.4, metalness: 0.7 });
    for (let i = 0; i < 6; i++) {
      const bar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.015, 0.015, 0.48, 6),
        frameMat
      );
      const angle = (i / 6) * Math.PI * 2;
      bar.position.set(Math.cos(angle) * 0.24, 3.0, -1.0 + Math.sin(angle) * 0.24);
      this.boatGroup.add(bar);
    }
    // Lantern top/bottom caps
    const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.04, 12), frameMat);
    capTop.position.set(0, 3.24, -1.0);
    this.boatGroup.add(capTop);
    const capBot = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.04, 12), frameMat);
    capBot.position.set(0, 2.76, -1.0);
    this.boatGroup.add(capBot);

    // ─── Side barrels (more detail) ───
    const barrelMat = new THREE.MeshPhysicalMaterial({
      color: 0x6b4a2a,
      roughness: 0.7,
      metalness: 0.15,
      clearcoat: 0.2,
    });
    const barrelHoopMat = new THREE.MeshStandardMaterial({ color: 0x3a2818, roughness: 0.5, metalness: 0.6 });
    for (let i = 0; i < 2; i++) {
      const z = 0.5 + i * 1.5;
      const barrel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.25, 0.25, 0.55, 16),
        barrelMat
      );
      barrel.position.set(-1.0, 0.85, z);
      barrel.castShadow = true;
      this.boatGroup.add(barrel);
      const barrelTop = new THREE.Mesh(
        new THREE.CylinderGeometry(0.27, 0.27, 0.04, 16),
        barrelHoopMat
      );
      barrelTop.position.set(-1.0, 1.13, z);
      this.boatGroup.add(barrelTop);
      // Barrel hoops
      for (let h = 0; h < 2; h++) {
        const hoop = new THREE.Mesh(
          new THREE.TorusGeometry(0.26, 0.02, 6, 16),
          barrelHoopMat
        );
        hoop.rotation.x = Math.PI / 2;
        hoop.position.set(-1.0, 0.7 + h * 0.3, z);
        this.boatGroup.add(hoop);
      }
    }

    // ─── Fishing net pile (more rings) ───
    const netMat = new THREE.MeshStandardMaterial({ color: 0xddc89a, roughness: 0.95 });
    const netGroup = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.25 + i * 0.08, 0.06, 6, 16),
        netMat
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.set(i * 0.05, i * 0.02, 0);
      netGroup.add(ring);
    }
    netGroup.position.set(1.1, 0.7, 1.0);
    this.boatGroup.add(netGroup);

    // ─── Ship's wheel (helm detail) ───
    const wheelHubMat = new THREE.MeshStandardMaterial({ color: 0x5c4028, roughness: 0.6 });
    const wheelSpokeMat = new THREE.MeshStandardMaterial({ color: 0x8a6840, roughness: 0.5 });
    const wheelHub = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.06, 12), wheelHubMat);
    wheelHub.rotation.x = Math.PI / 2;
    wheelHub.position.set(0, 1.3, -1.95);
    this.boatGroup.add(wheelHub);
    for (let i = 0; i < 8; i++) {
      const spoke = new THREE.Mesh(
        new THREE.CylinderGeometry(0.015, 0.015, 0.4, 6),
        wheelSpokeMat
      );
      spoke.position.set(0, 1.3, -1.95);
      spoke.rotation.z = (i / 8) * Math.PI * 2;
      this.boatGroup.add(spoke);
    }
    const wheelRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.2, 0.02, 6, 16),
      wheelSpokeMat
    );
    wheelRim.position.set(0, 1.3, -1.95);
    this.boatGroup.add(wheelRim);

    // ─── Anchor on bow ───
    const anchorMat = new THREE.MeshStandardMaterial({ color: 0x333333, roughness: 0.4, metalness: 0.8 });
    const anchorShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.6, 8), anchorMat);
    anchorShaft.position.set(0, 0.7, 3.2);
    anchorShaft.rotation.x = Math.PI / 8;
    this.boatGroup.add(anchorShaft);
    const anchorArm = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.03, 6, 12, Math.PI), anchorMat);
    anchorArm.position.set(0, 0.45, 3.3);
    anchorArm.rotation.x = Math.PI / 2 + Math.PI / 8;
    this.boatGroup.add(anchorArm);

    // ─── Fisherman (refined) ───
    this.fishermanGroup = new THREE.Group();
    const shirtMat = new THREE.MeshPhysicalMaterial({ color: 0x2b5b84, roughness: 0.7, clearcoat: 0.15 });
    const vestMat = new THREE.MeshPhysicalMaterial({ color: 0xc44a2a, roughness: 0.6, clearcoat: 0.2 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x3a3a4a, roughness: 0.85 });
    const skinMat = new THREE.MeshPhysicalMaterial({ color: 0xffdbac, roughness: 0.6, clearcoat: 0.1 });
    const hatMat = new THREE.MeshPhysicalMaterial({ color: 0xc2a649, roughness: 0.65, clearcoat: 0.25 });

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.6, 8, 16), shirtMat);
    torso.position.y = 1.55;
    torso.castShadow = true;
    this.fishermanGroup.add(torso);

    const vest = new THREE.Mesh(new THREE.CapsuleGeometry(0.29, 0.35, 6, 12), vestMat);
    vest.position.y = 1.7;
    vest.scale.set(1.02, 1, 1);
    this.fishermanGroup.add(vest);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 16), skinMat);
    head.position.y = 2.45;
    head.castShadow = true;
    this.fishermanGroup.add(head);

    // Eyes
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
    const pupilMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.1, metalness: 0.3 });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), eyeMat);
    eyeL.position.set(-0.1, 2.48, 0.28);
    this.fishermanGroup.add(eyeL);
    const pupilL = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 6), pupilMat);
    pupilL.position.set(-0.1, 2.48, 0.32);
    this.fishermanGroup.add(pupilL);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.1;
    this.fishermanGroup.add(eyeR);
    const pupilR = pupilL.clone();
    pupilR.position.x = 0.1;
    this.fishermanGroup.add(pupilR);

    // Hat with brim
    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.04, 24), hatMat);
    hatBrim.position.y = 2.65;
    hatBrim.castShadow = true;
    this.fishermanGroup.add(hatBrim);

    const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.38, 0.32, 20), hatMat);
    hatCrown.position.y = 2.82;
    hatCrown.castShadow = true;
    this.fishermanGroup.add(hatCrown);

    // Hat band
    const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.385, 0.385, 0.05, 20), new THREE.MeshStandardMaterial({ color: 0x8a3320, roughness: 0.5 }));
    hatBand.position.y = 2.7;
    this.fishermanGroup.add(hatBand);

    // Arms (capsule shape)
    const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.5, 6, 12), shirtMat);
    armL.position.set(-0.45, 1.6, 0.15);
    armL.rotation.x = -Math.PI / 6;
    armL.castShadow = true;
    this.fishermanGroup.add(armL);

    const armR = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.5, 6, 12), shirtMat);
    armR.position.set(0.45, 1.6, 0.25);
    armR.rotation.x = -Math.PI / 4;
    armR.castShadow = true;
    this.fishermanGroup.add(armR);

    // Hands
    const handMat = skinMat;
    const handR = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), handMat);
    handR.position.set(0.48, 1.25, 0.55);
    this.fishermanGroup.add(handR);

    // Legs
    const legL = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.5, 6, 10), pantsMat);
    legL.position.set(-0.18, 0.85, 0);
    legL.castShadow = true;
    this.fishermanGroup.add(legL);
    const legR = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.5, 6, 10), pantsMat);
    legR.position.set(0.18, 0.85, 0);
    legR.castShadow = true;
    this.fishermanGroup.add(legR);

    // Boots
    const bootMat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.5 });
    const bootL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.15, 0.3), bootMat);
    bootL.position.set(-0.18, 0.45, 0.05);
    bootL.castShadow = true;
    this.fishermanGroup.add(bootL);
    const bootR = bootL.clone();
    bootR.position.x = 0.18;
    this.fishermanGroup.add(bootR);

    // Fishing rod (as Mesh, not Line, for proper 3D thickness)
    const rodMat3D = new THREE.MeshPhysicalMaterial({ color: 0x222222, roughness: 0.3, metalness: 0.5, clearcoat: 0.6 });
    const rodGeo3D = new THREE.CylinderGeometry(0.025, 0.05, 4.5, 12);
    const rodMesh3D = new THREE.Mesh(rodGeo3D, rodMat3D);
    rodMesh3D.rotation.x = Math.PI / 4;
    rodMesh3D.position.set(0.4, 2.0, 1.8);
    rodMesh3D.castShadow = true;
    this.fishermanGroup.add(rodMesh3D);

    // Rod tip guide
    const rodTip = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), metalMat);
    rodTip.position.set(0.4, 2.0 + 4.5 * Math.sin(Math.PI / 4) * 0.5, 1.8 + 4.5 * Math.cos(Math.PI / 4) * 0.5);
    this.fishermanGroup.add(rodTip);

    // Fishing reel
    const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.12, 16), metalMat);
    reel.rotation.z = Math.PI / 2;
    reel.position.set(0.4, 1.7, 0.8);
    reel.castShadow = true;
    this.fishermanGroup.add(reel);
    const reelKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.18, 8), new THREE.MeshStandardMaterial({ color: 0x442222, roughness: 0.5 }));
    reelKnob.rotation.set(0, 0, Math.PI / 2);
    reelKnob.position.set(0.4, 1.7, 0.85);
    this.fishermanGroup.add(reelKnob);

    this.fishermanGroup.position.set(0, 0.3, 1.2);
    this.boatGroup.add(this.fishermanGroup);

    this.scene.add(this.boatGroup);

    const setBoatPos = useGameStore.getState().setBoatPos;
    this.boatMovement = new BoatMovement(
      this.boatGroup,
      {},
      {
        onWake: (event: BoatWakeEvent) => this.spawnWake(event),
        onPositionUpdate: (x, z) => setBoatPos(x, z),
      }
    );
  }

  // ─── Wake Effect ───
  private initWake() {
    this.wakeGroup = new THREE.Group();
    const wakeMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
    });
    for (let i = 0; i < 20; i++) {
      const wake = new THREE.Mesh(new THREE.RingGeometry(0.4, 1.2, 12), wakeMat.clone());
      wake.rotation.x = -Math.PI / 2;
      wake.visible = false;
      wake.userData = { life: 0 };
      this.wakeList.push(wake);
      this.wakeGroup.add(wake);
    }
    this.scene.add(this.wakeGroup);
  }

  private spawnWake(event: BoatWakeEvent) {
    const freeWake = this.wakeList.find((w) => w.userData.life <= 0);
    if (freeWake) {
      freeWake.position.set(event.x, 0.05, event.z);
      freeWake.scale.setScalar(1);
      const mat = freeWake.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.35 + event.intensity * 0.4;
      const s = 0.8 + event.intensity * 0.6;
      freeWake.scale.setScalar(s);
      freeWake.userData.life = 1.0;
      freeWake.visible = true;
    }
  }

  // ─── Bobber & Line ───
  private initBobberAndLine() {
    this.bobberGroup = new THREE.Group();

    const topMat = new THREE.MeshStandardMaterial({ color: 0xff3300, roughness: 0.3 });
    const botMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });

    const topGeo = new THREE.SphereGeometry(0.2, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2);
    const botGeo = new THREE.SphereGeometry(0.2, 12, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);

    const topMesh = new THREE.Mesh(topGeo, topMat);
    const botMesh = new THREE.Mesh(botGeo, botMat);

    this.bobberGroup.add(topMesh);
    this.bobberGroup.add(botMesh);

    const antennaGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.3, 4);
    const antennaMat = new THREE.MeshBasicMaterial({ color: 0xffff00 });
    const antenna = new THREE.Mesh(antennaGeo, antennaMat);
    antenna.position.y = 0.25;
    this.bobberGroup.add(antenna);

    this.bobberGroup.position.set(0, 0, 8);
    this.scene.add(this.bobberGroup);

    // Fishing line
    const lineGeo = new THREE.BufferGeometry();
    const segCount = 11;
    const positions = new Float32Array(segCount * 3);
    lineGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const lineMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 });
    this.rodMesh = new THREE.Line(lineGeo, lineMat);
    this.scene.add(this.rodMesh);

    // Bitten effect rings
    this.bittenEffectGroup = new THREE.Group();
    const rippleGeo = new THREE.RingGeometry(0.3, 0.6, 16);
    rippleGeo.rotateX(-Math.PI / 2);
    const rippleMat = new THREE.MeshBasicMaterial({ color: 0xff3333, transparent: true, opacity: 0.8, side: THREE.DoubleSide });
    const ripple = new THREE.Mesh(rippleGeo, rippleMat);
    this.bittenEffectGroup.add(ripple);
    this.bittenEffectGroup.visible = false;
    this.scene.add(this.bittenEffectGroup);
  }

  // ─── Splash particles ───
  private initParticles() {
    const count = 100;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      positions[i3] = 0;
      positions[i3 + 1] = 0;
      positions[i3 + 2] = 0;
      velocities[i3] = (Math.random() - 0.5) * 4;
      velocities[i3 + 1] = Math.random() * 5 + 2;
      velocities[i3 + 2] = (Math.random() - 0.5) * 4;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.splashParticles = new THREE.Points(geometry, new THREE.PointsMaterial({
      color: 0xaaeeff,
      size: 0.15,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
    }));
    this.splashParticles.userData.velocities = velocities;
    this.splashParticles.userData.life = 0;
    this.splashParticles.visible = false;
    this.scene.add(this.splashParticles);
  }

  private triggerSplash(pos: THREE.Vector3) {
    this.splashParticles.position.copy(pos);
    this.splashParticles.visible = true;
    (this.splashParticles.userData as Record<string, unknown>).life = 1.0;

    const positions = this.splashParticles.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < positions.count; i++) {
      positions.setXYZ(i, 0, 0, 0);
    }
    positions.needsUpdate = true;
  }

  // ─── Swimming fish ───
  private initSwimmingFish() {
    this.fishGroup = new THREE.Group();
    const colors = [0xff6666, 0x4d79ff, 0xffd700, 0x00e699, 0xff944d];

    for (let i = 0; i < 8; i++) {
      const fish = new THREE.Group();
      const bodyMat = new THREE.MeshPhysicalMaterial({
        color: colors[i % colors.length],
        transparent: true,
        opacity: 0.7,
        roughness: 0.2,
        metalness: 0.3,
        clearcoat: 0.6,
        clearcoatRoughness: 0.2,
        iridescence: 0.4,
        iridescenceIOR: 1.3,
        side: THREE.DoubleSide,
      });

      const body = new THREE.Mesh(new THREE.ConeGeometry(0.25, 1.0, 12, 4), bodyMat);
      body.rotateX(Math.PI / 2);
      fish.add(body);

      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.4, 8), bodyMat);
      tail.position.z = -0.6;
      tail.rotateX(Math.PI / 2);
      fish.add(tail);

      // Dorsal fin
      const dorsalFin = new THREE.Mesh(
        new THREE.ConeGeometry(0.1, 0.25, 6),
        bodyMat
      );
      dorsalFin.position.set(0, 0.2, -0.1);
      dorsalFin.rotation.x = Math.PI / 6;
      fish.add(dorsalFin);

      const angle = (i / 8) * Math.PI * 2;
      const radius = 5 + Math.random() * 5;
      fish.position.set(Math.cos(angle) * radius, -1.5, Math.sin(angle) * radius);

      this.swimFishList.push(fish);
      this.fishGroup.add(fish);
    }
    this.scene.add(this.fishGroup);
  }

  // ─── Catch fish animation ───
  private initCatchFish() {
    this.fishEntity = new FishEntity({
      bodyColor: 0x4d79ff,
      finColor: 0x3399cc,
      bellyColor: 0xeeeeee,
      bodyLength: 1.5,
      bodyRadius: 0.35,
    });
    this.catchFish = this.fishEntity.getGroup();
    this.catchAnimation = new CatchAnimation(this.scene, this.fishEntity);
  }

  public setFishingState(state: 'idle' | 'casting' | 'waiting' | 'biting' | 'reeling') {
    const prevState = this.fishingState;
    this.fishingState = state;

    if (state === 'casting') {
      this.castProgress = 0;
      this.lineTargetPos.copy(this.rodCursorWorld);
      this.lineTargetPos.y = 0;
    } else if (state === 'biting') {
      this.bittenEffectGroup.visible = true;
      this.triggerSplash(this.currentBobberPos);
    } else if (state === 'idle' && prevState === 'reeling') {
      this.triggerCatchAnimation();
    } else {
      this.bittenEffectGroup.visible = false;
    }
  }

  private triggerCatchAnimation() {
    const rodTipLocal = new THREE.Vector3(0.4, 3.8, 3.8);
    const rodTipWorld = rodTipLocal.applyMatrix4(this.boatGroup.matrixWorld);
    this.catchAnimProgress = 0;
    this.catchActive = true;
    this.catchAnimation.trigger(
      this.currentBobberPos,
      rodTipWorld,
      () => {
        this.catchActive = false;
        this.catchFish.visible = false;
      }
    );
    this.triggerSplash(this.currentBobberPos);
  }

  // ─── Main animation loop ───
  private animate = () => {
    this.animationFrameId = requestAnimationFrame(this.animate);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.elapsedTime;

    // Update shader time & uniforms
    this.oceanMaterial.uniforms.uTime.value = t;
    this.oceanMaterial.uniforms.uCameraPos.value.copy(this.camera.position);

    if (this.seabedMaterial) {
      this.seabedMaterial.uniforms.uTime.value = t;
    }

    // Rotating Lighthouse Beam
    if (this.lighthouseBeamGroup) {
      this.lighthouseBeamGroup.rotation.y += dt * 0.8;
      const pulse = 0.85 + Math.sin(t * 1.5) * 0.15;
      const beamMat = this.lighthouseBeamGroup.children[0] as THREE.Mesh;
      if (beamMat && beamMat.material instanceof THREE.MeshBasicMaterial) {
        beamMat.material.opacity = 0.18 + pulse * 0.08;
      }
    }

    // Boat Movement (delegated to BoatMovement module)
    let boatVelocity = this.scratchVec.set(0, 0, 0);
    let speedRatio = 0;
    if (this.boatMovement) {
      this.boatMovement.update(dt, this.getWaveHeight.bind(this), t);
      boatVelocity.copy(this.boatMovement.getVelocity());
      const moveSpeed = boatVelocity.length();
      speedRatio = this.boatMovement.getSpeedRatio();
      if (speedRatio === 0) speedRatio = moveSpeed / 6.0;
    }
    const waveY = this.getWaveHeight(this.boatGroup.position.x, this.boatGroup.position.z, t);

    this.oceanMaterial.uniforms.uBoatPos.value.set(this.boatGroup.position.x, this.boatGroup.position.z);

    // Camera Follow & Shake
    const camBack = 10 - speedRatio * 1.5;
    const camHeight = 7 + waveY + speedRatio * 0.5;
    const targetCamX = this.boatGroup.position.x + Math.sin(this.boatGroup.rotation.y) * camBack;
    const targetCamZ = this.boatGroup.position.z + Math.cos(this.boatGroup.rotation.y) * camBack;
    const targetCamY = camHeight;
    this.camera.position.x += (targetCamX - this.camera.position.x) * 0.06;
    this.camera.position.z += (targetCamZ - this.camera.position.z) * 0.06;
    this.camera.position.y += (targetCamY - this.camera.position.y) * 0.06;

    if (speedRatio > 0.1) {
      const shake = speedRatio * 0.04;
      this.cameraShake.set(
        (Math.random() - 0.5) * shake,
        (Math.random() - 0.5) * shake,
        (Math.random() - 0.5) * shake
      );
    } else {
      this.cameraShake.multiplyScalar(0.9);
    }
    this.camera.position.x += this.cameraShake.x;
    this.camera.position.y += this.cameraShake.y;
    this.camera.position.z += this.cameraShake.z;

    this.camera.rotation.z = -boatVelocity.x * 0.008;
    this.camera.lookAt(this.boatGroup.position.x, this.boatGroup.position.y + 1.5, this.boatGroup.position.z);

    // Foam Bubbles (delegated to FoamBubbles module)
    if (this.foamBubbles) {
      this.foamBubbles.update(dt, t, this.boatGroup.position, boatVelocity);
    }

    // Speed Lines (delegated to SpeedLines module)
    if (this.speedLines) {
      this.speedLines.update(dt, speedRatio, this.boatGroup.position, this.boatGroup.rotation.y);
    }

    // Wake Update
    this.wakeList.forEach((wake) => {
      if (wake.userData.life > 0) {
        wake.userData.life -= dt * 0.6;
        wake.scale.setScalar(1 + (1 - wake.userData.life) * 4);
        (wake.material as THREE.MeshBasicMaterial).opacity = wake.userData.life * 0.6;
        if (wake.userData.life <= 0) wake.visible = false;
      }
    });

    // God Ray pulse
    if (this.godRayGroup) {
      this.godRayGroup.children.forEach((ray, i) => {
        const mesh = ray as THREE.Mesh;
        mesh.rotation.z = Math.PI * 0.15 + Math.sin(t * 0.3 + i) * 0.05;
        (mesh.material as THREE.MeshBasicMaterial).opacity = 0.03 + Math.sin(t * 0.5 + i * 0.5) * 0.02;
      });
    }

    // Bird animation
    this.birdList.forEach((bird, i) => {
      const data = bird.userData as Record<string, number>;
      data.angle += dt * data.speed;
      bird.position.x = Math.cos(data.angle) * data.radius;
      bird.position.z = Math.sin(data.angle) * data.radius - 10;

      data.diveTimer -= dt;
      if (data.diveTimer <= 0 && !data.diving) {
        data.diving = 1;
        data.diveY = data.baseY;
      }
      if (data.diving) {
        data.diveY -= dt * 8;
        bird.position.y = Math.max(0.5, data.diveY);
        if (data.diveY <= 1) {
          data.diving = 0;
          data.diveTimer = 5 + Math.random() * 10;
        }
      } else {
        bird.position.y = data.baseY + Math.sin(t * 0.5 + i) * 1.5;
      }

      const flap = Math.sin(t * 5 + i) * 0.6;
      (data.wingL as unknown as THREE.Mesh).rotation.z = flap;
      (data.wingR as unknown as THREE.Mesh).rotation.z = -flap;
      bird.rotation.y = -data.angle + Math.PI / 2;
    });

    // Buoy bobbing
    if (this.buoyGroup) {
      this.buoyGroup.children.forEach((buoy) => {
        const data = buoy.userData as Record<string, number>;
        buoy.position.y = data.baseY + Math.sin(t * 1.2 + data.phase) * 0.08;
        buoy.rotation.z = Math.sin(t * 0.8 + data.phase) * 0.04;
      });
    }

    // Spray particles
    if (this.sprayParticles && speedRatio > 0.25) {
      const positions = this.sprayParticles.geometry.attributes.position.array as Float32Array;
      const { velocities, lifetimes } = this.sprayParticles.userData;
      let activeCount = 0;

      for (let i = 0; i < 120; i++) {
        if ((lifetimes as Float32Array)[i] > 0) {
          activeCount++;
          positions[i * 3] += (velocities as Float32Array)[i * 3] * dt;
          positions[i * 3 + 1] += (velocities as Float32Array)[i * 3 + 1] * dt;
          positions[i * 3 + 2] += (velocities as Float32Array)[i * 3 + 2] * dt;
          (velocities as Float32Array)[i * 3 + 1] -= 3.5 * dt;
          (lifetimes as Float32Array)[i] -= dt;
        }
      }
      this.sprayParticles.geometry.attributes.position.needsUpdate = true;

      if (speedRatio > 0.5 && activeCount < 80) {
        const bx = this.boatGroup.position.x;
        const bz = this.boatGroup.position.z;
        const by = this.boatGroup.position.y;
        this.emitSpray(bx, bz, by, Math.floor(speedRatio * 4), 2.5 + speedRatio * 2);
      }
    }

    // Cloud drift
    this.backgroundIslands.children.forEach((child) => {
      if (child.userData.driftSpeed) {
        child.position.x -= child.userData.driftSpeed * dt;
        if (child.position.x < -50) child.position.x = 50;
      }
    });

    // Underwater fish orbit
    this.swimFishList.forEach((fish, i) => {
      const fSpeed = 0.3 + i * 0.05;
      const fRadius = 5 + (i % 3) * 2;
      const angle = t * fSpeed * 0.3 + i;
      fish.position.x = this.boatGroup.position.x + Math.cos(angle) * fRadius;
      fish.position.z = this.boatGroup.position.z + Math.sin(angle) * fRadius;
      fish.rotation.y = -angle + Math.PI / 2;
      fish.position.y = -1.5 + Math.sin(t * 1.5 + i) * 0.3;
    });

    // Rod cursor
    this.rodCursor.position.copy(this.rodCursorWorld);
    this.rodCursor.position.y = this.getWaveHeight(this.rodCursorWorld.x, this.rodCursorWorld.z, t);
    const pulseRing = this.rodCursor.getObjectByName('pulseRing');
    if (pulseRing && (pulseRing as THREE.Mesh).material) {
      const pulse = (Math.sin(t * 2) + 1) * 0.5;
      pulseRing.scale.setScalar(0.8 + pulse * 0.4);
      ((pulseRing as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.15 - pulse * 0.1;
    }

    // Bobber + Fishing Line
    const rodTipLocal = new THREE.Vector3(0.4, 3.8, 3.8);
    const rodTipWorld = rodTipLocal.clone().applyMatrix4(this.boatGroup.matrixWorld);

    if (this.fishingState === 'idle') {
      const bpx = this.boatGroup.position.x + 0.4;
      const bpz = this.boatGroup.position.z + 3.8;
      const bpy = this.getWaveHeight(bpx, bpz, t) + 0.4;
      this.currentBobberPos.set(bpx, bpy, bpz);
    } else if (this.fishingState === 'casting') {
      this.castProgress = Math.min(this.castProgress + 0.025, 1);
      this.currentBobberPos.lerpVectors(rodTipWorld, this.lineTargetPos, this.castProgress);
      const arc = Math.sin(this.castProgress * Math.PI) * 3.0;
      this.currentBobberPos.y += arc;
    } else if (this.fishingState === 'waiting') {
      this.currentBobberPos.x = this.lineTargetPos.x;
      this.currentBobberPos.z = this.lineTargetPos.z;
      this.currentBobberPos.y = this.getWaveHeight(this.lineTargetPos.x, this.lineTargetPos.z, t) + 0.3
        + Math.sin(t * 2) * 0.05;
    } else if (this.fishingState === 'biting') {
      this.currentBobberPos.x = this.lineTargetPos.x;
      this.currentBobberPos.z = this.lineTargetPos.z;
      this.currentBobberPos.y = this.getWaveHeight(this.lineTargetPos.x, this.lineTargetPos.z, t) - 0.3
        + Math.sin(t * 25) * 0.12;
    } else if (this.fishingState === 'reeling') {
      this.currentBobberPos.lerp(rodTipWorld, 0.05);
    }

    this.bobberGroup.position.copy(this.currentBobberPos);

    const linePositions = this.rodMesh.geometry.attributes.position as THREE.BufferAttribute;
    const segCount = 11;
    for (let i = 0; i < segCount; i++) {
      const f = i / (segCount - 1);
      this.scratchVec.lerpVectors(rodTipWorld, this.currentBobberPos, f);
      const sag = Math.sin(f * Math.PI) * 0.5;
      this.scratchVec.y -= sag;
      linePositions.setXYZ(i, this.scratchVec.x, this.scratchVec.y, this.scratchVec.z);
    }
    linePositions.needsUpdate = true;

    // Splash particles
    if (this.splashParticles.visible) {
      const lifeData = this.splashParticles.userData as Record<string, number>;
      lifeData.life -= dt * 1.5;
      if (lifeData.life <= 0) {
        this.splashParticles.visible = false;
      } else {
        const positions = this.splashParticles.geometry.attributes.position as THREE.BufferAttribute;
        const velocities = this.splashParticles.userData.velocities as Float32Array;
        for (let i = 0; i < positions.count; i++) {
          const i3 = i * 3;
          const px = positions.getX(i);
          const py = positions.getY(i);
          const pz = positions.getZ(i);
          positions.setXYZ(
            i,
            px + velocities[i3] * dt,
            py + velocities[i3 + 1] * dt - 5 * dt * (1 - lifeData.life),
            pz + velocities[i3 + 2] * dt
          );
        }
        (this.splashParticles.material as THREE.PointsMaterial).opacity = lifeData.life * 0.8;
        positions.needsUpdate = true;
      }
    }

    // Catch animation (delegated to CatchAnimation module)
    if (this.catchAnimation) {
      this.catchAnimation.update(dt);
    }

    // Render using Post-processing Composer
    this.composer.render();
  };

  private onResize = () => {
    if (!this.container) return;
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    if (this.composer) {
      this.composer.setSize(w, h);
    }
  };

  public destroy() {
    if (this.animationFrameId !== null) cancelAnimationFrame(this.animationFrameId);
    window.removeEventListener('resize', this.onResize);
    this.renderer.domElement.removeEventListener('mousemove', this.onMouseMove);
    this.renderer.domElement.removeEventListener('click', this.onClick);
    this.oceanMaterial?.dispose();
    this.oceanGeometry?.dispose();
    this.seabedMaterial?.dispose();
    this.renderer.dispose();
    if (this.container && this.renderer.domElement) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
