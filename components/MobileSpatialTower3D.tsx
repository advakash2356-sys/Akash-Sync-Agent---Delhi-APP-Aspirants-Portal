/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Lightweight Procedural 3D Solo Leveling Tower for Mobile-First Spatial Lobby
 * - Pure procedural Three.js geometry (zero external .glb or image textures)
 * - Mobile DPR capped at 1.5 (<768px) for 60 FPS on mid-range smartphones
 * - Smart-Sleep: pauses requestAnimationFrame when KBC Bottom Sheet is open
 * - Horizontal touch-drag orbits tower; vertical swipes scroll the page (touch-action: pan-y)
 * - Tapping any unlocked floor ring triggers onTapFloor(floorNumber) via THREE.Raycaster
 */

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface MobileSpatialTower3DProps {
  unlockedFloor: number;
  activeFloor: number;
  level: number;
  paused: boolean;
  levelUpPulseKey: number;
  onTapFloor: (floorNumber: number) => void;
}

const MAX_FLOORS_RENDERED = 10;
const COLOR_CYAN = new THREE.Color('#38BDF8');
const COLOR_VIOLET = new THREE.Color('#A855F7');
const COLOR_CRIMSON = new THREE.Color('#F43F5E');
const COLOR_LOCKED = new THREE.Color('#1E293B');
const TEMP_COLOR = new THREE.Color();
const POINTER_NDC = new THREE.Vector2();

function isSoftwareRenderer(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
  } catch {
    return true;
  }
}

export const MobileSpatialTower3D: React.FC<MobileSpatialTower3DProps> = ({
  unlockedFloor,
  activeFloor,
  level,
  paused,
  levelUpPulseKey,
  onTapFloor,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  // Sync latest React props into mutable ref read by the WebGL loop
  const stateRef = useRef({
    unlockedFloor,
    activeFloor,
    level,
    paused,
    levelUpPulseKey,
    onTapFloor,
  });

  useEffect(() => {
    stateRef.current = {
      unlockedFloor,
      activeFloor,
      level,
      paused,
      levelUpPulseKey,
      onTapFloor,
    };
  }, [unlockedFloor, activeFloor, level, paused, levelUpPulseKey, onTapFloor]);

  // Ref to wake up loop when paused changes from true -> false or levelUpPulseKey fires
  const wakeLoopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!paused && wakeLoopRef.current) {
      wakeLoopRef.current();
    }
  }, [paused, unlockedFloor, activeFloor, level, levelUpPulseKey]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const softwareGL = isSoftwareRenderer();
    const isMobile = window.innerWidth < 768;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !softwareGL,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const dprCap = softwareGL ? 1 : isMobile ? 1.5 : 2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
    renderer.setSize(container.clientWidth || 390, container.clientHeight || 360);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.touchAction = 'pan-y';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#06070B');
    scene.fog = new THREE.FogExp2(0x06070b, 0.055);

    // Subtle studio reflection environment for dark obsidian & crystal facets
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.6;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      40,
      (container.clientWidth || 390) / Math.max(1, container.clientHeight || 360),
      0.1,
      60
    );
    camera.position.set(0, 3.1, 7.6);
    camera.lookAt(0, 1.35, 0);

    // Lighting rig
    const ambient = new THREE.HemisphereLight(0x8ec5ff, 0x0b0f1c, 0.7);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xe0f2fe, 1.45);
    keyLight.position.set(5, 9, 6);
    scene.add(keyLight);

    const energyLight = new THREE.PointLight(0x38bdf8, 4.5, 14, 1.6);
    energyLight.position.set(0, 2.4, 1.2);
    scene.add(energyLight);

    const rimLight = new THREE.DirectionalLight(0xa855f7, 0.85);
    rimLight.position.set(-6, 4, -5);
    scene.add(rimLight);

    // Root turntable group (rotates smoothly with idle spin + horizontal drag)
    const towerRoot = new THREE.Group();
    scene.add(towerRoot);

    // Shared procedural PBR materials
    const obsidianMat = new THREE.MeshStandardMaterial({
      color: 0x0f1626,
      roughness: 0.36,
      metalness: 0.65,
    });
    const darkTrimMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.25,
      metalness: 0.82,
    });
    const runeMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.4,
      roughness: 0.2,
      metalness: 0.4,
    });

    // 1. LEVEL 1 DEFAULT: SLEEK OCTAGONAL CARTENON PEDESTAL
    const basePlinth = new THREE.Mesh(
      new THREE.CylinderGeometry(2.05, 2.35, 0.38, 8),
      obsidianMat
    );
    basePlinth.position.y = 0.19;
    towerRoot.add(basePlinth);

    const upperPlinth = new THREE.Mesh(
      new THREE.CylinderGeometry(1.58, 1.82, 0.28, 8),
      obsidianMat
    );
    upperPlinth.position.y = 0.52;
    towerRoot.add(upperPlinth);

    // Pedestal luminous circuit ring
    const baseHaloRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.88, 0.032, 10, 48),
      runeMat
    );
    baseHaloRing.rotation.x = Math.PI / 2;
    baseHaloRing.position.y = 0.4;
    towerRoot.add(baseHaloRing);

    // Subtle ground domain ring
    const groundRingMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
    });
    const groundRing = new THREE.Mesh(
      new THREE.RingGeometry(2.55, 2.7, 48),
      groundRingMat
    );
    groundRing.rotation.x = -Math.PI / 2;
    groundRing.position.y = 0.02;
    towerRoot.add(groundRing);

    // 2. THREE SMALL RUNE PILLARS AROUND PEDESTAL
    const pillarMats: THREE.MeshStandardMaterial[] = [];
    for (let i = 0; i < 3; i++) {
      const angle = (i / 3) * Math.PI * 2 + Math.PI / 6;
      const radius = 1.62;
      const pillarGroup = new THREE.Group();
      pillarGroup.position.set(Math.cos(angle) * radius, 0.38, Math.sin(angle) * radius);

      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.15, 0.85, 6),
        darkTrimMat
      );
      shaft.position.y = 0.425;
      pillarGroup.add(shaft);

      const capMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x38bdf8,
        emissiveIntensity: 1.6,
        roughness: 0.15,
        metalness: 0.3,
      });
      pillarMats.push(capMat);

      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), capMat);
      orb.position.y = 0.98;
      pillarGroup.add(orb);

      towerRoot.add(pillarGroup);
    }

    // 3. FLOATING PROCEDURAL STACKED FLOOR RINGS (Floors 1..10; every 5th = Rose-Crimson Boss Ring)
    interface FloorRingUnit {
      floorNumber: number;
      isBoss: boolean;
      group: THREE.Group;
      stoneMat: THREE.MeshStandardMaterial;
      glowMat: THREE.MeshStandardMaterial;
      hitMesh: THREE.Mesh;
      targetY: number;
      currentY: number;
      targetScale: number;
    }

    const floorUnits: FloorRingUnit[] = [];
    const hitMeshes: THREE.Mesh[] = [];

    for (let f = 1; f <= MAX_FLOORS_RENDERED; f++) {
      const isBoss = f % 5 === 0;
      const group = new THREE.Group();

      const radius = Math.max(0.76, 1.38 - (f - 1) * 0.06);
      const height = isBoss ? 0.42 : 0.32;

      const stoneMat = new THREE.MeshStandardMaterial({
        color: isBoss ? 0x261019 : 0x131d32,
        roughness: 0.32,
        metalness: 0.72,
      });

      const glowColor = isBoss ? COLOR_CRIMSON.clone() : COLOR_CYAN.clone();
      const glowMat = new THREE.MeshStandardMaterial({
        color: glowColor,
        emissive: glowColor,
        emissiveIntensity: isBoss ? 1.9 : 1.35,
        roughness: 0.18,
        metalness: 0.35,
      });

      // Sculpted octagonal stone floor ring
      const stoneMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.94, radius, height, 8),
        stoneMat
      );
      group.add(stoneMesh);

      // Recessed luminous circuit band
      const bandMesh = new THREE.Mesh(
        new THREE.TorusGeometry(radius * 0.98, isBoss ? 0.042 : 0.028, 8, 8),
        glowMat
      );
      bandMesh.rotation.x = Math.PI / 2;
      bandMesh.rotation.z = Math.PI / 8;
      group.add(bandMesh);

      // Boss floor gets 4 angular crimson crest fins
      if (isBoss) {
        for (let k = 0; k < 4; k++) {
          const fin = new THREE.Mesh(
            new THREE.BoxGeometry(0.12, 0.34, 0.28),
            glowMat
          );
          const a = (k / 4) * Math.PI * 2;
          fin.position.set(Math.cos(a) * (radius + 0.08), 0.04, Math.sin(a) * (radius + 0.08));
          fin.lookAt(0, 0.04, 0);
          group.add(fin);
        }
      }

      // Invisible generous raycast hit cylinder for effortless phone tapping
      const hitMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(radius + 0.25, radius + 0.25, height + 0.12, 8),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitMesh.userData = { floorNumber: f };
      group.add(hitMesh);
      hitMeshes.push(hitMesh);

      const baseY = 0.88 + (f - 1) * 0.44;
      group.position.y = baseY - 0.8;
      group.visible = f <= stateRef.current.unlockedFloor;
      towerRoot.add(group);

      floorUnits.push({
        floorNumber: f,
        isBoss,
        group,
        stoneMat,
        glowMat,
        hitMesh,
        targetY: baseY,
        currentY: f <= stateRef.current.unlockedFloor ? baseY : baseY - 0.8,
        targetScale: f <= stateRef.current.unlockedFloor ? 1 : 0.01,
      });
    }

    // 4. FLOATING ROTATING SKY-CYAN / VIOLET SYSTEM CRYSTAL ASSEMBLY
    const crystalGroup = new THREE.Group();
    crystalGroup.position.y = 2.05;
    towerRoot.add(crystalGroup);

    const crystalCoreMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.9,
      roughness: 0.08,
      metalness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      transparent: true,
      opacity: 0.92,
    });
    const crystalCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.62, 0),
      crystalCoreMat
    );
    crystalCore.scale.set(0.82, 1.35, 0.82);
    crystalGroup.add(crystalCore);

    const crystalWireMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      wireframe: true,
      transparent: true,
      opacity: 0.45,
    });
    const crystalWire = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.66, 0),
      crystalWireMat
    );
    crystalWire.scale.set(0.84, 1.38, 0.84);
    crystalGroup.add(crystalWire);

    // Orbiting gyro rune ring around the crystal
    const gyroRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.022, 8, 40),
      runeMat
    );
    gyroRing.rotation.x = Math.PI * 0.36;
    crystalGroup.add(gyroRing);

    // 5. LEVEL-UP SHOCKWAVE PULSE RING
    const shockwaveMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });
    const shockwaveMesh = new THREE.Mesh(
      new THREE.RingGeometry(0.9, 1.25, 40),
      shockwaveMat
    );
    shockwaveMesh.rotation.x = -Math.PI / 2;
    shockwaveMesh.position.y = 0.65;
    towerRoot.add(shockwaveMesh);

    // 6. LIGHTWEIGHT RISING MANA PARTICLES (halved on mobile)
    const particleCount = isMobile ? 36 : 72;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 1.2 + Math.random() * 2.2;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = Math.random() * 4.8;
      positions[i * 3 + 2] = Math.sin(a) * r;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: isMobile ? 0.065 : 0.055,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    towerRoot.add(particles);

    // Interaction: Horizontal drag spins tower; vertical swipe scrolls phone; tap raycasts floor
    let isDragging = false;
    let dragLock: 'none' | 'horizontal' | 'vertical' = 'none';
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let totalDist = 0;
    let manualRotY = 0;
    let rotVelocity = 0;
    const raycaster = new THREE.Raycaster();

    const handlePointerDown = (e: PointerEvent) => {
      if (stateRef.current.paused) return;
      isDragging = true;
      dragLock = 'none';
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
      totalDist = 0;
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!isDragging || stateRef.current.paused) return;
      const dxTotal = Math.abs(e.clientX - startX);
      const dyTotal = Math.abs(e.clientY - startY);
      totalDist = Math.max(totalDist, Math.hypot(dxTotal, dyTotal));

      if (dragLock === 'none' && (dxTotal > 5 || dyTotal > 5)) {
        dragLock = dxTotal > dyTotal * 1.15 ? 'horizontal' : 'vertical';
      }

      if (dragLock === 'horizontal') {
        const deltaX = e.clientX - lastX;
        manualRotY += deltaX * 0.011;
        rotVelocity = deltaX * 0.0045;
      }
      lastX = e.clientX;
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      const wasTap = totalDist < 9 && !stateRef.current.paused;
      dragLock = 'none';

      if (wasTap) {
        const rect = canvas.getBoundingClientRect();
        POINTER_NDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        POINTER_NDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(POINTER_NDC, camera);

        const visibleHits = hitMeshes.filter(
          (m) => (m.userData.floorNumber as number) <= stateRef.current.unlockedFloor
        );
        const hits = raycaster.intersectObjects(visibleHits, false);
        if (hits.length > 0) {
          const tappedFloor = hits[0].object.userData.floorNumber as number;
          if (tappedFloor) {
            stateRef.current.onTapFloor(tappedFloor);
          }
        } else {
          // Tapping the floating crystal opens the currently active floor
          const crystalHits = raycaster.intersectObject(crystalCore, false);
          if (crystalHits.length > 0) {
            stateRef.current.onTapFloor(stateRef.current.activeFloor);
          }
        }
      }
    };

    canvas.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });

    // Resize observer
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 390;
      const h = Math.max(1, container.clientHeight || 360);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    const handleContextLost = (ev: Event) => {
      ev.preventDefault();
      setWebglFailed(true);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);

    // Animation loop with Smart-Sleep pause when KBC sheet is open
    let rafId: number | null = null;
    let isDisposed = false;
    let elapsed = 0;
    let lastTime = performance.now();
    let seenPulseKey = stateRef.current.levelUpPulseKey;
    let shockwaveProgress = 1;

    const animate = (now: number) => {
      if (isDisposed) return;

      // Smart-Sleep: pause loop immediately if KBC Bottom Sheet is open
      if (stateRef.current.paused) {
        rafId = null;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      const { unlockedFloor: uFloor, activeFloor: aFloor, level: lv, levelUpPulseKey: pKey } = stateRef.current;

      // Trigger level-up shockwave pulse
      if (pKey !== seenPulseKey) {
        seenPulseKey = pKey;
        shockwaveProgress = 0;
      }

      // Rank energy color shift: Sky-Cyan (E-C Rank) -> Shadow-Violet (B-S Rank, Lv >= 35 or unlockedFloor >= 4)
      const monarchBlend = lv >= 35 || uFloor >= 4 ? 1 : 0;
      TEMP_COLOR.copy(COLOR_CYAN).lerp(COLOR_VIOLET, monarchBlend);

      runeMat.color.lerp(TEMP_COLOR, dt * 4);
      runeMat.emissive.lerp(TEMP_COLOR, dt * 4);
      energyLight.color.lerp(TEMP_COLOR, dt * 4);
      crystalCoreMat.color.lerp(TEMP_COLOR, dt * 4);
      crystalCoreMat.emissive.lerp(TEMP_COLOR, dt * 4);
      groundRingMat.color.lerp(TEMP_COLOR, dt * 4);
      particleMat.color.lerp(TEMP_COLOR, dt * 4);
      pillarMats.forEach((m) => {
        m.color.lerp(TEMP_COLOR, dt * 4);
        m.emissive.lerp(TEMP_COLOR, dt * 4);
      });

      // Smooth idle spin + inertial horizontal drag
      if (!isDragging) {
        manualRotY += rotVelocity;
        rotVelocity *= Math.pow(0.08, dt);
      }
      towerRoot.rotation.y = elapsed * 0.22 + manualRotY;

      // Animate stacked floor rings rising smoothly when unlocked
      const visibleFloorCount = Math.max(1, Math.min(MAX_FLOORS_RENDERED, uFloor));
      floorUnits.forEach((unit) => {
        const isUnlocked = unit.floorNumber <= visibleFloorCount;
        const isSelected = unit.floorNumber === aFloor;

        if (isUnlocked) {
          unit.group.visible = true;
          unit.currentY = THREE.MathUtils.damp(unit.currentY, unit.targetY, 5.5, dt);
          const s = THREE.MathUtils.damp(unit.group.scale.x, 1, 6, dt);
          unit.group.position.y = unit.currentY;
          unit.group.scale.set(s, s, s);

          const ringTargetColor = unit.isBoss ? COLOR_CRIMSON : TEMP_COLOR;
          unit.glowMat.color.lerp(ringTargetColor, dt * 5);
          unit.glowMat.emissive.lerp(ringTargetColor, dt * 5);
          unit.glowMat.emissiveIntensity = isSelected
            ? 2.25 + Math.sin(elapsed * 5) * 0.35
            : unit.isBoss
            ? 1.75
            : 1.05;
        } else {
          unit.group.visible = false;
          unit.currentY = unit.targetY - 0.85;
          unit.group.scale.set(0.05, 0.05, 0.05);
          unit.glowMat.color.copy(COLOR_LOCKED);
        }
      });

      // Float System Crystal cleanly above top unlocked floor
      const topFloorY = 0.88 + (visibleFloorCount - 1) * 0.44;
      const crystalBaseY = topFloorY + 1.15;
      crystalGroup.position.y = THREE.MathUtils.damp(
        crystalGroup.position.y,
        crystalBaseY + Math.sin(elapsed * 2.2) * 0.14,
        5,
        dt
      );
      crystalCore.rotation.y = elapsed * 0.85;
      crystalWire.rotation.y = -elapsed * 0.55;
      gyroRing.rotation.z = elapsed * 0.9;
      gyroRing.rotation.y = elapsed * 0.45;

      // Gentle upward camera tracking as tower grows taller
      const desiredCamY = 2.65 + (visibleFloorCount - 1) * 0.34;
      const desiredCamZ = 6.9 + (visibleFloorCount - 1) * 0.42;
      const lookY = 1.25 + (visibleFloorCount - 1) * 0.25;
      camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredCamY, 3.2, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredCamZ, 3.2, dt);
      camera.lookAt(0, lookY, 0);

      // Shockwave expansion animation on floor unlock
      if (shockwaveProgress < 1) {
        shockwaveProgress = Math.min(1, shockwaveProgress + dt * 1.15);
        const scale = 0.8 + shockwaveProgress * 3.8;
        shockwaveMesh.scale.set(scale, scale, 1);
        shockwaveMesh.position.y = topFloorY;
        shockwaveMat.color.copy(TEMP_COLOR);
        shockwaveMat.opacity = (1 - shockwaveProgress) * 0.85;
      } else {
        shockwaveMat.opacity = 0;
      }

      // Gently drift mana particles upward
      const posAttr = particleGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < particleCount; i++) {
        let y = posAttr.getY(i) + dt * (0.38 + (i % 4) * 0.1);
        if (y > crystalBaseY + 1.8) y = 0.15;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    const startLoop = () => {
      if (isDisposed || rafId !== null || stateRef.current.paused) return;
      lastTime = performance.now();
      rafId = requestAnimationFrame(animate);
    };

    wakeLoopRef.current = startLoop;
    // Render one clean initial frame even if mounted paused, then run loop if active
    renderer.render(scene, camera);
    startLoop();

    return () => {
      isDisposed = true;
      wakeLoopRef.current = null;
      if (rafId !== null) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      canvas.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      canvas.removeEventListener('webglcontextlost', handleContextLost);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) {
          (obj as THREE.Mesh).geometry.dispose();
        }
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) {
          mat.forEach((m) => m.dispose());
        } else if (mat) {
          mat.dispose();
        }
      });
      envRT.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#06070B] relative overflow-hidden">
        <div className="w-24 h-24 rotate-45 border-2 border-sky-400/70 bg-sky-500/15 shadow-[0_0_40px_rgba(56,189,248,0.45)] flex items-center justify-center">
          <span className="-rotate-45 font-mono-code text-xs font-black text-sky-300">
            FL.{unlockedFloor}
          </span>
        </div>
        <span className="mt-5 text-[11px] font-mono-code text-slate-400">
          Spatial Monolith · Lv. {level}
        </span>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`w-full h-full relative transition-all duration-300 ${
        paused ? 'blur-[5px] scale-[1.02] opacity-75' : 'blur-0 scale-100 opacity-100'
      }`}
      aria-label="Interactive 3D Solo Leveling Progress Tower"
    />
  );
};

export default MobileSpatialTower3D;
