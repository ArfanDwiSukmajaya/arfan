<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowLeft,
  ArrowUpRight,
  Command,
  ExternalLink,
  FolderGit2,
  Search,
  Terminal,
} from 'lucide-vue-next';
import { usePortfolioStore } from '@/application/stores/usePortfolioStore';
import type { Project } from '@/domain/entities/portfolio.entity';
import ThreeStageBackdrop from '@/presentation/components/molecules/ThreeStageBackdrop.vue';
import { Badge } from '@/presentation/components/ui/badge';

gsap.registerPlugin(ScrollTrigger);

const portfolioStore = usePortfolioStore();
const sectionRef = ref<HTMLElement | null>(null);
const rigRef = ref<HTMLElement | null>(null);
const windowRef = ref<HTMLElement | null>(null);
const detailScrollRef = ref<HTMLElement | null>(null);
const paletteRef = ref<HTMLElement | null>(null);
const searchInputRef = ref<HTMLInputElement | null>(null);

const activeIndex = ref(0);
const isDetailOpen = ref(false);
const isPaletteOpen = ref(false);
const searchQuery = ref('');
let isAnimatingWindow = false;
let ctx: gsap.Context | null = null;

// Interactive Trackpad & Backlit Keyboard State
const trackpadPos = ref({ x: 50, y: 50, active: false });
const isTrackpadControlling = ref(false);
const trackpadClicked = ref(false);
const litKeys = ref<Record<string, boolean>>({});
const keyTimers = new Map<string, number>();

interface KeyCap {
  id: string;
  label?: string;
  action?: 'esc' | 'p0' | 'p1' | 'p2' | 'p3' | 'cmd' | 'k' | 'left' | 'right' | 'detail';
}

const keyboardRows: KeyCap[][] = [
  [
    { id: 'esc', label: 'esc', action: 'esc' },
    { id: '1', label: '1', action: 'p0' },
    { id: '2', label: '2', action: 'p1' },
    { id: '3', label: '3', action: 'p2' },
    { id: '4', label: '4', action: 'p3' },
    { id: '5' },
    { id: '6' },
    { id: '7' },
    { id: '8' },
    { id: '9' },
    { id: '0' },
    { id: 'del' },
  ],
  [
    { id: 'tab' },
    { id: 'q' },
    { id: 'w' },
    { id: 'e' },
    { id: 'r' },
    { id: 't' },
    { id: 'y' },
    { id: 'u' },
    { id: 'i' },
    { id: 'o' },
    { id: 'p' },
    { id: 'bsl' },
  ],
  [
    { id: 'caps' },
    { id: 'a' },
    { id: 's' },
    { id: 'd' },
    { id: 'f' },
    { id: 'g' },
    { id: 'h' },
    { id: 'j' },
    { id: 'k', label: 'K', action: 'k' },
    { id: 'l' },
    { id: 'semi' },
    { id: 'ret', label: '↵', action: 'detail' },
  ],
  [
    { id: 'fn' },
    { id: 'ctrl' },
    { id: 'opt' },
    { id: 'cmd', label: '⌘', action: 'cmd' },
    { id: 'sp1', action: 'detail' },
    { id: 'sp2', action: 'detail' },
    { id: 'sp3', action: 'detail' },
    { id: 'sp4', action: 'detail' },
    { id: 'rcmd', label: '⌘', action: 'cmd' },
    { id: 'left', label: '←', action: 'left' },
    { id: 'down' },
    { id: 'right', label: '→', action: 'right' },
  ],
];

function flashKeys(ids: string[], durationMs = 480): void {
  const next = { ...litKeys.value };
  for (const id of ids) {
    next[id] = true;
    const prevTimer = keyTimers.get(id);
    if (prevTimer) window.clearTimeout(prevTimer);
    const timer = window.setTimeout(() => {
      const updated = { ...litKeys.value };
      delete updated[id];
      litKeys.value = updated;
      keyTimers.delete(id);
    }, durationMs);
    keyTimers.set(id, timer);
  }
  litKeys.value = next;
}

function updateTrackpadFromEvent(event: MouseEvent, fromTrackpad: boolean): void {
  const target = event.currentTarget as HTMLElement | null;
  if (!target) return;
  const rect = target.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;

  const x = Math.min(96, Math.max(4, ((event.clientX - rect.left) / rect.width) * 100));
  const y = Math.min(94, Math.max(6, ((event.clientY - rect.top) / rect.height) * 100));
  trackpadPos.value = { x, y, active: true };
  isTrackpadControlling.value = fromTrackpad;
}

function handleTrackpadLeave(): void {
  trackpadPos.value = { ...trackpadPos.value, active: false };
  isTrackpadControlling.value = false;
}

function handleTrackpadClick(): void {
  trackpadClicked.value = true;
  window.setTimeout(() => {
    trackpadClicked.value = false;
  }, 260);
  void toggleDetail();
}

function handleVirtualKeyClick(key: KeyCap): void {
  flashKeys([key.id]);
  if (key.action === 'cmd' || key.action === 'k') {
    flashKeys(['cmd', 'k']);
    if (isPaletteOpen.value) closePalette();
    else void openPalette();
  } else if (key.action === 'esc') {
    if (isPaletteOpen.value) closePalette();
    else if (isDetailOpen.value) void toggleDetail();
  } else if (key.action === 'p0') {
    void switchProject(0);
  } else if (key.action === 'p1') {
    void switchProject(1);
  } else if (key.action === 'p2') {
    void switchProject(2);
  } else if (key.action === 'p3') {
    void switchProject(3);
  } else if (key.action === 'left') {
    const total = portfolioStore.projects.length;
    if (total > 0) void switchProject((activeIndex.value - 1 + total) % total);
  } else if (key.action === 'right') {
    const total = portfolioStore.projects.length;
    if (total > 0) void switchProject((activeIndex.value + 1) % total);
  } else if (key.action === 'detail') {
    flashKeys(['ret']);
    void toggleDetail();
  }
}

const activeProject = computed<Project | null>(
  () => portfolioStore.projects[activeIndex.value] ?? null,
);

const filteredProjects = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return portfolioStore.projects;
  return portfolioStore.projects.filter(
    (p) =>
      p.title.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.summary.toLowerCase().includes(q) ||
      p.techStack.some((t) => t.toLowerCase().includes(q)),
  );
});

async function switchProject(index: number): Promise<void> {
  if (index === activeIndex.value || isAnimatingWindow) return;
  if (index < 0 || index >= portfolioStore.projects.length) return;

  flashKeys([String(index + 1)]);

  // In accordion overview mode, switch instantly so CSS flex expansion stays silky-smooth
  if (!isDetailOpen.value) {
    activeIndex.value = index;
    return;
  }

  isAnimatingWindow = true;
  const win = windowRef.value;

  if (win) {
    await gsap.to(win, {
      scale: 0.94,
      y: 20,
      opacity: 0,
      duration: 0.18,
      ease: 'power2.in',
    });
  }

  activeIndex.value = index;
  await nextTick();

  if (detailScrollRef.value) {
    detailScrollRef.value.scrollTop = 0;
  }

  if (win) {
    gsap.fromTo(
      win,
      { scale: 0.94, y: 20, opacity: 0 },
      {
        scale: 1,
        y: 0,
        opacity: 1,
        duration: 0.34,
        ease: 'power3.out',
        onComplete: () => {
          isAnimatingWindow = false;
        },
      },
    );
  } else {
    isAnimatingWindow = false;
  }
}

async function toggleDetail(): Promise<void> {
  const nextOpen = !isDetailOpen.value;
  isDetailOpen.value = nextOpen;

  const rig = rigRef.value;
  const isDesktop = window.innerWidth >= 768;

  if (rig && isDesktop) {
    if (nextOpen) {
      rig.scrollIntoView({ behavior: 'smooth', block: 'center' });
      gsap.to(rig, {
        transformOrigin: '50% 38%',
        scale: 1.14,
        y: 16,
        duration: 0.55,
        ease: 'power3.out',
        overwrite: 'auto',
      });
      gsap.to('.laptop-base', {
        opacity: 0.3,
        duration: 0.45,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    } else {
      gsap.to(rig, {
        scale: 1,
        y: 0,
        duration: 0.5,
        ease: 'expo.out',
        overwrite: 'auto',
      });
      gsap.to('.laptop-base', {
        opacity: 1,
        duration: 0.4,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
  }

  await nextTick();
  if (nextOpen && detailScrollRef.value) {
    detailScrollRef.value.scrollTop = 0;
    gsap.fromTo(
      detailScrollRef.value,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' },
    );
  }
}

async function openPalette(): Promise<void> {
  flashKeys(['cmd', 'k'], 550);
  isPaletteOpen.value = true;
  searchQuery.value = '';
  await nextTick();
  if (paletteRef.value) {
    gsap.fromTo(
      paletteRef.value,
      { opacity: 0, scale: 0.96, y: -8 },
      { opacity: 1, scale: 1, y: 0, duration: 0.22, ease: 'power2.out' },
    );
  }
  searchInputRef.value?.focus();
}

function closePalette(): void {
  isPaletteOpen.value = false;
  searchQuery.value = '';
}

function selectFromPalette(projectId: string): void {
  const idx = portfolioStore.projects.findIndex((p) => p.id === projectId);
  closePalette();
  if (idx >= 0) {
    void switchProject(idx);
  }
}

function handleKeydown(event: KeyboardEvent): void {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    flashKeys(['cmd', 'k'], 550);
    if (isPaletteOpen.value) {
      closePalette();
    } else {
      void openPalette();
    }
    return;
  }

  if (event.key === 'Escape') {
    flashKeys(['esc']);
    if (isPaletteOpen.value) {
      closePalette();
    } else if (isDetailOpen.value) {
      void toggleDetail();
    }
    return;
  }

  if (event.key === 'ArrowLeft' && !isPaletteOpen.value) {
    flashKeys(['left']);
    const total = portfolioStore.projects.length;
    if (total > 1) void switchProject((activeIndex.value - 1 + total) % total);
    return;
  }

  if (event.key === 'ArrowRight' && !isPaletteOpen.value) {
    flashKeys(['right']);
    const total = portfolioStore.projects.length;
    if (total > 1) void switchProject((activeIndex.value + 1) % total);
    return;
  }

  const normalized = event.key.toLowerCase();
  if (normalized.length === 1) {
    flashKeys([normalized], 280);
  }
}

function initLaptopEntrance(): void {
  ctx?.revert();
  if (!sectionRef.value) return;

  ScrollTrigger.refresh();
  ctx = gsap.context(() => {
    const mm = gsap.matchMedia();

    mm.add('(min-width: 768px)', () => {
      // Clean scale & subtle tilt entrance settling at exact 1:1 native pixel resolution
      gsap.fromTo(
        '.laptop-3d-rig',
        {
          transformPerspective: 1800,
          scale: 0.88,
          rotateX: 8,
          y: 20,
        },
        {
          scale: 1,
          rotateX: 0,
          y: 0,
          ease: 'power1.out',
          scrollTrigger: {
            trigger: '.laptop-stage',
            start: 'top 90%',
            end: 'top 38%',
            scrub: 0.7,
          },
        },
      );

      // Fade out surrounding section heading when laptop comes into focus
      gsap.fromTo(
        '.projects-heading',
        { opacity: 1, y: 0 },
        {
          opacity: 0,
          y: -16,
          ease: 'power1.out',
          scrollTrigger: {
            trigger: '.laptop-stage',
            start: 'top 72%',
            end: 'top 38%',
            scrub: 0.6,
          },
        },
      );
    });

    mm.add('(max-width: 767px)', () => {
      gsap.from('.laptop-screen-card', {
        y: 28,
        opacity: 0,
        duration: 0.65,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.value,
          start: 'top 85%',
          once: true,
        },
      });
    });
  }, sectionRef.value);
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
  if (portfolioStore.projects.length > 0) {
    void nextTick(() => {
      initLaptopEntrance();
    });
  }
});

watch(
  () => [portfolioStore.projects.length, portfolioStore.experiences.length],
  ([projLen]) => {
    activeIndex.value = 0;
    if (projLen > 0) {
      void nextTick(() => {
        initLaptopEntrance();
        ScrollTrigger.refresh();
      });
    }
  },
);

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
  keyTimers.forEach((timer) => window.clearTimeout(timer));
  keyTimers.clear();
  ctx?.revert();
});
</script>

<template>
  <section
    id="projects"
    ref="sectionRef"
    class="relative isolate scroll-mt-20 space-y-10 pt-24 pb-24 sm:pt-32 sm:pb-36"
  >
    <!-- Three.js 3D Depth Stage Backdrop (Grid + Orbiting Rings + Particles) -->
    <div class="pointer-events-none absolute inset-y-0 left-1/2 z-0 w-screen -translate-x-1/2 overflow-hidden">
      <ThreeStageBackdrop />
    </div>

    <!-- Section Title (Fades out when laptop is in focus) -->
    <div class="projects-heading relative z-10 space-y-1">
      <span class="block text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
        SELECTED WORK
      </span>
      <h2 class="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        Projects
      </h2>
    </div>

    <div
      v-if="portfolioStore.isLoadingProjects"
      class="mx-auto h-[520px] w-full animate-pulse rounded-2xl border border-border bg-card/50"
    />

    <div
      v-else-if="portfolioStore.projects.length === 0"
      class="rounded-2xl border border-border bg-card/40 p-10 text-center text-sm text-muted-foreground"
    >
      No projects available yet.
    </div>

    <!-- Single Consistent 3D MacBook Pro (Unfolds & Zooms Smoothly on Scroll) -->
    <div v-else class="laptop-stage relative z-10 mx-auto w-full max-w-[1200px] [perspective:1800px]">
      <div
        ref="rigRef"
        class="laptop-3d-rig mx-auto w-full origin-center"
      >
        <!-- MacBook Screen Lid -->
        <div
          class="laptop-screen-card relative mx-auto w-full origin-bottom rounded-[24px] border border-zinc-700/80 bg-[#121215] p-2.5 shadow-[0_30px_90px_rgba(0,0,0,0.85)] sm:p-4"
        >
          <!-- Camera Notch -->
          <div
            class="mx-auto mb-1.5 hidden h-2.5 w-20 items-center justify-center rounded-b-md bg-[#09090b] md:flex"
            aria-hidden="true"
          >
            <span class="h-1 w-1 rounded-full bg-zinc-700" />
          </div>

          <!-- macOS Screen Viewport (Fixed Laptop Screen Height) -->
          <div
            class="macos-wallpaper relative flex h-[480px] flex-col overflow-hidden rounded-xl border border-zinc-800 bg-[#09090d] sm:h-[560px]"
            @mousemove="updateTrackpadFromEvent($event, false)"
            @mouseleave="handleTrackpadLeave"
          >
            <!-- Virtual macOS Cursor (Visible when moving via Trackpad) -->
            <div
              v-if="isTrackpadControlling && trackpadPos.active"
              class="pointer-events-none absolute z-40 -translate-x-1 -translate-y-1 transition-all duration-75"
              :style="{ left: `${trackpadPos.x}%`, top: `${trackpadPos.y}%` }"
              aria-hidden="true"
            >
              <svg class="h-5 w-5 drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]" viewBox="0 0 24 24" fill="white" stroke="#09090b" stroke-width="1.5">
                <path d="M5 3l14 9-6.5 1.5L9 20z" />
              </svg>
            </div>
            <!-- macOS Top Menu Bar -->
            <div class="flex h-7 shrink-0 items-center justify-between border-b border-white/10 bg-zinc-950/95 px-3.5 text-[11px] text-zinc-300">
              <div class="flex items-center gap-3">
                <svg class="h-3 w-3 text-white" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.33c.67-.81 1.12-1.94.99-3.07-.96.04-2.12.64-2.81 1.45-.61.71-1.15 1.86-1.01 2.97 1.07.08 2.16-.54 2.83-1.35z" />
                </svg>
                <span class="font-semibold text-white">ArfanOS</span>
                <span class="hidden text-zinc-400 sm:inline">Projects</span>
                <span class="hidden text-zinc-500 sm:inline">{{ isDetailOpen ? 'Detail Inspector' : 'Workspace' }}</span>
              </div>

              <div class="flex items-center gap-2.5">
                <button
                  type="button"
                  class="inline-flex items-center gap-1 rounded border border-zinc-700/80 bg-zinc-900/90 px-2 py-0.5 font-mono text-[10px] text-zinc-300 transition-colors hover:border-zinc-500 hover:text-white"
                  @click="openPalette"
                >
                  <Command class="h-2.5 w-2.5" />
                  <span>K</span>
                </button>
                <span class="hidden items-center gap-1.5 font-mono text-[10px] text-amber-300/90 sm:inline-flex">
                  <span class="h-1.5 w-1.5 rounded-full bg-amber-400" />
                  online
                </span>
              </div>
            </div>

            <!-- macOS Desktop Workspace Area -->
            <div
              class="relative flex min-h-0 flex-1 flex-col justify-between transition-all duration-300"
              :class="isDetailOpen ? 'p-0' : 'px-3 pt-3 pb-3 sm:px-5 sm:pt-4 sm:pb-4'"
            >
              <!-- Active macOS Application Window -->
              <div
                v-if="activeProject"
                ref="windowRef"
                class="relative mx-auto flex min-h-0 w-full flex-1 flex-col overflow-hidden border border-zinc-700/80 bg-[#0d0d12] shadow-[0_24px_65px_rgba(0,0,0,0.85)] transition-all duration-300"
                :class="isDetailOpen ? 'rounded-none border-0' : 'rounded-xl'"
              >
                <!-- Window Titlebar -->
                <div class="flex shrink-0 items-center justify-between border-b border-zinc-800/90 bg-[#14141a] px-3.5 py-2.5">
                  <!-- Traffic Lights -->
                  <div class="flex items-center gap-2">
                    <button
                      type="button"
                      class="h-2.5 w-2.5 rounded-full bg-[#ff5f57] transition-opacity hover:opacity-80"
                      aria-label="Close detail"
                      @click="isDetailOpen && toggleDetail()"
                    />
                    <span class="h-2.5 w-2.5 rounded-full bg-[#febc2e]" aria-hidden="true" />
                    <button
                      type="button"
                      class="h-2.5 w-2.5 rounded-full bg-[#28c840] transition-transform hover:scale-110"
                      :aria-label="isDetailOpen ? 'Restore overview' : 'Open scrollable detail'"
                      @click="toggleDetail"
                    />
                  </div>
                </div>

                <!-- MODE A: Expanding Project Showcase Cards (Hover to Preview, Click for Case Study) -->
                <div
                  v-if="!isDetailOpen"
                  class="flex min-h-0 flex-1 flex-col items-stretch gap-3 overflow-y-auto p-4 sm:p-5 md:flex-row"
                >
                  <article
                    v-for="(project, idx) in portfolioStore.projects"
                    :key="project.id"
                    class="group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-xl border transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    :class="[
                      idx === activeIndex
                        ? 'min-h-[280px] border-amber-400/35 bg-[#121218] p-4 shadow-[0_20px_50px_rgba(0,0,0,0.75)] sm:p-5 md:h-full md:flex-[2.6]'
                        : 'min-h-[100px] border-zinc-800/80 bg-[#0d0d12] p-3.5 hover:border-zinc-600/80 md:h-full md:flex-[0.75]',
                    ]"
                    @mouseenter="switchProject(idx)"
                    @click="idx === activeIndex ? toggleDetail() : switchProject(idx)"
                  >
                    <!-- Collapsed Card State: Crisp Vertical Image Slice + Bottom Title -->
                    <template v-if="idx !== activeIndex">
                      <img
                        v-if="project.imageUrl"
                        :src="project.imageUrl"
                        :alt="project.title"
                        class="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-50 transition-all duration-500 group-hover:scale-105 group-hover:opacity-75"
                      />
                      <div
                        class="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b0b10] via-[#0b0b10]/70 to-transparent"
                        aria-hidden="true"
                      />
                      <div class="relative z-10 mt-auto space-y-1">
                        <span class="block font-mono text-[10px] uppercase tracking-wider text-amber-300/80">
                          0{{ idx + 1 }} &middot; {{ project.imageTag || project.category }}
                        </span>
                        <h3 class="text-sm font-bold tracking-tight text-white sm:text-base">
                          {{ project.title }}
                        </h3>
                      </div>
                    </template>

                    <!-- Expanded Card State: Clear Project Screenshot + Info + View Details -->
                    <template v-else>
                      <div
                        class="pointer-events-none absolute inset-0"
                        style="background: radial-gradient(circle at 90% 10%, rgba(245, 158, 11, 0.16), transparent 55%)"
                        aria-hidden="true"
                      />

                      <!-- Crisp Full-Opacity App Screenshot -->
                      <div
                        v-if="project.imageUrl"
                        class="relative z-10 overflow-hidden rounded-lg border border-white/10 bg-zinc-950 shadow-xl"
                      >
                        <img
                          :src="project.imageUrl"
                          :alt="project.title"
                          class="h-36 w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.02] sm:h-44"
                        />
                      </div>

                      <!-- Project Info & CTA -->
                      <div class="relative z-10 mt-3.5 flex flex-1 flex-col justify-between space-y-3">
                        <div class="space-y-1.5">
                          <div class="flex items-center justify-between gap-2">
                            <span class="font-mono text-[10px] uppercase tracking-wider text-amber-300/90">
                              0{{ idx + 1 }} &middot; {{ project.imageTag || project.category }}
                            </span>
                            <span v-if="project.roleTitle" class="hidden font-mono text-[10px] text-zinc-500 sm:inline">
                              {{ project.roleTitle }}
                            </span>
                          </div>

                          <h3 class="text-lg font-bold tracking-tight text-white sm:text-xl">
                            {{ project.title }}
                          </h3>

                          <p class="line-clamp-2 text-xs leading-relaxed text-zinc-300">
                            {{ project.summary }}
                          </p>
                        </div>

                        <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
                          <div class="flex flex-wrap gap-1.5">
                            <span
                              v-for="tech in project.techStack.slice(0, 4)"
                              :key="tech"
                              class="rounded-md border border-zinc-700/80 bg-zinc-900/85 px-2 py-0.5 font-mono text-[10px] text-zinc-200"
                            >
                              {{ tech }}
                            </span>
                          </div>

                          <div class="flex items-center gap-2">
                            <a
                              v-if="project.repoUrl"
                              :href="project.repoUrl"
                              target="_blank"
                              rel="noopener noreferrer"
                              class="inline-flex items-center gap-1 rounded-full border border-zinc-700 bg-zinc-900/80 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-800"
                              @click.stop
                            >
                              <FolderGit2 class="h-3.5 w-3.5" />
                              <span>Repo</span>
                            </a>

                            <button
                              type="button"
                              class="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-zinc-950 transition-all hover:bg-amber-200"
                              @click.stop="toggleDetail"
                            >
                              <span>View Details</span>
                              <ArrowUpRight class="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </template>
                  </article>
                </div>

                <!-- MODE B: Scrollable Detail Page Inside the MacBook Screen -->
                <div
                  v-else
                  ref="detailScrollRef"
                  class="macos-scroll flex-1 overflow-y-auto overscroll-contain bg-[#0b0b10]"
                >
                  <!-- Sticky Inner Header -->
                  <div class="sticky top-0 z-10 flex items-center justify-between border-b border-zinc-800/80 bg-[#0b0b10]/90 px-5 py-3 backdrop-blur-md">
                    <button
                      type="button"
                      class="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-300 transition-colors hover:text-white"
                      @click="toggleDetail"
                    >
                      <ArrowLeft class="h-3.5 w-3.5" />
                      <span>Back to Overview</span>
                    </button>

                    <span class="font-mono text-[11px] text-zinc-500">
                      Scroll inside screen &darr;
                    </span>
                  </div>

                  <!-- Scrollable Detail Content -->
                  <div class="mx-auto max-w-4xl space-y-8 px-5 py-6 sm:px-8 sm:py-8">
                    <!-- Header & Project Overview -->
                    <div class="space-y-3">
                      <div class="flex flex-wrap items-center gap-2">
                        <Badge variant="secondary" class="font-mono text-[10px] uppercase tracking-wider">
                          {{ activeProject.imageTag || activeProject.category }}
                        </Badge>
                        <span v-if="activeProject.roleTitle" class="font-mono text-xs text-amber-300/90">
                          {{ activeProject.roleTitle }}
                        </span>
                      </div>

                      <h3 class="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                        {{ activeProject.title }}
                      </h3>

                      <div class="space-y-1.5 pt-1">
                        <h4 class="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
                          Project Overview
                        </h4>
                        <p class="text-sm leading-relaxed text-zinc-300">
                          {{ activeProject.description }}
                        </p>
                      </div>
                    </div>

                    <!-- Project Screenshot -->
                    <div
                      v-if="activeProject.imageUrl"
                      class="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 shadow-2xl"
                    >
                      <img
                        :src="activeProject.imageUrl"
                        :alt="activeProject.title"
                        class="max-h-[340px] w-full object-contain object-center"
                      />
                    </div>

                    <!-- Key Features -->
                    <div
                      v-if="activeProject.features && activeProject.features.length > 0"
                      class="space-y-3 border-t border-zinc-800/80 pt-6"
                    >
                      <h4 class="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
                        Key Features
                      </h4>
                      <ul class="grid gap-2 sm:grid-cols-2">
                        <li
                          v-for="feat in activeProject.features"
                          :key="feat"
                          class="flex items-start gap-2 rounded-lg border border-zinc-800/70 bg-zinc-900/40 px-3 py-2 text-xs leading-relaxed text-zinc-300"
                        >
                          <span class="mt-0.5 shrink-0 text-amber-400">&#10003;</span>
                          <span>{{ feat }}</span>
                        </li>
                      </ul>
                    </div>

                    <!-- The Core Story: Challenge & Solution -->
                    <div
                      v-if="activeProject.challenge || activeProject.solution"
                      class="space-y-3 border-t border-zinc-800/80 pt-6"
                    >
                      <h4 class="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
                        The Core Story
                      </h4>
                      <div class="grid gap-4 md:grid-cols-2">
                        <div
                          v-if="activeProject.challenge"
                          class="space-y-2 rounded-xl border border-zinc-800 bg-zinc-900/50 p-4"
                        >
                          <span class="inline-block font-mono text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                            Challenge
                          </span>
                          <p class="text-xs leading-relaxed text-zinc-300 sm:text-sm">
                            {{ activeProject.challenge }}
                          </p>
                        </div>

                        <div
                          v-if="activeProject.solution"
                          class="space-y-2 rounded-xl border border-zinc-800 bg-zinc-900/50 p-4"
                        >
                          <span class="inline-block font-mono text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                            Solution
                          </span>
                          <p class="text-xs leading-relaxed text-zinc-300 sm:text-sm">
                            {{ activeProject.solution }}
                          </p>
                        </div>
                      </div>
                    </div>

                    <!-- Tech Stack -->
                    <div class="space-y-2.5 border-t border-zinc-800/80 pt-6">
                      <h4 class="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
                        Tech Stack
                      </h4>
                      <div class="flex flex-wrap gap-1.5">
                        <span
                          v-for="tech in activeProject.techStack"
                          :key="tech"
                          class="rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 font-mono text-xs text-zinc-200"
                        >
                          {{ tech }}
                        </span>
                      </div>
                    </div>

                    <!-- My Role & Responsibilities -->
                    <div
                      v-if="activeProject.responsibilities && activeProject.responsibilities.length > 0"
                      class="space-y-3 border-t border-zinc-800/80 pt-6"
                    >
                      <div class="flex flex-wrap items-baseline justify-between gap-2">
                        <h4 class="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
                          My Role &amp; Responsibilities
                        </h4>
                        <span v-if="activeProject.roleTitle" class="text-xs font-semibold text-white">
                          {{ activeProject.roleTitle }}
                        </span>
                      </div>
                      <ul class="space-y-2">
                        <li
                          v-for="resp in activeProject.responsibilities"
                          :key="resp"
                          class="flex items-start gap-2.5 text-xs leading-relaxed text-zinc-300 sm:text-sm"
                        >
                          <span class="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400/80" />
                          <span>{{ resp }}</span>
                        </li>
                      </ul>
                    </div>

                    <!-- Optional External Links -->
                    <div
                      v-if="activeProject.repoUrl || activeProject.liveUrl"
                      class="flex flex-wrap gap-2.5 border-t border-zinc-800/80 pt-5"
                    >
                      <a
                        v-if="activeProject.repoUrl"
                        :href="activeProject.repoUrl"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-zinc-800"
                      >
                        <FolderGit2 class="h-3.5 w-3.5" />
                        <span>Source Repository</span>
                      </a>
                      <a
                        v-if="activeProject.liveUrl"
                        :href="activeProject.liveUrl"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
                      >
                        <ExternalLink class="h-3.5 w-3.5" />
                        <span>Open Live App</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Floating macOS Dock (Overview mode, compact) -->
              <div
                v-if="!isDetailOpen"
                class="mt-2 flex shrink-0 justify-center"
              >
                <div class="inline-flex items-end gap-1.5 rounded-xl border border-white/10 bg-zinc-900/80 px-2 py-1.5 shadow-[0_10px_28px_rgba(0,0,0,0.7)] backdrop-blur-xl">
                  <button
                    v-for="(proj, idx) in portfolioStore.projects"
                    :key="proj.id"
                    type="button"
                    class="group relative flex flex-col items-center"
                    @click="switchProject(idx)"
                  >
                    <span class="pointer-events-none absolute -top-7 whitespace-nowrap rounded-md border border-zinc-700 bg-zinc-950 px-2 py-0.5 text-[10px] font-medium text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
                      {{ proj.title }}
                    </span>

                    <div
                      class="flex h-7 w-7 items-center justify-center overflow-hidden rounded-lg border transition-all duration-200 group-hover:-translate-y-1 group-hover:scale-110"
                      :class="
                        idx === activeIndex
                          ? 'border-white/50 bg-zinc-800 shadow-[0_0_12px_rgba(255,255,255,0.16)]'
                          : 'border-zinc-700/80 bg-zinc-950/90 opacity-80 hover:opacity-100'
                      "
                    >
                      <img
                        v-if="proj.imageUrl"
                        :src="proj.imageUrl"
                        :alt="proj.title"
                        class="h-full w-full object-cover"
                      />
                      <Terminal v-else class="h-3.5 w-3.5 text-zinc-300" />
                    </div>

                    <span
                      class="mt-0.5 h-1 w-1 rounded-full transition-opacity"
                      :class="idx === activeIndex ? 'bg-white opacity-100' : 'opacity-0'"
                    />
                  </button>

                  <div class="mx-0.5 h-5 w-px self-center bg-zinc-700/70" aria-hidden="true" />

                  <button
                    type="button"
                    class="group relative flex flex-col items-center"
                    aria-label="Open Spotlight Command Switcher"
                    @click="openPalette"
                  >
                    <span class="pointer-events-none absolute -top-7 whitespace-nowrap rounded-md border border-zinc-700 bg-zinc-950 px-2 py-0.5 text-[10px] font-medium text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
                      Spotlight (&#8984;K)
                    </span>
                    <div class="flex h-7 w-7 items-center justify-center rounded-lg border border-zinc-700/80 bg-zinc-950/90 text-zinc-300 transition-all duration-200 group-hover:-translate-y-1 group-hover:scale-110 group-hover:border-zinc-500 group-hover:text-white">
                      <Search class="h-3.5 w-3.5" />
                    </div>
                    <span class="mt-0.5 h-1 w-1 rounded-full opacity-0" />
                  </button>
                </div>
              </div>

              <!-- In-Screen Spotlight Command Palette (⌘K) -->
              <div
                v-if="isPaletteOpen"
                class="absolute inset-0 z-30 flex items-start justify-center bg-black/55 p-4 pt-12 backdrop-blur-sm"
                @click.self="closePalette"
              >
                <div
                  ref="paletteRef"
                  class="w-full max-w-md overflow-hidden rounded-xl border border-zinc-700 bg-[#121217]/95 shadow-2xl backdrop-blur-xl"
                >
                  <div class="flex items-center gap-2.5 border-b border-zinc-800 px-3.5 py-2.5">
                    <Search class="h-4 w-4 text-zinc-400" />
                    <input
                      ref="searchInputRef"
                      v-model="searchQuery"
                      type="text"
                      placeholder="Search projects or tech stack (e.g. Next.js, Docker)..."
                      class="w-full bg-transparent text-xs text-white placeholder-zinc-500 focus:outline-none"
                    />
                    <kbd class="rounded border border-zinc-700 bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                      ESC
                    </kbd>
                  </div>

                  <div class="max-h-56 divide-y divide-zinc-800/70 overflow-y-auto">
                    <button
                      v-for="proj in filteredProjects"
                      :key="proj.id"
                      type="button"
                      class="flex w-full items-center justify-between px-3.5 py-2.5 text-left transition-colors hover:bg-zinc-800/70"
                      @click="selectFromPalette(proj.id)"
                    >
                      <div>
                        <p class="text-xs font-semibold text-white">{{ proj.title }}</p>
                        <p class="text-[11px] text-zinc-400">
                          {{ proj.imageTag || proj.category }} &middot; {{ proj.techStack.slice(0, 3).join(', ') }}
                        </p>
                      </div>
                      <span class="font-mono text-[10px] text-zinc-500">Open &crarr;</span>
                    </button>

                    <div
                      v-if="filteredProjects.length === 0"
                      class="px-4 py-6 text-center text-xs text-zinc-500"
                    >
                      No matching projects found.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- MacBook Bottom Chin Apple Logo -->
          <div class="mt-2.5 hidden justify-center text-zinc-500 md:flex" aria-hidden="true">
            <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.33c.67-.81 1.12-1.94.99-3.07-.96.04-2.12.64-2.81 1.45-.61.71-1.15 1.86-1.01 2.97 1.07.08 2.16-.54 2.83-1.35z" />
            </svg>
          </div>
        </div>

        <!-- Balanced 3D Aluminum Base (Compact yet clearly proportioned) -->
        <div
          class="laptop-base relative mx-auto hidden w-[98%] origin-top rounded-b-[24px] border-x border-b border-zinc-600/70 bg-gradient-to-b from-zinc-700 via-zinc-800 to-zinc-900 px-12 pb-4 pt-2.5 shadow-[0_24px_55px_rgba(0,0,0,0.85)] md:block"
          style="transform: perspective(1000px) rotateX(62deg)"
        >
          <!-- Hinge Groove -->
          <div class="mx-auto mb-2.5 h-1.5 w-4/5 rounded-full bg-zinc-950/90 shadow-inner" aria-hidden="true" />

          <!-- Compact 2-Row Backlit Shortcut Deck -->
          <div class="mx-auto max-w-3xl space-y-1.5 rounded-lg border border-zinc-800/80 bg-zinc-950/95 px-3 py-2 shadow-inner">
            <div
              v-for="(row, rIdx) in [keyboardRows[0], keyboardRows[3]]"
              :key="rIdx"
              class="grid grid-cols-12 gap-1.5"
            >
              <button
                v-for="key in row"
                :key="key.id"
                type="button"
                class="flex h-3 items-center justify-center rounded-[3px] font-mono text-[8px] transition-all duration-150 select-none"
                :class="[
                  litKeys[key.id]
                    ? 'translate-y-[1px] bg-amber-400/90 font-bold text-zinc-950 shadow-[0_0_10px_rgba(251,191,36,0.85)]'
                    : key.action
                      ? 'cursor-pointer bg-zinc-800/95 text-zinc-400 hover:bg-amber-500/25 hover:text-amber-200'
                      : 'bg-zinc-800/85 text-transparent hover:bg-zinc-700/80',
                ]"
                :aria-label="key.label ? `Key ${key.label}` : 'Keyboard key'"
                @click="handleVirtualKeyClick(key)"
              >
                {{ key.label ?? '' }}
              </button>
            </div>
          </div>

          <!-- Force Touch Trackpad + Thumb Notch -->
          <div
            class="macbook-trackpad relative mx-auto mt-3 h-10 w-52 cursor-pointer overflow-hidden rounded-xl border transition-all duration-200"
            :class="[
              trackpadClicked
                ? 'scale-[0.985] border-amber-400/70 bg-zinc-800/80 shadow-[0_0_14px_rgba(251,191,36,0.28)]'
                : trackpadPos.active
                  ? 'border-zinc-500/80 bg-zinc-800/65 shadow-inner'
                  : 'border-zinc-700/70 bg-zinc-800/55 shadow-inner',
            ]"
            title="Move cursor on trackpad or click to toggle Detail"
            @mousemove="updateTrackpadFromEvent($event, true)"
            @mouseleave="handleTrackpadLeave"
            @click="handleTrackpadClick"
          >
            <div
              class="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-150"
              :class="trackpadPos.active ? 'opacity-100' : 'opacity-25'"
              :style="{
                left: `${trackpadPos.x}%`,
                top: `${trackpadPos.y}%`,
                width: trackpadClicked ? '26px' : '18px',
                height: trackpadClicked ? '26px' : '18px',
                background: 'radial-gradient(circle, rgba(251,191,36,0.75) 0%, rgba(245,158,11,0.18) 55%, transparent 75%)',
              }"
            />
          </div>
          <div class="mx-auto mt-2 h-1 w-24 rounded-full bg-zinc-950/70" aria-hidden="true" />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.macos-wallpaper {
  background-image:
    radial-gradient(circle at 20% 20%, rgba(255, 255, 255, 0.06), transparent 45%),
    radial-gradient(circle at 80% 75%, rgba(113, 113, 122, 0.09), transparent 50%);
}

.macos-scroll::-webkit-scrollbar {
  width: 6px;
}

.macos-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.macos-scroll::-webkit-scrollbar-thumb {
  background: rgba(161, 161, 170, 0.3);
  border-radius: 9999px;
}

.macos-scroll::-webkit-scrollbar-thumb:hover {
  background: rgba(161, 161, 170, 0.5);
}
</style>
