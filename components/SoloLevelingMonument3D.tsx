/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  StatuteTier,
  StatuteTierId,
} from '../services/soloLevelingStorage';

interface SoloLevelingMonument3DProps {
  stage: 1 | 2 | 3 | 4;
  dailyBraziers: [boolean, boolean, boolean];
  shadowArmyCount: number;
  tiers: StatuteTier[];
  levelUpBurstCounter: number;
  freeOrbitMobile: boolean;
  onSelectTier: (tierId: StatuteTierId) => void;
  onHoverTierChange?: (tier: { id: StatuteTierId; label: string; status: string } | null) => void;
}

// Reusable module-scoped math helpers (Zero GC inside render loop)
const _colorCyan = new THREE.Color('#00d2ff');
const _colorViolet = new THREE.Color('#8b5cf6');
const _colorCrimson = new THREE.Color('#ef4444');
const _colorGold = new THREE.Color('#facc15');
const _colorAmber = new THREE.Color('#ff9d2e');
const _colorDormant = new THREE.Color('#162033');
const _tempColor = new THREE.Color();
const _tempTarget = new THREE.Vector3();
const _pointerNDC = new THREE.Vector2();

function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/** Procedural carved obsidian stone + subtle glowing rune line CanvasTextures */
function createProceduralObsidianTextures(maxAnisotropy: number) {
  const size = 512;

  // 1. Albedo + carved masonry seams
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;
  ctx.fillStyle = '#0d1526';
  ctx.fillRect(0, 0, size, size);

  // Subtle basalt grain
  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const w = 1 + Math.random() * 2.5;
    const v = 14 + Math.floor(Math.random() * 24);
    ctx.fillStyle = `rgb(${v}, ${v + 8}, ${v + 22})`;
    ctx.fillRect(x, y, w, w);
  }

  // Architectural carved ashlar block joints
  ctx.strokeStyle = 'rgba(4, 7, 15, 0.85)';
  ctx.lineWidth = 3;
  for (let row = 0; row < 8; row++) {
    const y = (row / 8) * size;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();

    const offset = (row % 2) * 64;
    for (let col = 0; col < 4; col++) {
      const x = (col * 128 + offset) % size;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + size / 8);
      ctx.stroke();
    }
  }

  // Metallic bevel highlight along top of blocks
  ctx.strokeStyle = 'rgba(148, 178, 224, 0.14)';
  ctx.lineWidth = 1.5;
  for (let row = 0; row < 8; row++) {
    const y = (row / 8) * size + 3;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.RepeatWrapping;
  colorMap.repeat.set(2, 1);
  colorMap.anisotropy = maxAnisotropy;

  // 2. Bump map (linear) for carved stone relief
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  for (let i = 0; i < 2400; i++) {
    const v = 105 + Math.floor(Math.random() * 45);
    bCtx.fillStyle = `rgb(${v},${v},${v})`;
    bCtx.fillRect(Math.random() * size, Math.random() * size, 2, 2);
  }
  bCtx.strokeStyle = '#202020';
  bCtx.lineWidth = 4;
  for (let row = 0; row < 8; row++) {
    const y = (row / 8) * size;
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.lineTo(size, y);
    bCtx.stroke();
  }

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 1);
  bumpMap.anisotropy = maxAnisotropy;

  // 3. Incised geometric Solo Leveling rune band texture (for emissive glow collars)
  const runeCanvas = document.createElement('canvas');
  runeCanvas.width = 512;
  runeCanvas.height = 128;
  const rCtx = runeCanvas.getContext('2d')!;
  rCtx.fillStyle = '#000000';
  rCtx.fillRect(0, 0, 512, 128);
  rCtx.strokeStyle = '#ffffff';
  rCtx.lineWidth = 4;
  rCtx.beginPath();
  rCtx.moveTo(0, 22);
  rCtx.lineTo(512, 22);
  rCtx.moveTo(0, 106);
  rCtx.lineTo(512, 106);
  rCtx.stroke();

  // Sharp angular arcane glyphs
  rCtx.lineWidth = 3.5;
  for (let i = 0; i < 16; i++) {
    const cx = i * 32 + 16;
    rCtx.beginPath();
    rCtx.moveTo(cx, 34);
    rCtx.lineTo(cx + 9, 64);
    rCtx.lineTo(cx, 94);
    rCtx.lineTo(cx - 9, 64);
    rCtx.closePath();
    rCtx.stroke();

    if (i % 2 === 0) {
      rCtx.beginPath();
      rCtx.moveTo(cx, 44);
      rCtx.lineTo(cx, 84);
      rCtx.stroke();
    }
  }

  const runeMap = new THREE.CanvasTexture(runeCanvas);
  runeMap.colorSpace = THREE.SRGBColorSpace;
  runeMap.wrapS = THREE.RepeatWrapping;
  runeMap.wrapT = THREE.ClampToEdgeWrapping;
  runeMap.repeat.set(3, 1);
  runeMap.anisotropy = maxAnisotropy;

  // 4. Radial floor sanctuary sigil texture
  const floorCanvas = document.createElement('canvas');
  floorCanvas.width = 512;
  floorCanvas.height = 512;
  const fCtx = floorCanvas.getContext('2d')!;
  fCtx.clearRect(0, 0, 512, 512);
  fCtx.translate(256, 256);

  const grad = fCtx.createRadialGradient(0, 0, 20, 0, 0, 245);
  grad.addColorStop(0, 'rgba(0, 210, 255, 0.22)');
  grad.addColorStop(0.55, 'rgba(0, 210, 255, 0.08)');
  grad.addColorStop(1, 'rgba(0, 210, 255, 0)');
  fCtx.fillStyle = grad;
  fCtx.beginPath();
  fCtx.arc(0, 0, 245, 0, Math.PI * 2);
  fCtx.fill();

  fCtx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  fCtx.lineWidth = 2.5;
  [118, 178, 224].forEach((r) => {
    fCtx.beginPath();
    fCtx.arc(0, 0, r, 0, Math.PI * 2);
    fCtx.stroke();
  });

  // Octagonal geometric rune inlay
  for (let k = 0; k < 2; k++) {
    fCtx.beginPath();
    for (let s = 0; s <= 8; s++) {
      const a = (s * Math.PI) / 4 + k * (Math.PI / 8);
      const px = Math.cos(a) * 178;
      const py = Math.sin(a) * 178;
      if (s === 0) fCtx.moveTo(px, py);
      else fCtx.lineTo(px, py);
    }
    fCtx.stroke();
  }

  const floorSigilMap = new THREE.CanvasTexture(floorCanvas);
  floorSigilMap.colorSpace = THREE.SRGBColorSpace;
  floorSigilMap.anisotropy = maxAnisotropy;

  return { colorMap, bumpMap, runeMap, floorSigilMap };
}

export const SoloLevelingMonument3D: React.FC<SoloLevelingMonument3DProps> = ({
  stage,
  dailyBraziers,
  shadowArmyCount,
  tiers,
  levelUpBurstCounter,
  freeOrbitMobile,
  onSelectTier,
  onHoverTierChange,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  // Store latest reactive props in refs so WebGL scene never tears down or resets camera
  const stateRef = useRef({
    stage,
    dailyBraziers,
    shadowArmyCount,
    tiers,
    freeOrbitMobile,
    onSelectTier,
    onHoverTierChange,
  });

  useEffect(() => {
    stateRef.current = {
      stage,
      dailyBraziers,
      shadowArmyCount,
      tiers,
      freeOrbitMobile,
      onSelectTier,
      onHoverTierChange,
    };
  }, [stage, dailyBraziers, shadowArmyCount, tiers, freeOrbitMobile, onSelectTier, onHoverTierChange]);

  // Level-up shockwave pulse trigger
  const burstEnergyRef = useRef(0);
  useEffect(() => {
    if (levelUpBurstCounter > 0) {
      burstEnergyRef.current = 1.0;
    }
  }, [levelUpBurstCounter]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    // Critical for phone scrolling: vertical swipes scroll the page natively unless Free Orbit is enabled
    canvas.style.touchAction = stateRef.current.freeOrbitMobile ? 'none' : 'pan-y';
    container.appendChild(canvas);

    // Scene & Deep Obsidian Void Atmosphere
    const scene = new THREE.Scene();
    const bgColor = new THREE.Color('#060913');
    scene.background = bgColor;
    scene.fog = new THREE.FogExp2(0x060913, 0.026);

    // Mandatory Procedural Studio Reflection Map (RoomEnvironment)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmrem.dispose();

    // Camera
    const camera = new THREE.PerspectiveCamera(
      42,
      window.innerWidth / window.innerHeight,
      0.1,
      140
    );
    camera.position.set(0, 4.1, 10.2);

    // OrbitControls with clamped polar angle so user cannot clip beneath obsidian floor
    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.065;
    controls.enablePan = false;
    controls.enableZoom = true;
    controls.minDistance = 5.4;
    controls.maxDistance = 18.5;
    controls.minPolarAngle = 0.25;
    controls.maxPolarAngle = Math.PI * 0.47; // Strictly above ground
    controls.target.set(0, 2.0, 0);

    // Keep phone scrolling buttery smooth: disable OrbitControls on touch unless user activates Free Orbit,
    // and implement lightweight horizontal-only touch drag so vertical swipes ALWAYS scroll the phone!
    const syncTouchControlMode = () => {
      const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768;
      if (isCoarsePointer && !stateRef.current.freeOrbitMobile) {
        controls.enableRotate = false;
        controls.enableZoom = false;
        canvas.style.touchAction = 'pan-y';
      } else {
        controls.enableRotate = true;
        controls.enableZoom = true;
        canvas.style.touchAction = stateRef.current.freeOrbitMobile ? 'none' : 'pan-y';
      }
    };
    syncTouchControlMode();

    let userInteracting = false;
    controls.addEventListener('start', () => {
      userInteracting = true;
    });
    controls.addEventListener('end', () => {
      userInteracting = false;
    });

    // Procedural PBR Textures
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const { colorMap, bumpMap, runeMap, floorSigilMap } =
      createProceduralObsidianTextures(maxAniso);

    // =========================================================================
    // 3-POINT + DYNAMIC STAGE LIGHTING RIG
    // =========================================================================
    const hemiLight = new THREE.HemisphereLight('#7dd3fc', '#05070f', 0.65);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fff2df', 1.75);
    keyLight.position.set(7.5, 13.5, 8.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 32;
    keyLight.shadow.camera.left = -9;
    keyLight.shadow.camera.right = 9;
    keyLight.shadow.camera.top = 12;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#00d2ff', 2.2);
    rimLight.position.set(-8, 7, -7);
    scene.add(rimLight);

    const corePointLight = new THREE.PointLight('#00d2ff', 4.5, 16, 1.5);
    corePointLight.position.set(0, 2.7, 0);
    scene.add(corePointLight);

    // =========================================================================
    // SHARED PBR MATERIALS
    // =========================================================================
    const obsidianStoneMat = new THREE.MeshStandardMaterial({
      color: '#111a2e',
      map: colorMap,
      bumpMap,
      bumpScale: 0.04,
      roughness: 0.72,
      metalness: 0.18,
    });

    const brushedTitaniumMat = new THREE.MeshStandardMaterial({
      color: '#1e2c45',
      roughness: 0.26,
      metalness: 0.88,
    });

    const runeGlowMat = new THREE.MeshStandardMaterial({
      color: '#0b1829',
      emissive: new THREE.Color('#00d2ff'),
      emissiveMap: runeMap,
      emissiveIntensity: 2.2,
      roughness: 0.35,
      metalness: 0.55,
    });

    const solidRuneTrimMat = new THREE.MeshStandardMaterial({
      color: '#0e2438',
      emissive: new THREE.Color('#00d2ff'),
      emissiveIntensity: 1.85,
      roughness: 0.25,
      metalness: 0.65,
    });

    // =========================================================================
    // MASTER MONUMENT ROOT GROUP (For smooth scroll + touch horizontal rotation)
    // =========================================================================
    const monumentRoot = new THREE.Group();
    scene.add(monumentRoot);

    // 0. GROUND PLANE & SANCTUARY RUNE FLOOR (Contact Grounding)
    const groundPlane = new THREE.Mesh(
      new THREE.CircleGeometry(28, 48),
      new THREE.MeshStandardMaterial({
        color: '#060a14',
        roughness: 0.82,
        metalness: 0.22,
      })
    );
    groundPlane.rotation.x = -Math.PI / 2;
    groundPlane.position.y = 0;
    groundPlane.receiveShadow = true;
    monumentRoot.add(groundPlane);

    const floorSigilMat = new THREE.MeshBasicMaterial({
      map: floorSigilMap,
      color: new THREE.Color('#00d2ff'),
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const floorSigil = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 11.5), floorSigilMat);
    floorSigil.rotation.x = -Math.PI / 2;
    floorSigil.position.y = 0.02;
    monumentRoot.add(floorSigil);

    // =========================================================================
    // STAGE 1: CARTENON OBSIDIAN PEDESTAL (Composite Multi-Part Architectural Base)
    // =========================================================================
    const pedestalGroup = new THREE.Group();
    monumentRoot.add(pedestalGroup);

    // Step 1: Wide octagonal foundation plinth
    const plinthBottom = new THREE.Mesh(
      new THREE.CylinderGeometry(3.45, 3.85, 0.36, 8),
      obsidianStoneMat
    );
    plinthBottom.position.y = 0.18;
    plinthBottom.castShadow = true;
    plinthBottom.receiveShadow = true;
    pedestalGroup.add(plinthBottom);

    // Step 2: Middle bevelled octagonal dais
    const plinthMid = new THREE.Mesh(
      new THREE.CylinderGeometry(2.65, 2.95, 0.34, 8),
      obsidianStoneMat
    );
    plinthMid.position.y = 0.53;
    plinthMid.castShadow = true;
    plinthMid.receiveShadow = true;
    pedestalGroup.add(plinthMid);

    // Incised glowing rune collar between step 1 & step 2
    const pedestalRuneRing = new THREE.Mesh(
      new THREE.CylinderGeometry(2.97, 2.99, 0.11, 8, 1, true),
      runeGlowMat
    );
    pedestalRuneRing.position.y = 0.44;
    pedestalGroup.add(pedestalRuneRing);

    // Step 3: Upper altar table with brushed titanium rim
    const altarTop = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 1.98, 0.28, 8),
      obsidianStoneMat
    );
    altarTop.position.y = 0.84;
    altarTop.castShadow = true;
    altarTop.receiveShadow = true;
    pedestalGroup.add(altarTop);

    const altarRim = new THREE.Mesh(
      new THREE.TorusGeometry(1.76, 0.055, 10, 8),
      brushedTitaniumMat
    );
    altarRim.rotation.x = Math.PI / 2;
    altarRim.rotation.z = Math.PI / 8;
    altarRim.position.y = 0.99;
    pedestalGroup.add(altarRim);

    const altarInnerGlowRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.38, 0.032, 10, 32),
      solidRuneTrimMat
    );
    altarInnerGlowRing.rotation.x = Math.PI / 2;
    altarInnerGlowRing.position.y = 1.0;
    pedestalGroup.add(altarInnerGlowRing);

    // 4 Cardinal Bevelled Approach Buttresses (gives real sculptural architectural weight)
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2 + Math.PI / 4;
      const buttress = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.62, 1.15),
        brushedTitaniumMat
      );
      buttress.position.set(Math.cos(angle) * 2.55, 0.31, Math.sin(angle) * 2.55);
      buttress.rotation.y = -angle + Math.PI / 2;
      buttress.castShadow = true;
      buttress.receiveShadow = true;
      pedestalGroup.add(buttress);
    }

    // =========================================================================
    // STAGE 1: 3 DAILY QUEST FLAME BRAZIERS (Composite 5-Part Pillars + Real PointLights)
    // =========================================================================
    interface BrazierRig {
      flameGroup: THREE.Group;
      outerFlameMat: THREE.MeshBasicMaterial;
      innerFlameMat: THREE.MeshBasicMaterial;
      emberMat: THREE.MeshStandardMaterial;
      pointLight: THREE.PointLight;
      sparks: THREE.Mesh[];
      litFactor: number;
    }

    const braziers: BrazierRig[] = [];
    const brazierRadius = 3.05;
    const brazierAngles = [Math.PI * 0.16, Math.PI * 0.84, Math.PI * 1.5];

    brazierAngles.forEach((angle) => {
      const bGroup = new THREE.Group();
      bGroup.position.set(Math.cos(angle) * brazierRadius, 0, Math.sin(angle) * brazierRadius);

      // Base foot
      const foot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.36, 0.44, 0.22, 6),
        obsidianStoneMat
      );
      foot.position.y = 0.11;
      foot.castShadow = true;
      foot.receiveShadow = true;
      bGroup.add(foot);

      // Fluted dark-stone shaft
      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.24, 1.08, 6),
        obsidianStoneMat
      );
      shaft.position.y = 0.76;
      shaft.castShadow = true;
      bGroup.add(shaft);

      // Metallic collar & flared fire bowl
      const bowl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.2, 0.28, 6),
        brushedTitaniumMat
      );
      bowl.position.y = 1.42;
      bowl.castShadow = true;
      bGroup.add(bowl);

      // Ember coal core
      const emberMat = new THREE.MeshStandardMaterial({
        color: '#1b263b',
        emissive: new THREE.Color('#00d2ff'),
        emissiveIntensity: 0.08,
        roughness: 0.6,
      });
      const emberBed = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), emberMat);
      emberBed.scale.set(1, 0.45, 1);
      emberBed.position.y = 1.54;
      bGroup.add(emberBed);

      // Animated 3D dual-layer flame assembly
      const flameGroup = new THREE.Group();
      flameGroup.position.y = 1.62;
      const outerFlameMat = new THREE.MeshBasicMaterial({
        color: '#00d2ff',
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const outerFlame = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.78, 6), outerFlameMat);
      outerFlame.position.y = 0.32;
      flameGroup.add(outerFlame);

      const innerFlameMat = new THREE.MeshBasicMaterial({
        color: '#ffcf70',
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const innerFlame = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.48, 5), innerFlameMat);
      innerFlame.position.y = 0.22;
      flameGroup.add(innerFlame);

      const sparks: THREE.Mesh[] = [];
      for (let s = 0; s < 3; s++) {
        const sp = new THREE.Mesh(new THREE.OctahedronGeometry(0.04, 0), innerFlameMat);
        sp.position.set((s - 1) * 0.1, 0.35 + s * 0.2, 0);
        flameGroup.add(sp);
        sparks.push(sp);
      }

      bGroup.add(flameGroup);

      // Real dynamic point light illuminating pedestal when quest is checked
      const pointLight = new THREE.PointLight('#38d9ff', 0, 7.5, 1.7);
      pointLight.position.set(0, 2.05, 0);
      bGroup.add(pointLight);

      pedestalGroup.add(bGroup);
      braziers.push({
        flameGroup,
        outerFlameMat,
        innerFlameMat,
        emberMat,
        pointLight,
        sparks,
        litFactor: 0,
      });
    });

    // =========================================================================
    // STAGE 1: FLOATING SYSTEM CRYSTAL ASSEMBLY (Hero 3D Centerpiece)
    // =========================================================================
    const crystalAssembly = new THREE.Group();
    crystalAssembly.position.set(0, 2.45, 0);
    monumentRoot.add(crystalAssembly);

    // Inner glowing energy heart
    const crystalCoreMat = new THREE.MeshStandardMaterial({
      color: '#a5f3fc',
      emissive: new THREE.Color('#00d2ff'),
      emissiveIntensity: 2.6,
      roughness: 0.15,
      metalness: 0.1,
    });
    const crystalCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.56, 0), crystalCoreMat);
    crystalCore.scale.set(0.75, 1.48, 0.75);
    crystalAssembly.add(crystalCore);

    // Outer optical crystal shell (captures crisp RoomEnvironment highlights!)
    const crystalShellMat = new THREE.MeshPhysicalMaterial({
      color: '#0ea5e9',
      emissive: new THREE.Color('#0077b6'),
      emissiveIntensity: 0.45,
      roughness: 0.08,
      metalness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    });
    const crystalShell = new THREE.Mesh(new THREE.OctahedronGeometry(0.84, 0), crystalShellMat);
    crystalShell.scale.set(0.82, 1.56, 0.82);
    crystalShell.renderOrder = 2;
    crystalAssembly.add(crystalShell);

    // Precision wireframe crystal facet cage
    const crystalWireMat = new THREE.LineBasicMaterial({
      color: '#7eeeff',
      transparent: true,
      opacity: 0.75,
    });
    const crystalWire = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.OctahedronGeometry(0.88, 0)),
      crystalWireMat
    );
    crystalWire.scale.set(0.82, 1.56, 0.82);
    crystalAssembly.add(crystalWire);

    // Counter-rotating 3D Astrolabe Rune Rings (instantly reads as true sculptural 3D volume!)
    const astrolabeRingA = new THREE.Group();
    const ringAMesh = new THREE.Mesh(
      new THREE.TorusGeometry(1.22, 0.032, 10, 48),
      brushedTitaniumMat
    );
    astrolabeRingA.add(ringAMesh);
    for (let n = 0; n < 4; n++) {
      const a = (n * Math.PI) / 2;
      const node = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), solidRuneTrimMat);
      node.position.set(Math.cos(a) * 1.22, Math.sin(a) * 1.22, 0);
      astrolabeRingA.add(node);
    }
    astrolabeRingA.rotation.set(Math.PI * 0.34, 0.25, 0);
    crystalAssembly.add(astrolabeRingA);

    const astrolabeRingB = new THREE.Group();
    const ringBMesh = new THREE.Mesh(
      new THREE.TorusGeometry(1.48, 0.022, 8, 48),
      solidRuneTrimMat
    );
    astrolabeRingB.add(ringBMesh);
    astrolabeRingB.rotation.set(-Math.PI * 0.28, 0.5, 0.3);
    crystalAssembly.add(astrolabeRingB);

    // Volumetric Altar Energy Shaft rising into the crystal
    const altarBeamMat = new THREE.MeshBasicMaterial({
      color: '#00d2ff',
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const altarBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 1.15, 2.2, 24, 1, true),
      altarBeamMat
    );
    altarBeam.position.y = 2.08;
    monumentRoot.add(altarBeam);

    // =========================================================================
    // CLICKABLE / HOVERABLE ARCHITECTURAL TIER RINGS (Stages 2, 3 & 4)
    // =========================================================================
    interface TierRig {
      id: StatuteTierId;
      requiredStage: 2 | 3 | 4;
      group: THREE.Group;
      targetY: number;
      hiddenY: number;
      emissiveMat: THREE.MeshStandardMaterial;
      hitProxy: THREE.Mesh;
      breakShards: THREE.Group;
    }

    const tierRigs: TierRig[] = [];
    const clickableProxies: THREE.Mesh[] = [];

    function createArchitecturalTier(config: {
      id: StatuteTierId;
      requiredStage: 2 | 3 | 4;
      targetY: number;
      radiusTop: number;
      radiusBottom: number;
      height: number;
      ribCount: number;
      hasFloatingSentinels?: boolean;
      isSummitCrown?: boolean;
    }): TierRig {
      const group = new THREE.Group();
      const hiddenY = config.targetY - 2.6;
      group.position.y = hiddenY;
      group.scale.setScalar(0.01);
      group.visible = false;

      const emissiveMat = new THREE.MeshStandardMaterial({
        color: '#0d1b32',
        emissive: new THREE.Color('#00d2ff'),
        emissiveMap: runeMap,
        emissiveIntensity: 2.0,
        roughness: 0.28,
        metalness: 0.6,
      });

      if (!config.isSummitCrown) {
        // Primary octagonal stone fortress bastion ring
        const coreDrum = new THREE.Mesh(
          new THREE.CylinderGeometry(config.radiusTop, config.radiusBottom, config.height, 8),
          obsidianStoneMat
        );
        coreDrum.castShadow = true;
        coreDrum.receiveShadow = true;
        group.add(coreDrum);

        // Glowing incised rune belt wrapping the bastion
        const runeBelt = new THREE.Mesh(
          new THREE.CylinderGeometry(
            config.radiusTop + 0.035,
            config.radiusBottom + 0.035,
            config.height * 0.42,
            8,
            1,
            true
          ),
          emissiveMat
        );
        group.add(runeBelt);

        // Chamfered metallic top & bottom architectural cornices
        const topCornice = new THREE.Mesh(
          new THREE.TorusGeometry(config.radiusTop + 0.04, 0.06, 8, 8),
          brushedTitaniumMat
        );
        topCornice.rotation.x = Math.PI / 2;
        topCornice.rotation.z = Math.PI / 8;
        topCornice.position.y = config.height / 2;
        group.add(topCornice);

        const botCornice = new THREE.Mesh(
          new THREE.TorusGeometry(config.radiusBottom + 0.04, 0.055, 8, 8),
          brushedTitaniumMat
        );
        botCornice.rotation.x = Math.PI / 2;
        botCornice.rotation.z = Math.PI / 8;
        botCornice.position.y = -config.height / 2;
        group.add(botCornice);

        // Sculpted gothic buttress ribs around perimeter
        for (let r = 0; r < config.ribCount; r++) {
          const a = (r / config.ribCount) * Math.PI * 2;
          const ribRadius = (config.radiusTop + config.radiusBottom) * 0.5 + 0.08;
          const rib = new THREE.Mesh(
            new THREE.BoxGeometry(0.16, config.height * 1.16, 0.26),
            brushedTitaniumMat
          );
          rib.position.set(Math.cos(a) * ribRadius, 0, Math.sin(a) * ribRadius);
          rib.rotation.y = -a + Math.PI / 2;
          rib.castShadow = true;
          group.add(rib);
        }

        // Optional hovering sentinel monolith shards (Stage 3 Tier 4)
        if (config.hasFloatingSentinels) {
          for (let s = 0; s < 4; s++) {
            const a = (s * Math.PI) / 2 + Math.PI / 4;
            const shard = new THREE.Mesh(
              new THREE.OctahedronGeometry(0.24, 0),
              emissiveMat
            );
            shard.scale.set(0.65, 2.2, 0.65);
            shard.position.set(
              Math.cos(a) * (config.radiusBottom + 0.65),
              0.15,
              Math.sin(a) * (config.radiusBottom + 0.65)
            );
            group.add(shard);
          }
        }
      } else {
        // STAGE 4 SUMMIT CROWN & SOVEREIGN BEACON (Tier 5 Viva)
        const crownRing = new THREE.Mesh(
          new THREE.TorusGeometry(1.12, 0.08, 10, 8),
          brushedTitaniumMat
        );
        crownRing.rotation.x = Math.PI / 2;
        crownRing.position.y = -0.35;
        group.add(crownRing);

        // 4 Sculpted Gothic Spire Blades framing the Apex Crystal
        for (let b = 0; b < 4; b++) {
          const a = (b * Math.PI) / 2;
          const blade = new THREE.Mesh(
            new THREE.ConeGeometry(0.22, 1.55, 4),
            obsidianStoneMat
          );
          blade.position.set(Math.cos(a) * 0.92, 0.25, Math.sin(a) * 0.92);
          blade.rotation.z = Math.cos(a) * 0.22;
          blade.rotation.x = -Math.sin(a) * 0.22;
          group.add(blade);
        }

        // Sovereign Violet-Gold Apex Crystal
        const apexCrystal = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.46, 0),
          new THREE.MeshStandardMaterial({
            color: '#fef08a',
            emissive: new THREE.Color('#c084fc'),
            emissiveIntensity: 3.0,
            roughness: 0.1,
            metalness: 0.25,
          })
        );
        apexCrystal.scale.set(0.85, 1.65, 0.85);
        apexCrystal.position.y = 0.55;
        group.add(apexCrystal);

        // Vertical Skyward Sovereign Beacon Shaft
        const beacon = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.55, 6.5, 16, 1, true),
          new THREE.MeshBasicMaterial({
            color: '#a855f7',
            transparent: true,
            opacity: 0.2,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        beacon.position.y = 3.5;
        group.add(beacon);
      }

      // Dungeon Break crimson fracture shards (visible only when tier status === 'DUNGEON_BREAK')
      const breakShards = new THREE.Group();
      const breakMat = new THREE.MeshBasicMaterial({
        color: '#ef4444',
        transparent: true,
        opacity: 0.88,
      });
      for (let f = 0; f < 6; f++) {
        const a = (f / 6) * Math.PI * 2;
        const shard = new THREE.Mesh(new THREE.TetrahedronGeometry(0.16, 0), breakMat);
        shard.position.set(
          Math.cos(a) * (config.radiusBottom + 0.52),
          ((f % 2) - 0.5) * 0.35,
          Math.sin(a) * (config.radiusBottom + 0.52)
        );
        breakShards.add(shard);
      }
      breakShards.visible = false;
      group.add(breakShards);

      // Simplified invisible raycast collider proxy for crisp, zero-lag click & hover
      const hitProxy = new THREE.Mesh(
        new THREE.CylinderGeometry(
          Math.max(config.radiusTop, config.radiusBottom) + 0.32,
          Math.max(config.radiusTop, config.radiusBottom) + 0.32,
          Math.max(config.height, 1.15),
          12
        ),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitProxy.userData.tierId = config.id;
      group.add(hitProxy);
      clickableProxies.push(hitProxy);

      monumentRoot.add(group);
      return {
        id: config.id,
        requiredStage: config.requiredStage,
        group,
        targetY: config.targetY,
        hiddenY,
        emissiveMat,
        hitProxy,
        breakShards,
      };
    }

    // Build all 5 architectural spire tiers
    tierRigs.push(
      createArchitecturalTier({
        id: 'TIER_1_BNSS',
        requiredStage: 2,
        targetY: 3.95,
        radiusTop: 1.92,
        radiusBottom: 2.15,
        height: 0.92,
        ribCount: 8,
      }),
      createArchitecturalTier({
        id: 'TIER_2_BNS',
        requiredStage: 2,
        targetY: 5.05,
        radiusTop: 1.62,
        radiusBottom: 1.85,
        height: 0.88,
        ribCount: 8,
      }),
      createArchitecturalTier({
        id: 'TIER_3_BSA',
        requiredStage: 3,
        targetY: 6.12,
        radiusTop: 1.32,
        radiusBottom: 1.54,
        height: 0.86,
        ribCount: 6,
      }),
      createArchitecturalTier({
        id: 'TIER_4_SPECIAL',
        requiredStage: 3,
        targetY: 7.12,
        radiusTop: 1.05,
        radiusBottom: 1.26,
        height: 0.82,
        ribCount: 6,
        hasFloatingSentinels: true,
      }),
      createArchitecturalTier({
        id: 'TIER_5_VIVA',
        requiredStage: 4,
        targetY: 8.35,
        radiusTop: 1.1,
        radiusBottom: 1.1,
        height: 1.3,
        ribCount: 4,
        isSummitCrown: true,
      })
    );

    // =========================================================================
    // STAGE 3+: ORBITING SHADOW SOLDIER WISPS ("ARISE" ENGINE)
    // =========================================================================
    const MAX_WISPS = 14;
    interface ShadowWisp {
      group: THREE.Group;
      radius: number;
      speed: number;
      phase: number;
      baseY: number;
      tilt: number;
    }
    const shadowWisps: ShadowWisp[] = [];
    const wispCoreGeo = new THREE.SphereGeometry(0.11, 10, 10);
    const wispAuraGeo = new THREE.TorusGeometry(0.19, 0.025, 6, 16);
    const wispCoreMat = new THREE.MeshStandardMaterial({
      color: '#1e1038',
      emissive: new THREE.Color('#8b5cf6'),
      emissiveIntensity: 3.0,
      roughness: 0.2,
    });
    const wispAuraMat = new THREE.MeshBasicMaterial({
      color: '#a855f7',
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    for (let w = 0; w < MAX_WISPS; w++) {
      const wg = new THREE.Group();
      const core = new THREE.Mesh(wispCoreGeo, wispCoreMat);
      const aura = new THREE.Mesh(wispAuraGeo, wispAuraMat);
      aura.rotation.x = Math.PI / 2;
      wg.add(core, aura);
      wg.visible = false;
      monumentRoot.add(wg);
      shadowWisps.push({
        group: wg,
        radius: 2.5 + (w % 4) * 0.55,
        speed: 0.55 + (w % 5) * 0.14,
        phase: (w / MAX_WISPS) * Math.PI * 2,
        baseY: 2.4 + (w % 6) * 0.92,
        tilt: ((w % 3) - 1) * 0.35,
      });
    }

    // =========================================================================
    // STAGE 4: MONARCH'S DOMAIN EXPANDING GROUND ENERGY RINGS + LEVEL-UP SHOCKWAVE
    // =========================================================================
    const domainRings: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; offset: number }> = [];
    for (let d = 0; d < 3; d++) {
      const mat = new THREE.MeshBasicMaterial({
        color: '#8b5cf6',
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const ring = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.32, 48), mat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.04 + d * 0.01;
      monumentRoot.add(ring);
      domainRings.push({ mesh: ring, mat, offset: d / 3 });
    }

    // Level-Up Burst Shockwave Ring (fires on Qualifying Gate pass)
    const levelUpRingMat = new THREE.MeshBasicMaterial({
      color: '#00d2ff',
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const levelUpRing = new THREE.Mesh(new THREE.RingGeometry(1.5, 2.05, 48), levelUpRingMat);
    levelUpRing.rotation.x = -Math.PI / 2;
    levelUpRing.position.y = 1.2;
    monumentRoot.add(levelUpRing);

    // =========================================================================
    // AMBIENT MANA DUST PARTICLES (50% reduced on mobile < 768px)
    // =========================================================================
    const isMobileViewport = window.innerWidth < 768;
    const particleCount = isMobileViewport ? 70 : 140;
    const pPositions = new Float32Array(particleCount * 3);
    const pSpeeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      const r = 1.8 + Math.random() * 7.8;
      const a = Math.random() * Math.PI * 2;
      pPositions[i * 3] = Math.cos(a) * r;
      pPositions[i * 3 + 1] = 0.3 + Math.random() * 9.5;
      pPositions[i * 3 + 2] = Math.sin(a) * r;
      pSpeeds[i] = 0.18 + Math.random() * 0.38;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: '#38bdf8',
      size: isMobileViewport ? 0.085 : 0.075,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    monumentRoot.add(particles);

    // Pre-warm shaders on GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // =========================================================================
    // RAYCASTER + PHONE-SAFE HORIZONTAL TOUCH ORBIT + SCROLL CHOREOGRAPHY
    // =========================================================================
    const raycaster = new THREE.Raycaster();
    let hoveredTierId: StatuteTierId | null = null;
    let lastRaycastMs = 0;

    // Horizontal-only touch spin on phones (so vertical drag ALWAYS scrolls the phone page!)
    let touchStartX = 0;
    let touchStartY = 0;
    let touchDraggingHorizontal = false;
    let touchAzimuthOffset = 0;
    let pointerDownPos = { x: 0, y: 0 };

    const updatePointerNDC = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      _pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const getVisibleClickableProxies = () =>
      tierRigs.filter((r) => r.group.visible).map((r) => r.hitProxy);

    const onPointerDown = (e: PointerEvent) => {
      if (e.target !== canvas) return;
      pointerDownPos = { x: e.clientX, y: e.clientY };
      if (e.pointerType === 'touch' && !stateRef.current.freeOrbitMobile) {
        touchStartX = e.clientX;
        touchStartY = e.clientY;
        touchDraggingHorizontal = false;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      // Phone-safe horizontal orbit gesture (yields immediately to vertical scroll)
      if (e.pointerType === 'touch' && !stateRef.current.freeOrbitMobile && e.buttons > 0) {
        const dx = e.clientX - touchStartX;
        const dy = e.clientY - touchStartY;
        if (!touchDraggingHorizontal && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.35) {
          touchDraggingHorizontal = true;
        }
        if (touchDraggingHorizontal) {
          touchAzimuthOffset += dx * 0.0085;
          touchStartX = e.clientX;
          touchStartY = e.clientY;
        }
        return;
      }

      if (e.target !== canvas) {
        if (hoveredTierId) {
          hoveredTierId = null;
          canvas.style.cursor = 'grab';
          stateRef.current.onHoverTierChange?.(null);
        }
        return;
      }

      const now = performance.now();
      if (now - lastRaycastMs < 40) return; // Throttle to 25fps
      lastRaycastMs = now;

      updatePointerNDC(e.clientX, e.clientY);
      raycaster.setFromCamera(_pointerNDC, camera);
      const hits = raycaster.intersectObjects(getVisibleClickableProxies(), false);

      if (hits.length > 0) {
        const tierId = hits[0].object.userData.tierId as StatuteTierId;
        if (hoveredTierId !== tierId) {
          hoveredTierId = tierId;
          canvas.style.cursor = 'pointer';
          const tierObj = stateRef.current.tiers.find((t) => t.id === tierId);
          stateRef.current.onHoverTierChange?.(
            tierObj
              ? { id: tierId, label: tierObj.label, status: tierObj.status }
              : { id: tierId, label: tierId, status: 'ACTIVE' }
          );
        }
      } else if (hoveredTierId !== null) {
        hoveredTierId = null;
        canvas.style.cursor = 'grab';
        stateRef.current.onHoverTierChange?.(null);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.target !== canvas) return;
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist < 7) {
        updatePointerNDC(e.clientX, e.clientY);
        raycaster.setFromCamera(_pointerNDC, camera);
        const hits = raycaster.intersectObjects(getVisibleClickableProxies(), false);
        if (hits.length > 0) {
          const tierId = hits[0].object.userData.tierId as StatuteTierId;
          stateRef.current.onSelectTier(tierId);
        }
      }
      touchDraggingHorizontal = false;
    };

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      syncTouchControlMode();
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerup', onPointerUp);
    window.addEventListener('resize', onResize);
    canvas.addEventListener('webglcontextlost', onContextLost);

    // =========================================================================
    // MAIN ANIMATION LOOP (With Software-WebGL afterDraw Pacing)
    // =========================================================================
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let currentVioletMix = 0;
    let currentStageYTarget = 2.0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const st = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const animate = () => {
      if (disposed) return;

      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();
      const s = stateRef.current;

      // Sync touch scroll permission if toggled dynamically
      syncTouchControlMode();

      // 1. Scroll-driven gentle monument rotation & parallax
      const scrollY = typeof window !== 'undefined' ? window.scrollY : 0;
      const scrollNorm = Math.min(1, scrollY / Math.max(window.innerHeight * 1.6, 1));
      const baseAutoSpin = prefersReducedMotion ? 0 : elapsed * 0.11;
      monumentRoot.rotation.y = THREE.MathUtils.damp(
        monumentRoot.rotation.y,
        baseAutoSpin + touchAzimuthOffset + scrollNorm * 0.85,
        4.5,
        delta
      );

      // 2. Stage-based electric cyan (#00d2ff) → Royal Shadow Violet (#8b5cf6) evolution
      const targetVioletMix = s.stage >= 3 ? 1 : 0;
      currentVioletMix = THREE.MathUtils.damp(currentVioletMix, targetVioletMix, 3.2, delta);
      _tempColor.copy(_colorCyan).lerp(_colorViolet, currentVioletMix);

      runeGlowMat.emissive.copy(_tempColor);
      solidRuneTrimMat.emissive.copy(_tempColor);
      rimLight.color.copy(_tempColor);
      corePointLight.color.copy(_tempColor);
      crystalCoreMat.emissive.copy(_tempColor);
      altarBeamMat.color.copy(_tempColor);
      floorSigilMat.color.copy(_tempColor);
      particleMat.color.copy(_tempColor);
      crystalWireMat.color.copy(_tempColor).lerp(new THREE.Color('#ffffff'), 0.35);

      // 3. Stage-based smooth camera target Y & distance framing (yields when user orbits!)
      const desiredTargetY =
        s.stage === 4 ? 4.35 : s.stage === 3 ? 3.85 : s.stage === 2 ? 3.05 : 2.05;
      currentStageYTarget = THREE.MathUtils.damp(currentStageYTarget, desiredTargetY, 2.8, delta);
      controls.target.y = currentStageYTarget + scrollNorm * 0.55;

      if (!userInteracting) {
        const desiredCamZ =
          s.stage === 4 ? 14.6 : s.stage === 3 ? 13.0 : s.stage === 2 ? 11.4 : 9.4;
        const desiredCamY =
          s.stage === 4 ? 6.6 : s.stage === 3 ? 5.6 : s.stage === 2 ? 4.5 : 3.6;
        const isNarrow = window.innerWidth < 768;
        const responsiveZ = isNarrow ? desiredCamZ * 1.18 : desiredCamZ;
        _tempTarget.set(camera.position.x, desiredCamY - scrollNorm * 0.6, camera.position.z);
        const currentDist = Math.hypot(camera.position.x, camera.position.z) || 1;
        const nextDist = THREE.MathUtils.damp(currentDist, responsiveZ, 2.2, delta);
        const ratio = nextDist / currentDist;
        camera.position.x *= ratio;
        camera.position.z *= ratio;
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _tempTarget.y, 2.2, delta);
      }

      // 4. Floating System Crystal levitation + dual astrolabe rings
      const bob = prefersReducedMotion ? 0 : Math.sin(elapsed * 1.9) * 0.14;
      crystalAssembly.position.y = 2.45 + bob;
      if (!prefersReducedMotion) {
        crystalCore.rotation.y = elapsed * 0.72;
        crystalShell.rotation.y = -elapsed * 0.42;
        crystalWire.rotation.y = -elapsed * 0.42;
        astrolabeRingA.rotation.z = elapsed * 0.55;
        astrolabeRingA.rotation.x = Math.PI * 0.34 + Math.sin(elapsed * 0.7) * 0.12;
        astrolabeRingB.rotation.y = -elapsed * 0.48;
      }
      const pulse = 1.0 + Math.sin(elapsed * 2.8) * 0.18;
      crystalCoreMat.emissiveIntensity = 2.3 * pulse + burstEnergyRef.current * 2.8;
      corePointLight.intensity = 4.2 * pulse + burstEnergyRef.current * 4.5;

      // 5. 3 Cartenon Daily Quest Flame Braziers (ignite smoothly in real time)
      braziers.forEach((b, idx) => {
        const targetLit = s.dailyBraziers[idx] ? 1 : 0;
        b.litFactor = THREE.MathUtils.damp(b.litFactor, targetLit, 5.0, delta);
        const flicker = prefersReducedMotion ? 1 : 0.88 + Math.sin(elapsed * 11 + idx * 2.1) * 0.14;

        b.emberMat.emissive.copy(_colorAmber).lerp(_tempColor, 0.35);
        b.emberMat.emissiveIntensity = 0.08 + b.litFactor * 2.4 * flicker;
        b.outerFlameMat.color.copy(_tempColor).lerp(_colorAmber, 0.45);
        b.outerFlameMat.opacity = b.litFactor * 0.82;
        b.innerFlameMat.opacity = b.litFactor * 0.95;
        b.flameGroup.scale.set(
          0.6 + b.litFactor * 0.5,
          0.2 + b.litFactor * 0.95 * flicker,
          0.6 + b.litFactor * 0.5
        );
        b.pointLight.color.copy(_colorAmber).lerp(_tempColor, 0.4);
        b.pointLight.intensity = b.litFactor * 3.8 * flicker;

        b.sparks.forEach((sp, spIdx) => {
          const cycle = (elapsed * 1.4 + spIdx * 0.33 + idx * 0.2) % 1;
          sp.position.y = 0.25 + cycle * 0.85;
          sp.position.x = Math.sin(elapsed * 4 + spIdx + idx) * 0.12;
          sp.scale.setScalar(b.litFactor * (1 - cycle) * 1.1);
        });
      });

      // 6. Architectural Spire Tiers (Stage 2, 3, 4 rising construction + hover + Dungeon Break crimson decay)
      tierRigs.forEach((rig, idx) => {
        const shouldShow = s.stage >= rig.requiredStage;
        const tierState = s.tiers.find((t) => t.id === rig.id);
        const isDungeonBreak = tierState?.status === 'DUNGEON_BREAK';
        const isHovered = hoveredTierId === rig.id;

        if (shouldShow) {
          rig.group.visible = true;
          const hoverLift = isHovered ? 0.14 : 0;
          rig.group.position.y = THREE.MathUtils.damp(
            rig.group.position.y,
            rig.targetY + hoverLift,
            4.2,
            delta
          );
          const targetScale = isHovered ? 1.045 : 1.0;
          const nextS = THREE.MathUtils.damp(rig.group.scale.x, targetScale, 5.0, delta);
          rig.group.scale.setScalar(nextS);

          if (!prefersReducedMotion) {
            rig.group.rotation.y = Math.sin(elapsed * 0.25 + idx) * 0.08;
          }

          if (isDungeonBreak) {
            const dangerPulse = 1.6 + Math.sin(elapsed * 6.5) * 0.9;
            rig.emissiveMat.emissive.copy(_colorCrimson);
            rig.emissiveMat.emissiveIntensity = dangerPulse;
            rig.breakShards.visible = true;
            rig.breakShards.rotation.y = elapsed * 1.35;
          } else {
            rig.breakShards.visible = false;
            rig.emissiveMat.emissive.copy(
              rig.id === 'TIER_5_VIVA' ? _colorGold.clone().lerp(_colorViolet, 0.5) : _tempColor
            );
            rig.emissiveMat.emissiveIntensity = isHovered ? 3.6 : 2.1;
          }
        } else {
          rig.group.position.y = THREE.MathUtils.damp(rig.group.position.y, rig.hiddenY, 5.5, delta);
          const nextS = THREE.MathUtils.damp(rig.group.scale.x, 0.01, 6.0, delta);
          rig.group.scale.setScalar(nextS);
          if (nextS < 0.04) {
            rig.group.visible = false;
          }
        }
      });

      // 7. Orbiting Shadow Soldier Wisps ("ARISE" Engine, active at Stage 3+ or whenever shadowArmyCount > 0 at Stage 2+)
      const visibleWispCount =
        s.stage >= 3
          ? Math.min(MAX_WISPS, Math.max(4, s.shadowArmyCount + (s.stage === 4 ? 4 : 2)))
          : s.stage === 2 && s.shadowArmyCount > 0
          ? Math.min(4, s.shadowArmyCount)
          : 0;

      shadowWisps.forEach((w, idx) => {
        if (idx < visibleWispCount) {
          w.group.visible = true;
          const a = elapsed * w.speed + w.phase;
          w.group.position.set(
            Math.cos(a) * w.radius,
            w.baseY + Math.sin(a * 1.6) * 0.42,
            Math.sin(a) * w.radius
          );
          w.group.rotation.y = -a;
          w.group.rotation.z = w.tilt;
        } else {
          w.group.visible = false;
        }
      });

      // 8. Stage 4 Monarch's Domain Expanding Ground Rings
      domainRings.forEach((dr) => {
        if (s.stage >= 4) {
          const cycle = (elapsed * 0.34 + dr.offset) % 1;
          const scale = 1.6 + cycle * 6.4;
          dr.mesh.scale.setScalar(scale);
          dr.mat.opacity = (1 - cycle) * 0.55;
        } else {
          dr.mat.opacity = THREE.MathUtils.damp(dr.mat.opacity, 0, 5, delta);
        }
      });

      // 9. Qualifying Gate Level-Up Flash Shockwave
      if (burstEnergyRef.current > 0.01) {
        burstEnergyRef.current = THREE.MathUtils.damp(burstEnergyRef.current, 0, 2.2, delta);
        const progress = 1 - burstEnergyRef.current;
        levelUpRing.position.y = 1.0 + progress * 7.2;
        levelUpRing.scale.setScalar(1.0 + progress * 3.4);
        levelUpRingMat.color.copy(_tempColor);
        levelUpRingMat.opacity = burstEnergyRef.current * 0.85;
      } else {
        levelUpRingMat.opacity = 0;
      }

      // 10. Ambient Rising Mana Particles
      if (!prefersReducedMotion) {
        const posAttr = particleGeo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < particleCount; i++) {
          let py = posAttr.getY(i) + pSpeeds[i] * delta;
          if (py > 10.2) py = 0.25;
          posAttr.setY(i, py);
        }
        posAttr.needsUpdate = true;
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(animate);
      } else {
        frameId = requestAnimationFrame(animate);
      }
    };

    animate();

    // Cleanup & complete GPU disposal on unmount
    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      colorMap.dispose();
      bumpMap.dispose();
      runeMap.dispose();
      floorSigilMap.dispose();
      envRT.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material?.dispose();
          }
        }
      });
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  if (webglUnavailable) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 bg-[#060913] pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 40%, rgba(0, 210, 255, 0.16), rgba(6, 9, 19, 0.96) 65%)',
        }}
      />
    );
  }

  return (
    <div
      ref={mountRef}
      id="appix-solo-leveling-3d-canvas"
      className="fixed inset-0 z-0"
      aria-label="Interactive 3D Solo Leveling Progress Monument"
    />
  );
};

export default SoloLevelingMonument3D;
