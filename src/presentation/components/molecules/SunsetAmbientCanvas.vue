<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';

const canvasRef = ref<HTMLCanvasElement | null>(null);

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
}

const SUNSET_COLORS = ['#fcd34d', '#e4e4e7', '#fdba74', '#a1a1aa'];

let animId = 0;
let resizeObserver: ResizeObserver | null = null;
let pointerX = -9999;
let pointerY = -9999;

function handlePointerMove(event: PointerEvent): void {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  pointerX = event.clientX - rect.left;
  pointerY = event.clientY - rect.top;
}

function handlePointerLeave(): void {
  pointerX = -9999;
  pointerY = -9999;
}

onMounted(() => {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let particles: Particle[] = [];

  const initParticles = () => {
    const count = Math.min(48, Math.max(22, Math.floor((width * height) / 22000)));
    particles = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      radius: 1.2 + Math.random() * 1.8,
      color: SUNSET_COLORS[i % SUNSET_COLORS.length] ?? '#fcd34d',
      alpha: 0.16 + Math.random() * 0.28,
    }));
  };

  const resize = () => {
    const parent = canvas.parentElement;
    if (!parent) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = parent.clientWidth;
    height = parent.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initParticles();
  };

  resize();
  resizeObserver = new ResizeObserver(resize);
  if (canvas.parentElement) {
    resizeObserver.observe(canvas.parentElement);
  }

  let tick = 0;
  const render = () => {
    animId = window.requestAnimationFrame(render);
    if (width === 0 || height === 0) return;

    tick += 0.008;
    ctx.clearRect(0, 0, width, height);

    // 1. Subtle, refined golden-hour & dusk radial orbs (restrained, not overly orange)
    const orbs = [
      {
        x: width * (0.22 + Math.sin(tick * 0.7) * 0.05),
        y: height * (0.45 + Math.cos(tick * 0.5) * 0.06),
        r: Math.max(width, height) * 0.36,
        c0: 'rgba(217, 179, 130, 0.09)',
        c1: 'rgba(217, 179, 130, 0)',
      },
      {
        x: width * (0.76 + Math.cos(tick * 0.6) * 0.05),
        y: height * (0.55 + Math.sin(tick * 0.8) * 0.06),
        r: Math.max(width, height) * 0.38,
        c0: 'rgba(245, 158, 11, 0.07)',
        c1: 'rgba(245, 158, 11, 0)',
      },
      {
        x: width * (0.5 + Math.sin(tick * 0.4) * 0.04),
        y: height * 0.3,
        r: Math.max(width, height) * 0.3,
        c0: 'rgba(148, 163, 184, 0.07)',
        c1: 'rgba(148, 163, 184, 0)',
      },
    ];

    for (const orb of orbs) {
      const grad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.r);
      grad.addColorStop(0, orb.c0);
      grad.addColorStop(1, orb.c1);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    }

    // 2. Warm floating particles & subtle constellation links
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (!p) continue;

      // Gentle cursor repulsion/interaction
      const dx = p.x - pointerX;
      const dy = p.y - pointerY;
      const dist = Math.hypot(dx, dy);
      if (dist > 0 && dist < 130) {
        const force = (130 - dist) / 130;
        p.x += (dx / dist) * force * 0.9;
        p.y += (dy / dist) * force * 0.9;
      }

      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0) p.x = width;
      if (p.x > width) p.x = 0;
      if (p.y < 0) p.y = height;
      if (p.y > height) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        if (!q) continue;
        const linkDist = Math.hypot(p.x - q.x, p.y - q.y);
        if (linkDist < 125) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = '#e5c07b';
          ctx.globalAlpha = (1 - linkDist / 125) * 0.15;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }

    ctx.globalAlpha = 1;
  };

  render();
  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  window.addEventListener('pointerleave', handlePointerLeave);
});

onUnmounted(() => {
  window.cancelAnimationFrame(animId);
  resizeObserver?.disconnect();
  window.removeEventListener('pointermove', handlePointerMove);
  window.removeEventListener('pointerleave', handlePointerLeave);
});
</script>

<template>
  <canvas
    ref="canvasRef"
    class="pointer-events-none h-full w-full"
    style="mask-image: linear-gradient(to bottom, transparent, black 16%, black 84%, transparent)"
    aria-hidden="true"
  />
</template>
