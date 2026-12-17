<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import * as THREE from 'three';

const containerRef = ref<HTMLElement | null>(null);

let renderer: THREE.WebGLRenderer | null = null;
let scene: THREE.Scene | null = null;
let camera: THREE.PerspectiveCamera | null = null;
let meshGroup: THREE.Group | null = null;
let frameId: number | null = null;
let resizeObserver: ResizeObserver | null = null;

let targetMouseX = 0;
let targetMouseY = 0;
let isDragging = false;
let dragPrevX = 0;
let dragPrevY = 0;
let dragVelX = 0;
let dragVelY = 0;

function handlePointerDown(event: PointerEvent): void {
  isDragging = true;
  dragPrevX = event.clientX;
  dragPrevY = event.clientY;
}

function handlePointerMove(event: PointerEvent): void {
  if (!containerRef.value) return;
  if (isDragging) {
    dragVelX = (event.clientX - dragPrevX) * 0.012;
    dragVelY = (event.clientY - dragPrevY) * 0.012;
    dragPrevX = event.clientX;
    dragPrevY = event.clientY;
    return;
  }
  const rect = containerRef.value.getBoundingClientRect();
  targetMouseX = ((event.clientX - rect.left) / rect.width - 0.5) * 1.6;
  targetMouseY = ((event.clientY - rect.top) / rect.height - 0.5) * 1.6;
}

function handlePointerUp(): void {
  isDragging = false;
}

function handlePointerLeave(): void {
  isDragging = false;
  targetMouseX = 0;
  targetMouseY = 0;
}

onMounted(() => {
  const container = containerRef.value;
  if (!container) return;

  const width = container.clientWidth || 320;
  const height = container.clientHeight || 240;

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
  camera.position.z = 4.2;

  renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height, false);
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  container.appendChild(renderer.domElement);

  meshGroup = new THREE.Group();

  // Outer wireframe icosahedron
  const outerGeo = new THREE.IcosahedronGeometry(1.45, 1);
  const outerWire = new THREE.WireframeGeometry(outerGeo);
  const outerMat = new THREE.LineBasicMaterial({
    color: 0x71717a,
    transparent: true,
    opacity: 0.45,
  });
  const outerLines = new THREE.LineSegments(outerWire, outerMat);
  meshGroup.add(outerLines);

  // Vertex nodes (warm golden sunset glow)
  const pointsMat = new THREE.PointsMaterial({
    color: 0xfcd34d,
    size: 0.075,
    transparent: true,
    opacity: 0.95,
  });
  const points = new THREE.Points(outerGeo, pointsMat);
  meshGroup.add(points);

  // Inner core ring
  const innerGeo = new THREE.IcosahedronGeometry(0.82, 0);
  const innerWire = new THREE.WireframeGeometry(innerGeo);
  const innerMat = new THREE.LineBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.52,
  });
  const innerLines = new THREE.LineSegments(innerWire, innerMat);
  meshGroup.add(innerLines);

  // Dual orbital rings
  const orbitGeo = new THREE.TorusGeometry(1.85, 0.012, 8, 72);
  const orbitMat = new THREE.LineBasicMaterial({
    color: 0xfbbf24,
    transparent: true,
    opacity: 0.3,
  });
  const orbitRing = new THREE.Mesh(orbitGeo, orbitMat);
  orbitRing.rotation.x = 1.25;
  orbitRing.rotation.y = 0.35;
  meshGroup.add(orbitRing);

  scene.add(meshGroup);

  const animate = (): void => {
    frameId = window.requestAnimationFrame(animate);
    if (!meshGroup || !renderer || !scene || !camera) return;

    if (Math.abs(dragVelX) > 0.0005 || Math.abs(dragVelY) > 0.0005) {
      meshGroup.rotation.y += dragVelX;
      meshGroup.rotation.x += dragVelY;
      dragVelX *= 0.93;
      dragVelY *= 0.93;
    } else {
      meshGroup.rotation.y += 0.004 + (targetMouseX - meshGroup.rotation.y) * 0.03;
      meshGroup.rotation.x += 0.0018 + (targetMouseY - meshGroup.rotation.x) * 0.03;
    }
    innerLines.rotation.y -= 0.005;
    orbitRing.rotation.z += 0.006;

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
      renderer.setSize(w, h, false);
    }
  });
  resizeObserver.observe(container);
});

onUnmounted(() => {
  if (frameId !== null) window.cancelAnimationFrame(frameId);
  resizeObserver?.disconnect();
  if (renderer) {
    renderer.dispose();
    renderer.domElement.remove();
  }
  scene?.traverse((obj) => {
    if (obj instanceof THREE.LineSegments || obj instanceof THREE.Points) {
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
    class="relative h-60 w-full cursor-grab overflow-hidden active:cursor-grabbing"
    title="Drag or hover to rotate 3D mesh"
    @pointerdown="handlePointerDown"
    @pointermove="handlePointerMove"
    @pointerup="handlePointerUp"
    @pointerleave="handlePointerLeave"
  />
</template>
