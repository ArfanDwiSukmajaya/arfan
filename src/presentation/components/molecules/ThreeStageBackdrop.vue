<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import * as THREE from 'three';

const containerRef = ref<HTMLElement | null>(null);

let renderer: THREE.WebGLRenderer | null = null;
let scene: THREE.Scene | null = null;
let camera: THREE.PerspectiveCamera | null = null;
let frameId = 0;
let resizeObserver: ResizeObserver | null = null;

let targetMouseX = 0;
let targetMouseY = 0;

function handlePointerMove(event: PointerEvent): void {
  targetMouseX = (event.clientX / window.innerWidth - 0.5) * 2;
  targetMouseY = (event.clientY / window.innerHeight - 0.5) * 2;
}

onMounted(() => {
  const container = containerRef.value;
  if (!container) return;

  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || 680;

  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x09090b, 0.075);

  camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 60);
  camera.position.set(0, 1.35, 8.5);
  camera.lookAt(0, 0.2, 0);

  renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);
  container.appendChild(renderer.domElement);

  // 1. Subtle 3D Perspective Floor Grid
  const grid = new THREE.GridHelper(28, 36, 0xf59e0b, 0x27272a);
  grid.position.y = -2.3;
  const gridMats = Array.isArray(grid.material) ? grid.material : [grid.material];
  gridMats.forEach((m, idx) => {
    m.transparent = true;
    m.opacity = idx === 0 ? 0.24 : 0.35;
  });
  scene.add(grid);

  // 2. Orbiting 3D Wireframe Rings behind the MacBook stage
  const ringsGroup = new THREE.Group();
  ringsGroup.position.set(0, 0.3, -2.8);

  const ring1Geo = new THREE.TorusGeometry(4.2, 0.014, 8, 96);
  const ring1Mat = new THREE.MeshBasicMaterial({
    color: 0xfbbf24,
    transparent: true,
    opacity: 0.22,
  });
  const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
  ring1.rotation.x = 1.18;
  ring1.rotation.y = 0.28;
  ringsGroup.add(ring1);

  const ring2Geo = new THREE.TorusGeometry(5.1, 0.012, 8, 96);
  const ring2Mat = new THREE.MeshBasicMaterial({
    color: 0x71717a,
    transparent: true,
    opacity: 0.26,
  });
  const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
  ring2.rotation.x = -0.95;
  ring2.rotation.y = -0.4;
  ringsGroup.add(ring2);

  scene.add(ringsGroup);

  // 3. 3D Depth Particle Cloud
  const particleCount = 180;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 18;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
    positions[i * 3 + 2] = -Math.random() * 10 + 1.5;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const particleMat = new THREE.PointsMaterial({
    color: 0xfcd34d,
    size: 0.055,
    transparent: true,
    opacity: 0.65,
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  let tick = 0;
  const animate = (): void => {
    frameId = window.requestAnimationFrame(animate);
    if (!renderer || !scene || !camera) return;

    tick += 0.004;

    // Smooth camera parallax following cursor
    const targetCamX = targetMouseX * 0.55;
    const targetCamY = 1.35 - targetMouseY * 0.28;
    camera.position.x += (targetCamX - camera.position.x) * 0.04;
    camera.position.y += (targetCamY - camera.position.y) * 0.04;
    camera.lookAt(0, 0.15, 0);

    ring1.rotation.z = tick * 0.6;
    ring2.rotation.z = -tick * 0.45;
    ringsGroup.rotation.y = Math.sin(tick * 0.5) * 0.12 + targetMouseX * 0.15;

    particles.rotation.y = tick * 0.12;
    grid.position.z = (tick * 2.5) % (28 / 36);

    renderer.render(scene, camera);
  };
  animate();

  resizeObserver = new ResizeObserver((entries) => {
    const entry = entries[0];
    if (!entry || !renderer || !camera) return;
    const w = entry.contentRect.width;
    const h = entry.contentRect.height;
    if (w > 0 && h > 0) {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
  });
  resizeObserver.observe(container);

  window.addEventListener('pointermove', handlePointerMove, { passive: true });
});

onUnmounted(() => {
  window.cancelAnimationFrame(frameId);
  window.removeEventListener('pointermove', handlePointerMove);
  resizeObserver?.disconnect();
  if (renderer) {
    renderer.dispose();
    renderer.domElement.remove();
  }
  scene?.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.LineSegments) {
      obj.geometry.dispose();
      if (Array.isArray(obj.material)) {
        obj.material.forEach((m) => m.dispose());
      } else {
        obj.material.dispose();
      }
    }
  });
});
</script>

<template>
  <div
    ref="containerRef"
    class="pointer-events-none h-full w-full"
    style="mask-image: linear-gradient(to bottom, transparent, black 18%, black 82%, transparent)"
    aria-hidden="true"
  />
</template>
