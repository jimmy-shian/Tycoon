import * as THREE from 'three';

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

  // Scene Objects
  private oceanMesh!: THREE.Mesh;
  private oceanGeometry!: THREE.PlaneGeometry;
  private boatGroup!: THREE.Group;
  private fishermanGroup!: THREE.Group;
  private rodMesh!: THREE.Line;
  private bobberGroup!: THREE.Group;
  private fishGroup!: THREE.Group;
  private splashParticles!: THREE.Points;
  private bittenEffectGroup!: THREE.Group;
  private backgroundIslands!: THREE.Group;

  // Animation & Gameplay State
  private clock = new THREE.Clock();
  private animationFrameId: number | null = null;
  private fishingState: 'idle' | 'casting' | 'waiting' | 'biting' | 'reeling' = 'idle';
  
  // Dynamic parameters
  private castProgress = 0;
  private lineTargetPos = new THREE.Vector3(0, 0, 8);
  private currentBobberPos = new THREE.Vector3(0, 0, 8);
  private swimFishList: THREE.Group[] = [];

  constructor(container: HTMLDivElement) {
    this.container = container;

    // 1. Scene & Background
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0e2338);
    this.scene.fog = new THREE.FogExp2(0x132e4a, 0.012);

    // 2. Camera (Fixed Isometric 45° Perspective)
    const aspect = container.clientWidth / container.clientHeight;
    this.camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 1000);
    this.camera.position.set(14, 16, 20);
    this.camera.lookAt(0, 0, 0);

    // 3. Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    // 4. Lighting
    this.initLights();

    // 5. Environment & Ocean Setup
    this.initOcean();
    this.initBackgroundIslands();

    // 6. Boat, Fisherman & Fishing Rod
    this.initBoatAndFisherman();

    // 7. Bobber, Fishing Line & Particles
    this.initBobberAndLine();
    this.initParticles();
    this.initSwimmingFish();

    // Resize Handler
    window.addEventListener('resize', this.onResize);

    // Start Loop
    this.animate();
  }

  private initLights() {
    // Main Sun Light
    const sunLight = new THREE.DirectionalLight(0xfff5e6, 1.4);
    sunLight.position.set(20, 30, 15);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    this.scene.add(sunLight);

    // Soft Ambient & Sky Hemisphere Light
    const ambientLight = new THREE.AmbientLight(0x406585, 0.9);
    this.scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0x87ceeb, 0x112233, 0.7);
    this.scene.add(hemiLight);

    // Underwater Point Glow
    const underwaterLight = new THREE.PointLight(0x00ffff, 1.2, 15);
    underwaterLight.position.set(0, -2, 6);
    this.scene.add(underwaterLight);
  }

  private initOcean() {
    this.oceanGeometry = new THREE.PlaneGeometry(120, 120, 48, 48);
    this.oceanGeometry.rotateX(-Math.PI / 2);

    const oceanMaterial = new THREE.MeshStandardMaterial({
      color: 0x1b5e85,
      roughness: 0.1,
      metalness: 0.1,
      transparent: true,
      opacity: 0.88,
      flatShading: true
    });

    this.oceanMesh = new THREE.Mesh(this.oceanGeometry, oceanMaterial);
    this.oceanMesh.position.y = -0.2;
    this.oceanMesh.receiveShadow = true;
    this.scene.add(this.oceanMesh);
  }

  private initBackgroundIslands() {
    this.backgroundIslands = new THREE.Group();

    // Low-poly island shapes in the distance
    const islandGeo = new THREE.ConeGeometry(12, 8, 5);
    const islandMat = new THREE.MeshStandardMaterial({ color: 0x1c3a27, flatShading: true });

    const island1 = new THREE.Mesh(islandGeo, islandMat);
    island1.position.set(-35, 1, -40);
    this.backgroundIslands.add(island1);

    const island2 = new THREE.Mesh(islandGeo, islandMat);
    island2.scale.set(1.4, 1.2, 1.4);
    island2.position.set(30, 2, -50);
    this.backgroundIslands.add(island2);

    // Clouds
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, flatShading: true });
    for (let i = 0; i < 5; i++) {
      const cloud = new THREE.Mesh(new THREE.DodecahedronGeometry(3 + Math.random() * 2), cloudMat);
      cloud.position.set((Math.random() - 0.5) * 60, 12 + Math.random() * 5, -20 - Math.random() * 30);
      this.backgroundIslands.add(cloud);
    }

    this.scene.add(this.backgroundIslands);
  }

  private initBoatAndFisherman() {
    this.boatGroup = new THREE.Group();

    // Boat Hull
    const hullMat = new THREE.MeshStandardMaterial({ color: 0x6e4726, flatShading: true });
    const deckMat = new THREE.MeshStandardMaterial({ color: 0x946538, flatShading: true });

    const hullGeo = new THREE.BoxGeometry(3, 1.2, 6);
    const hull = new THREE.Mesh(hullGeo, hullMat);
    hull.position.y = 0.4;
    hull.castShadow = true;
    this.boatGroup.add(hull);

    // Bow (Front of boat triangle)
    const bowGeo = new THREE.ConeGeometry(1.6, 2.5, 4);
    bowGeo.rotateX(Math.PI / 2);
    const bow = new THREE.Mesh(bowGeo, hullMat);
    bow.position.set(0, 0.4, 3.8);
    this.boatGroup.add(bow);

    // Deck Seat
    const seatGeo = new THREE.BoxGeometry(2.4, 0.4, 1.2);
    const seat = new THREE.Mesh(seatGeo, deckMat);
    seat.position.set(0, 0.9, -0.5);
    this.boatGroup.add(seat);

    // Lantern
    const lanternGeo = new THREE.BoxGeometry(0.4, 0.6, 0.4);
    const lanternMat = new THREE.MeshBasicMaterial({ color: 0xffcc44 });
    const lantern = new THREE.Mesh(lanternGeo, lanternMat);
    lantern.position.set(0, 1.8, -2.5);
    
    const lanternPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.5), hullMat);
    lanternPost.position.set(0, 1.1, -2.5);
    this.boatGroup.add(lanternPost);
    this.boatGroup.add(lantern);

    // Fisherman
    this.fishermanGroup = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x2b5b84 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xffdbac });
    const hatMat = new THREE.MeshStandardMaterial({ color: 0xc2a649 });

    // Torso
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.0, 0.6), bodyMat);
    torso.position.y = 1.6;
    this.fishermanGroup.add(torso);

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 8), skinMat);
    head.position.set(0, 2.3, 0);
    this.fishermanGroup.add(head);

    // Hat
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.7, 0.4, 8), hatMat);
    hat.position.set(0, 2.6, 0);
    this.fishermanGroup.add(hat);

    // Fishing Rod held by fisherman
    const rodGeo = new THREE.CylinderGeometry(0.04, 0.08, 5);
    rodGeo.rotateX(Math.PI / 3);
    const rodMat = new THREE.MeshStandardMaterial({ color: 0xddaa44 });
    const rod = new THREE.Mesh(rodGeo, rodMat);
    rod.position.set(0.4, 2.2, 1.8);
    this.fishermanGroup.add(rod);

    this.boatGroup.add(this.fishermanGroup);
    this.boatGroup.position.set(0, 0, 0);
    this.scene.add(this.boatGroup);
  }

  private initBobberAndLine() {
    // Bobber Group
    this.bobberGroup = new THREE.Group();

    // Red/White Buoy sphere
    const topGeo = new THREE.SphereGeometry(0.3, 8, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    const botGeo = new THREE.SphereGeometry(0.3, 8, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
    const redMat = new THREE.MeshBasicMaterial({ color: 0xff3333 });
    const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    const topSphere = new THREE.Mesh(topGeo, redMat);
    const botSphere = new THREE.Mesh(botGeo, whiteMat);
    this.bobberGroup.add(topSphere);
    this.bobberGroup.add(botSphere);

    // Water Ripple Rings
    const ringGeo = new THREE.RingGeometry(0.4, 0.6, 16);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x66ffff, side: THREE.DoubleSide, transparent: true, opacity: 0.6 });
    const ripple = new THREE.Mesh(ringGeo, ringMat);
    ripple.position.y = -0.1;
    this.bobberGroup.add(ripple);

    this.bobberGroup.position.copy(this.currentBobberPos);
    this.scene.add(this.bobberGroup);

    // Line curve between rod tip and bobber
    const lineMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 });
    const points = [new THREE.Vector3(0.4, 3.8, 3.8), this.currentBobberPos];
    const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
    this.rodMesh = new THREE.Line(lineGeo, lineMat);
    this.scene.add(this.rodMesh);

    // Bitten exclamation alert group
    this.bittenEffectGroup = new THREE.Group();
    const alertGeo = new THREE.BoxGeometry(0.3, 1.2, 0.3);
    const alertMat = new THREE.MeshBasicMaterial({ color: 0xff1111 });
    const alertMesh = new THREE.Mesh(alertGeo, alertMat);
    alertMesh.position.y = 1.8;
    this.bittenEffectGroup.add(alertMesh);

    const dotGeo = new THREE.BoxGeometry(0.3, 0.3, 0.3);
    const dotMesh = new THREE.Mesh(dotGeo, alertMat);
    dotMesh.position.y = 0.9;
    this.bittenEffectGroup.add(dotMesh);

    this.bittenEffectGroup.visible = false;
    this.bobberGroup.add(this.bittenEffectGroup);
  }

  private initParticles() {
    const particleCount = 60;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 2;
      positions[i + 1] = Math.random() * 2;
      positions[i + 2] = (Math.random() - 0.5) * 2;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({
      color: 0x88ffff,
      size: 0.2,
      transparent: true,
      opacity: 0.8
    });

    this.splashParticles = new THREE.Points(geometry, material);
    this.splashParticles.position.copy(this.currentBobberPos);
    this.splashParticles.visible = false;
    this.scene.add(this.splashParticles);
  }

  private initSwimmingFish() {
    this.fishGroup = new THREE.Group();
    const fishColors = [0xff6666, 0x4d79ff, 0xffd700, 0x00e699];

    for (let i = 0; i < 6; i++) {
      const fish = new THREE.Group();
      const bodyMat = new THREE.MeshStandardMaterial({
        color: fishColors[i % fishColors.length],
        transparent: true,
        opacity: 0.6,
        flatShading: true
      });

      const body = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.2, 4), bodyMat);
      body.rotateX(Math.PI / 2);
      fish.add(body);

      // Tail
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.5, 3), bodyMat);
      tail.position.z = -0.7;
      fish.add(tail);

      // Random position around boat underwater
      const angle = (i / 6) * Math.PI * 2;
      const radius = 6 + Math.random() * 4;
      fish.position.set(Math.cos(angle) * radius, -1.2, Math.sin(angle) * radius);
      
      this.swimFishList.push(fish);
      this.fishGroup.add(fish);
    }

    this.scene.add(this.fishGroup);
  }

  public setFishingState(state: 'idle' | 'casting' | 'waiting' | 'biting' | 'reeling') {
    this.fishingState = state;
    if (state === 'casting') {
      this.castProgress = 0;
    } else if (state === 'biting') {
      this.bittenEffectGroup.visible = true;
      this.splashParticles.visible = true;
    } else {
      this.bittenEffectGroup.visible = false;
      this.splashParticles.visible = false;
    }
  }

  private animate = () => {
    this.animationFrameId = requestAnimationFrame(this.animate);
    const elapsedTime = this.clock.getElapsedTime();

    // 1. Ocean Waves Motion
    const positionAttribute = this.oceanGeometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < positionAttribute.count; i++) {
      const u = positionAttribute.getX(i);
      const v = positionAttribute.getZ(i);
      const y = Math.sin(u * 0.3 + elapsedTime * 1.5) * 0.25 + Math.cos(v * 0.3 + elapsedTime * 1.2) * 0.2;
      positionAttribute.setY(i, y);
    }
    positionAttribute.needsUpdate = true;

    // 2. Boat Floating Physics (Bobbing, Roll, Pitch)
    this.boatGroup.position.y = Math.sin(elapsedTime * 1.8) * 0.12;
    this.boatGroup.rotation.z = Math.sin(elapsedTime * 1.4) * 0.03;
    this.boatGroup.rotation.x = Math.cos(elapsedTime * 1.1) * 0.02;

    // 3. Swimming Underwater Fish Orbit
    this.swimFishList.forEach((fish, index) => {
      const speed = 0.5 + index * 0.1;
      const radius = 6 + (index % 3) * 2;
      const angle = elapsedTime * speed * 0.5 + index;
      fish.position.x = Math.cos(angle) * radius;
      fish.position.z = Math.sin(angle) * radius;
      fish.rotation.y = -angle + Math.PI / 2;
      fish.position.y = -1.2 + Math.sin(elapsedTime * 2 + index) * 0.2;
    });

    // 4. Bobber & Fishing Line Animations
    if (this.fishingState === 'casting') {
      this.castProgress = Math.min(this.castProgress + 0.03, 1);
      this.currentBobberPos.lerpVectors(new THREE.Vector3(0.4, 3.8, 3.8), this.lineTargetPos, this.castProgress);
    } else if (this.fishingState === 'waiting') {
      this.currentBobberPos.y = Math.sin(elapsedTime * 3) * 0.08 - 0.05;
    } else if (this.fishingState === 'biting') {
      // Violent dipping
      this.currentBobberPos.y = -0.4 + Math.sin(elapsedTime * 25) * 0.15;
      this.splashParticles.position.copy(this.currentBobberPos);
    } else if (this.fishingState === 'reeling') {
      this.currentBobberPos.lerp(new THREE.Vector3(0.4, 2.0, 3.0), 0.08);
      this.splashParticles.position.copy(this.currentBobberPos);
    } else {
      // Idle on boat
      this.currentBobberPos.set(0.4, 1.8, 2.4);
    }

    this.bobberGroup.position.copy(this.currentBobberPos);

    // Update Line geometry end position
    const linePositions = this.rodMesh.geometry.attributes.position as THREE.BufferAttribute;
    linePositions.setXYZ(0, 0.4 + this.boatGroup.position.x, 3.8 + this.boatGroup.position.y, 3.8 + this.boatGroup.position.z);
    linePositions.setXYZ(1, this.currentBobberPos.x, this.currentBobberPos.y, this.currentBobberPos.z);
    linePositions.needsUpdate = true;

    // Render Scene
    this.renderer.render(this.scene, this.camera);
  };

  private onResize = () => {
    if (!this.container) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  public destroy() {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
    }
    window.removeEventListener('resize', this.onResize);
    this.renderer.dispose();
    if (this.container && this.renderer.domElement) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
