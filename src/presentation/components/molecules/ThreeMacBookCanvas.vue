<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue';
import * as THREE from 'three';

const props = defineProps<{
  openProgress: number;
  projectTitle?: string;
  projectTag?: string;
}>();

const containerRef = ref<HTMLElement | null>(null);

let renderer: THREE.WebGLRenderer | null = null;
let scene: THREE.Scene | null = null;
let camera: THREE.PerspectiveCamera | null = null;
let rigGroup: THREE.Group | null = null;
let lidPivot: THREE.Group | null = null;
let screenMat: THREE.MeshStandardMaterial | null = null;
let keyMat: THREE.MeshStandardMaterial | null = null;
let animFrameId = 0;

function createScreenTexture(title: string, tag: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Deep macOS dark wallpaper
    const grad = ctx.createRadialGradient(240, 140, 40, 512, 320, 620);
    grad.addColorStop(0, '#18181f');
    grad.addColorStop(1, '#09090d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Top menu bar
    ctx.fillStyle = 'rgba(24, 24, 27, 0.92)';
    ctx.fillRect(0, 0, canvas.width, 34);
    ctx.fillStyle = '#e4e4e7';
    ctx.font = '600 15px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText('ArfanOS   Projects   Workspace', 24, 22);

    // Active window card
    ctx.fillStyle = '#111116';
    ctx.strokeStyle = '#3f3f46';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(64, 68, 896, 460, 16);
    ctx.fill();
    ctx.stroke();

    // Window traffic lights
    const lights = ['#ff5f57', '#febc2e', '#28c840'];
    lights.forEach((color, idx) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(96 + idx * 20, 94, 6, 0, Math.PI * 2);
      ctx.fill();
    });

    // Tag pill
    ctx.fillStyle = '#27272a';
    ctx.beginPath();
    ctx.roundRect(104, 150, 180, 30, 8);
    ctx.fill();
    ctx.fillStyle = '#a1a1aa';
    ctx.font = '600 13px monospace';
    ctx.fillText(tag.toUpperCase().slice(0, 18), 118, 170);

    // Project Title
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 40px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText(title.slice(0, 32), 104, 232);

    // Subtle preview skeleton bars
    ctx.fillStyle = '#27272a';
    ctx.beginPath();
    ctx.roundRect(104, 270, 420, 180, 12);
    ctx.fill();

    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.roundRect(560, 270, 140, 36, 8);
    ctx.fill();

    // Bottom Dock
    ctx.fillStyle = 'rgba(39, 39, 42, 0.85)';
    ctx.beginPath();
    ctx.roundRect(362, 554, 300, 56, 16);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function applyProgress(rawProgress: number): void {
  if (!rigGroup || !lidPivot) return;
  const p = Math.min(1, Math.max(0, rawProgress));
  const t = p * p * (3 - 2 * p);

  // Lid swings from closed (+90 deg flat on base) to open (-10 deg)
  const closedAngle = Math.PI / 2 - 0.03;
  const openAngle = -0.16;
  lidPivot.rotation.x = THREE.MathUtils.lerp(closedAngle, openAngle, t);

  // Rig grows from compact closed MacBook to prominent open MacBook
  const s = THREE.MathUtils.lerp(0.68, 1.08, t);
  rigGroup.scale.set(s, s, s);
  rigGroup.rotation.x = THREE.MathUtils.lerp(0.56, 0.06, t);
  rigGroup.rotation.y = THREE.MathUtils.lerp(-0.46, 0, t);
  rigGroup.position.y = THREE.MathUtils.lerp(-0.1, -0.78, t);

  if (screenMat) {
    screenMat.emissiveIntensity = THREE.MathUtils.lerp(0.05, 0.9, t);
  }
  if (keyMat) {
    keyMat.emissiveIntensity = THREE.MathUtils.lerp(0, 0.35, t);
  }
}

function handleResize(): void {
  const container = containerRef.value;
  if (!container || !renderer || !camera) return;
  const w = container.clientWidth;
  const h = container.clientHeight;
  if (w === 0 || h === 0) return;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
}

onMounted(() => {
  const container = containerRef.value;
  if (!container) return;

  scene = new THREE.Scene();

  const width = container.clientWidth || 900;
  const height = container.clientHeight || 520;
  camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
  camera.position.set(0, 0.95, 5.4);
  camera.lookAt(0, 0.05, 0);

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  container.appendChild(renderer.domElement);

  // Studio Lighting
  const ambient = new THREE.AmbientLight(0xffffff, 0.85);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
  keyLight.position.set(3.5, 5, 4);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x93c5fd, 1.1);
  rimLight.position.set(-4, 3, -3);
  scene.add(rimLight);

  const emeraldFill = new THREE.PointLight(0x34d399, 0.6, 8);
  emeraldFill.position.set(0, 1.4, 2);
  scene.add(emeraldFill);

  rigGroup = new THREE.Group();
  scene.add(rigGroup);

  const aluminumMat = new THREE.MeshStandardMaterial({
    color: 0x2c2c32,
    metalness: 0.85,
    roughness: 0.28,
  });

  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: 0x111115,
    metalness: 0.3,
    roughness: 0.6,
  });

  // 1. Lower Unibody Base
  const baseGeo = new THREE.BoxGeometry(3.6, 0.1, 2.42);
  const baseMesh = new THREE.Mesh(baseGeo, aluminumMat);
  rigGroup.add(baseMesh);

  // Recessed Keyboard Well
  const wellGeo = new THREE.BoxGeometry(2.7, 0.015, 0.96);
  const wellMesh = new THREE.Mesh(wellGeo, darkTrimMat);
  wellMesh.position.set(0, 0.052, -0.22);
  rigGroup.add(wellMesh);

  // Individual Backlit Keys
  keyMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    emissive: 0x34d399,
    emissiveIntensity: 0,
    roughness: 0.5,
  });
  const keyGeo = new THREE.BoxGeometry(0.18, 0.018, 0.18);
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 12; c++) {
      const k = new THREE.Mesh(keyGeo, keyMat);
      k.position.set(-1.18 + c * 0.214, 0.06, -0.56 + r * 0.225);
      rigGroup.add(k);
    }
  }

  // Force Touch Trackpad
  const trackpadGeo = new THREE.BoxGeometry(1.18, 0.012, 0.72);
  const trackpadMat = new THREE.MeshStandardMaterial({
    color: 0x222228,
    metalness: 0.6,
    roughness: 0.35,
  });
  const trackpadMesh = new THREE.Mesh(trackpadGeo, trackpadMat);
  trackpadMesh.position.set(0, 0.052, 0.68);
  rigGroup.add(trackpadMesh);

  // Hinge Cylinder
  const hingeGeo = new THREE.CylinderGeometry(0.05, 0.05, 2.9, 20);
  hingeGeo.rotateZ(Math.PI / 2);
  const hingeMesh = new THREE.Mesh(hingeGeo, darkTrimMat);
  hingeMesh.position.set(0, 0.05, -1.18);
  rigGroup.add(hingeMesh);

  // 2. Hinged Screen Lid Pivot
  lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.05, -1.18);
  rigGroup.add(lidPivot);

  // Lid Outer Aluminum Shell
  const lidGeo = new THREE.BoxGeometry(3.6, 2.34, 0.065);
  const lidMesh = new THREE.Mesh(lidGeo, aluminumMat);
  lidMesh.position.set(0, 1.18, 0);
  lidPivot.add(lidMesh);

  // Outer Lid Metallic Apple-Inspired Emblem (visible while closed)
  const logoGeo = new THREE.CircleGeometry(0.16, 32);
  const logoMat = new THREE.MeshStandardMaterial({
    color: 0xd4d4d8,
    metalness: 0.95,
    roughness: 0.15,
    emissive: 0xffffff,
    emissiveIntensity: 0.08,
  });
  const logoMesh = new THREE.Mesh(logoGeo, logoMat);
  logoMesh.position.set(0, 1.2, -0.036);
  logoMesh.rotation.y = Math.PI;
  lidPivot.add(logoMesh);

  // Inner Black Glass Bezel
  const bezelGeo = new THREE.PlaneGeometry(3.48, 2.22);
  const bezelMesh = new THREE.Mesh(bezelGeo, darkTrimMat);
  bezelMesh.position.set(0, 1.18, 0.034);
  lidPivot.add(bezelMesh);

  // Active Screen Texture
  const tex = createScreenTexture(
    props.projectTitle || 'TCM - PT Jasa Marga',
    props.projectTag || 'PT JASA MARGA',
  );
  screenMat = new THREE.MeshStandardMaterial({
    map: tex,
    emissiveMap: tex,
    emissive: 0xffffff,
    emissiveIntensity: 0.05,
    roughness: 0.2,
  });
  const screenGeo = new THREE.PlaneGeometry(3.34, 2.08);
  const screenMesh = new THREE.Mesh(screenGeo, screenMat);
  screenMesh.position.set(0, 1.18, 0.036);
  lidPivot.add(screenMesh);

  applyProgress(props.openProgress);

  const renderLoop = () => {
    animFrameId = requestAnimationFrame(renderLoop);
    if (renderer && scene && camera) {
      renderer.render(scene, camera);
    }
  };
  renderLoop();

  window.addEventListener('resize', handleResize);
});

watch(
  () => props.openProgress,
  (val) => {
    applyProgress(val);
  },
);

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
  cancelAnimationFrame(animFrameId);
  renderer?.dispose();
  renderer = null;
});
</script>

<template>
  <div ref="containerRef" class="h-[440px] w-full sm:h-[540px]" />
</template>
