<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref } from 'vue';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useThemeStore } from '@/application/stores/useThemeStore';

gsap.registerPlugin(ScrollTrigger);

const themeStore = useThemeStore();

const sectionRef = ref<HTMLElement | null>(null);
const heroTitleRef = ref<HTMLElement | null>(null);
const mobileTitleRef = ref<HTMLElement | null>(null);
const morphLineRef = ref<HTMLElement | null>(null);
const morphPathRef = ref<SVGPathElement | null>(null);
let ctx: gsap.Context | null = null;
let morphTrigger: ScrollTrigger | null = null;

interface MorphMetrics {
  startLeft: number;
  startTop: number;
  startWidth: number;
  startHeight: number;
  startFontSize: number;
  endLeft: number;
  endTop: number;
  endWidth: number;
  endHeight: number;
  activeHeroEl: HTMLElement;
}

let cachedMetrics: MorphMetrics | null = null;

function measureMorphMetrics(): MorphMetrics | null {
  const headerEl = document.getElementById('header-brand-target');
  const isDesktop = window.innerWidth >= 768;
  const heroEl = isDesktop ? heroTitleRef.value : mobileTitleRef.value;
  if (!headerEl || !heroEl) return null;

  const heroRect = heroEl.getBoundingClientRect();
  const headerRect = headerEl.getBoundingClientRect();
  const startFontSize = parseFloat(window.getComputedStyle(heroEl).fontSize) || 36;

  return {
    startLeft: heroRect.left,
    startTop: heroRect.top,
    startWidth: heroRect.width,
    startHeight: heroRect.height,
    startFontSize,
    endLeft: headerRect.left,
    endTop: headerRect.top,
    endWidth: headerRect.width,
    endHeight: headerRect.height,
    activeHeroEl: heroEl,
  };
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function updateNameMorph(progress: number): void {
  const headerEl = document.getElementById('header-brand-target');
  const lineEl = morphLineRef.value;
  const pathEl = morphPathRef.value;
  if (!headerEl || !lineEl || !pathEl) return;

  const p = Math.min(1, Math.max(0, progress));

  if (p <= 0.01) {
    cachedMetrics = measureMorphMetrics() ?? cachedMetrics;
    const m = cachedMetrics;
    if (m) {
      m.activeHeroEl.style.opacity = '';
      m.activeHeroEl.style.transform = '';
    }
    headerEl.style.opacity = '0';
    headerEl.style.transform = '';
    lineEl.style.opacity = '0';
    pathEl.style.opacity = '0';
    return;
  }

  const m = cachedMetrics;
  if (!m) return;

  if (p >= 0.99) {
    m.activeHeroEl.style.opacity = '0';
    m.activeHeroEl.style.transform = '';
    headerEl.style.opacity = '1';
    headerEl.style.transform = '';
    lineEl.style.opacity = '0';
    pathEl.style.opacity = '0';
    return;
  }

  const startCenterY = m.startTop + m.startHeight * 0.5;
  const endCenterY = m.endTop + m.endHeight * 0.5;

  // Phase 1 (0 -> 0.28): Hero title pulls directly into a single glowing point at letter 'A'
  if (p < 0.28) {
    const t1 = smoothstep(0.01, 0.28, p);
    headerEl.style.opacity = '0';
    pathEl.style.opacity = '0';

    const textScaleX = gsap.utils.interpolate(1, 0.04, t1);
    const textScaleY = gsap.utils.interpolate(1, 0.14, t1);
    m.activeHeroEl.style.transformOrigin = 'left center';
    m.activeHeroEl.style.transform = `scale(${textScaleX}, ${textScaleY})`;
    m.activeHeroEl.style.opacity = String(1 - smoothstep(0.14, 0.27, p));

    // Compact glowing point / short dash anchored right at letter 'A'
    const lineWidth = gsap.utils.interpolate(6, 34, Math.sin(t1 * Math.PI * 0.7));
    lineEl.style.width = `${lineWidth}px`;
    lineEl.style.transform = `translate3d(${m.startLeft}px, ${startCenterY - 1}px, 0)`;
    lineEl.style.opacity = String(smoothstep(0.08, 0.22, p));
    return;
  }

  // Phase 2 (0.28 -> 0.78): Short sleek liquid stream flows from letter 'A' along a smooth curve to the header
  if (p < 0.78) {
    const t2 = smoothstep(0.28, 0.78, p);
    m.activeHeroEl.style.opacity = '0';
    headerEl.style.opacity = '0';

    const straightOut = 1 - smoothstep(0.28, 0.34, p);
    lineEl.style.width = '28px';
    lineEl.style.transform = `translate3d(${m.startLeft}px, ${startCenterY - 1}px, 0)`;
    lineEl.style.opacity = String(straightOut);

    const sx = m.startLeft + 4;
    const sy = startCenterY;
    const ex = m.endLeft + 6;
    const ey = endCenterY;
    const wave = Math.sin(t2 * Math.PI * 2) * 20 * Math.sin(t2 * Math.PI);
    const cx1 = gsap.utils.interpolate(sx, ex, 0.32) - 36 + wave;
    const cy1 = gsap.utils.interpolate(sy, ey, 0.14) + wave * 0.35;
    const cx2 = gsap.utils.interpolate(sx, ex, 0.68) + 36 - wave;
    const cy2 = gsap.utils.interpolate(sy, ey, 0.86) - wave * 0.35;

    const d = `M ${sx} ${sy} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${ex} ${ey}`;
    pathEl.setAttribute('d', d);

    const totalLen = pathEl.getTotalLength() || 320;
    const streamLen = 42;
    const offset = gsap.utils.interpolate(streamLen * 0.2, -totalLen + streamLen * 0.8, t2);

    pathEl.style.strokeDasharray = `${streamLen} ${totalLen * 2}`;
    pathEl.style.strokeDashoffset = `${offset}`;
    pathEl.style.opacity = String(smoothstep(0.28, 0.33, p) * (1 - smoothstep(0.73, 0.78, p)));
    return;
  }

  // Phase 3 (0.78 -> 1.0): Droplet lands at Header 'A' and expands horizontally into the brand name
  const t3 = smoothstep(0.78, 1.0, p);
  m.activeHeroEl.style.opacity = '0';
  pathEl.style.opacity = '0';

  const headerLineW = gsap.utils.interpolate(10, 48, Math.sin(t3 * Math.PI * 0.6));
  lineEl.style.width = `${headerLineW}px`;
  lineEl.style.transform = `translate3d(${m.endLeft}px, ${endCenterY - 1}px, 0)`;
  lineEl.style.opacity = String(1 - smoothstep(0.84, 0.96, p));

  const headerScaleX = gsap.utils.interpolate(0.12, 1, t3);
  headerEl.style.transformOrigin = 'left center';
  headerEl.style.transform = `scaleX(${headerScaleX})`;
  headerEl.style.opacity = String(smoothstep(0.8, 0.98, p));
}

let lastIsDesktop = typeof window !== 'undefined' ? window.innerWidth >= 768 : true;

function setupNameMorph(): void {
  morphTrigger?.kill();
  cachedMetrics = measureMorphMetrics();

  if (!sectionRef.value) return;

  const isDesktop = window.innerWidth >= 768;
  lastIsDesktop = isDesktop;

  morphTrigger = ScrollTrigger.create({
    trigger: sectionRef.value,
    start: isDesktop ? 'top 56px' : 0,
    end: isDesktop ? '+=360' : 180,
    pin: isDesktop,
    pinSpacing: isDesktop,
    scrub: 0.2,
    onUpdate: (self) => {
      updateNameMorph(self.progress);
    },
  });

  ScrollTrigger.refresh();
  updateNameMorph(morphTrigger.progress);
}

function handleMorphResize(): void {
  const isDesktop = window.innerWidth >= 768;
  if (isDesktop !== lastIsDesktop) {
    setupNameMorph();
    return;
  }
  if (window.scrollY < 4) {
    cachedMetrics = measureMorphMetrics();
  }
  if (morphTrigger) {
    updateNameMorph(morphTrigger.progress);
  }
}

function scrollToExperience(): void {
  document.getElementById('experience')?.scrollIntoView({ behavior: 'smooth' });
}

onMounted(() => {
  ctx = gsap.context(() => {
    // 1. Entrance timeline for hero frame & typography
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    tl.from('.hero-frame', {
      opacity: 0,
      scale: 0.985,
      duration: 0.75,
    }).from(
      '.hero-reveal',
      {
        y: 18,
        opacity: 0,
        duration: 0.6,
        stagger: 0.09,
      },
      '-=0.45',
    );

    // 2. Subtle continuous rotation for the 4-point star emblem
    gsap.to('.hero-emblem-star', {
      rotation: 360,
      duration: 24,
      repeat: -1,
      ease: 'none',
    });

    // 3. Smooth GSAP ScrollTrigger scrub parallax + 3D perspective exit (Desktop only)
    const mm = gsap.matchMedia();
    mm.add('(min-width: 768px)', () => {
      gsap.fromTo(
        '.hero-parallax-img',
        { y: 20, scale: 1.07 },
        {
          y: -24,
          scale: 1.07,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.value,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.6,
          },
        },
      );

      gsap.fromTo(
        '.hero-3d-rig',
        {
          transformPerspective: 1600,
          rotateX: 0,
          rotateY: 0,
          rotateZ: 0,
          scale: 1,
          opacity: 1,
        },
        {
          rotateX: -14,
          rotateY: 8,
          rotateZ: -1.5,
          scale: 0.86,
          opacity: 0.35,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.value,
            start: 'top+=360 56px',
            end: 'bottom 15%',
            scrub: 0.7,
          },
        },
      );
    });
  }, sectionRef.value ?? undefined);

  void nextTick(() => {
    setupNameMorph();
  });
  window.addEventListener('resize', handleMorphResize);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleMorphResize);
  morphTrigger?.kill();
  ctx?.revert();
});
</script>

<template>
  <section
    id="top"
    ref="sectionRef"
    class="flex flex-col justify-start pt-5 pb-10 md:min-h-[min(calc(100vh-3.5rem),960px)] md:justify-center md:pt-8 md:pb-16"
  >
    <!-- Desktop Bento-Cutout Parallax Hero -->
    <div class="hero-frame hero-3d-rig relative hidden will-change-transform md:block [perspective:1600px]">
      <!-- Hidden SVG clipPath defining the organic rounded cutout -->
      <svg class="pointer-events-none absolute h-0 w-0" aria-hidden="true">
        <defs>
          <clipPath id="arfan-hero-cutout" clipPathUnits="objectBoundingBox">
            <path
              d="
                M 0.022 0
                L 0.135 0
                Q 0.157 0 0.157 0.038
                L 0.157 0.180
                Q 0.157 0.215 0.182 0.215
                L 0.978 0.215
                Q 1 0.215 1 0.255
                L 1 0.725
                Q 1 0.765 0.978 0.765
                L 0.805 0.765
                Q 0.780 0.765 0.780 0.805
                L 0.780 0.960
                Q 0.780 1 0.758 1
                L 0.162 1
                Q 0.140 1 0.140 0.960
                L 0.140 0.805
                Q 0.140 0.765 0.115 0.765
                L 0.022 0.765
                Q 0 0.765 0 0.725
                L 0 0.038
                Q 0 0 0.022 0
                Z
              "
            />
          </clipPath>
        </defs>
      </svg>

      <div class="relative h-[540px] w-full lg:h-[600px]">
        <!-- Masked Parallax Photo -->
        <div
          class="hero-photo-wrap absolute inset-0 overflow-hidden bg-muted"
          style="clip-path: url(#arfan-hero-cutout)"
        >
          <img
            src="/img/arfan-dark.jpg"
            alt="Arfan Dwi Sukmajaya"
            class="hero-parallax-img h-full w-full scale-[1.07] object-cover object-center transition-opacity duration-500 will-change-transform"
            :class="themeStore.isDark ? 'opacity-100' : 'opacity-0'"
          />
          <img
            src="/img/arfan-light.jpg"
            alt="Arfan Dwi Sukmajaya (Light Mode)"
            class="hero-parallax-img absolute inset-0 h-full w-full scale-[1.07] object-cover object-center transition-opacity duration-500 will-change-transform"
            :class="themeStore.isDark ? 'opacity-0' : 'opacity-100'"
          />
          <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/15" />
        </div>

        <!-- Top-Right Profile Cutout Content -->
        <div
          class="hero-text-wrap absolute right-0 top-0 flex h-[21.5%] w-[82%] flex-col justify-start pl-6 pr-0 pt-0.5"
        >
          <span class="hero-reveal text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            PROFILE
          </span>
          <h1
            ref="heroTitleRef"
            class="hero-reveal mt-1 w-fit text-3xl font-bold uppercase tracking-tight text-foreground lg:text-4xl"
          >
            ARFAN DWI SUKMAJAYA
          </h1>
          <p class="hero-reveal mt-1.5 w-full text-xs leading-relaxed text-muted-foreground lg:text-[13px]">
            I'm a Fullstack &amp; DevOps Engineer who loves turning ideas into high-quality,
            scalable web applications. With hands-on experience across frontend, backend, and
            containerized infrastructure, I build solutions that are fast, reliable, and user-friendly.
          </p>
        </div>

        <!-- Bottom-Left Emblem Portal Cutout -->
        <div class="hero-reveal absolute bottom-0 left-0 z-30 flex h-[22%] w-[13%] items-center justify-center">
          <div
            class="hero-emblem-portal flex h-16 w-16 items-center justify-center rounded-full border border-border text-muted-foreground will-change-transform"
            aria-hidden="true"
          >
            <svg class="hero-emblem-star h-7 w-7" viewBox="0 0 32 32" fill="currentColor">
              <path d="M16 2 L18.8 13.2 L30 16 L18.8 18.8 L16 30 L13.2 18.8 L2 16 L13.2 13.2 Z" />
            </svg>
          </div>
        </div>

        <!-- Bottom-Right Scroll Prompt Cutout -->
        <button
          type="button"
          class="hero-reveal hero-scroll-btn group absolute bottom-0 right-0 flex h-[22%] w-[21%] items-center justify-center pl-4 text-left transition-colors"
          @click="scrollToExperience"
        >
          <span class="whitespace-nowrap text-[11px] font-medium uppercase leading-relaxed tracking-[0.14em] text-muted-foreground transition-colors group-hover:text-foreground">
            SCROLL DOWN TO SEE<br />THE DETAIL
          </span>
        </button>
      </div>
    </div>

    <!-- Mobile Responsive Fallback -->
    <div class="space-y-4 md:hidden">
      <div class="space-y-2">
        <span class="hero-reveal block text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          PROFILE
        </span>
        <h1
          ref="mobileTitleRef"
          class="hero-reveal w-fit text-2xl font-bold uppercase tracking-tight text-foreground"
        >
          ARFAN DWI SUKMAJAYA
        </h1>
        <p class="hero-reveal text-sm leading-relaxed text-muted-foreground">
          I'm a Fullstack &amp; DevOps Engineer who loves turning ideas into high-quality,
          scalable web applications. With hands-on experience across frontend, backend, and
          containerized infrastructure, I build solutions that are fast, reliable, and user-friendly.
        </p>
      </div>

      <div class="hero-frame relative h-[360px] w-full overflow-hidden rounded-2xl border border-border bg-muted sm:h-[420px]">
        <img
          src="/img/arfan-dark.jpg"
          alt="Arfan Dwi Sukmajaya"
          class="h-full w-full object-cover object-[center_42%] transition-opacity duration-500"
          :class="themeStore.isDark ? 'opacity-100' : 'opacity-0'"
        />
        <img
          src="/img/arfan-light.jpg"
          alt="Arfan Dwi Sukmajaya (Light Mode)"
          class="absolute inset-0 h-full w-full object-cover object-[center_42%] transition-opacity duration-500"
          :class="themeStore.isDark ? 'opacity-0' : 'opacity-100'"
        />
      </div>

      <button
        type="button"
        class="hero-reveal text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground"
        @click="scrollToExperience"
      >
        SCROLL DOWN TO SEE THE DETAIL &darr;
      </button>
    </div>

    <!-- Scroll-Linked Morphing Name Portal (Straight Line -> Liquid Stream -> Header) -->
    <Teleport to="body">
      <div
        ref="morphLineRef"
        class="pointer-events-none fixed left-0 top-0 z-50 h-[2px] origin-left rounded-full bg-gradient-to-r from-amber-500 via-amber-300 to-amber-600 opacity-0 shadow-[0_0_12px_rgba(245,158,11,0.6)] will-change-transform"
        aria-hidden="true"
      />

      <svg
        class="pointer-events-none fixed inset-0 z-50 h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="hero-water-stream-grad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#d97706" stop-opacity="0.85" />
            <stop offset="50%" stop-color="#fbbf24" stop-opacity="1" />
            <stop offset="100%" stop-color="#f59e0b" stop-opacity="0.9" />
          </linearGradient>
          <filter id="hero-water-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path
          ref="morphPathRef"
          fill="none"
          stroke="url(#hero-water-stream-grad)"
          stroke-width="2.5"
          stroke-linecap="round"
          filter="url(#hero-water-glow)"
          class="opacity-0"
        />
      </svg>
    </Teleport>
  </section>
</template>
