<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { Briefcase, FolderKanban, Mail, Moon, Sun } from 'lucide-vue-next';
import { useThemeStore } from '@/application/stores/useThemeStore';
import HealthStatusBar from '@/presentation/components/molecules/HealthStatusBar.vue';

const themeStore = useThemeStore();

const navLinks = [
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'contact', label: 'Contact', icon: Mail },
];

const scrollProgress = ref(0);
const activeSection = ref<string>('');
let rafId = 0;

function updateScrollState(): void {
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  scrollProgress.value = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

  let current = '';
  const probeY = scrollTop + window.innerHeight * 0.35;
  for (const link of navLinks) {
    const el = document.getElementById(link.id);
    if (el && el.offsetTop <= probeY) {
      current = link.id;
    }
  }
  activeSection.value = current;
}

function handleScroll(): void {
  if (rafId) return;
  rafId = window.requestAnimationFrame(() => {
    updateScrollState();
    rafId = 0;
  });
}

function scrollToSection(id: string): void {
  const el = document.getElementById(id);
  if (!el) return;

  if (window.location.hash) {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }

  if (id === 'projects') {
    const stage = el.querySelector('.laptop-stage') as HTMLElement | null;
    const target = stage ?? el;
    const rect = target.getBoundingClientRect();
    const desiredTop =
      rect.height <= window.innerHeight - 88
        ? window.scrollY + rect.top - (window.innerHeight - rect.height + 56) / 2
        : window.scrollY + rect.bottom - window.innerHeight + 28;
    window.scrollTo({ top: Math.max(0, desiredTop), behavior: 'smooth' });
    return;
  }

  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function scrollToTop(): void {
  window.scrollTo({ top: 0, behavior: 'smooth' });
  window.history.replaceState(null, '', window.location.pathname);
}

onMounted(() => {
  updateScrollState();
  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('resize', handleScroll, { passive: true });
});

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll);
  window.removeEventListener('resize', handleScroll);
  if (rafId) window.cancelAnimationFrame(rafId);
});
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-border/80 bg-background/90 backdrop-blur">
    <!-- Top Scroll Progress / Loading Bar -->
    <div
      class="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-border/60"
      aria-hidden="true"
    >
      <div
        class="h-full bg-gradient-to-r from-amber-500 via-orange-400 to-amber-200 shadow-[0_0_10px_rgba(251,191,36,0.65)] transition-[width] duration-75 ease-out"
        :style="{ width: `${scrollProgress}%` }"
      />
    </div>

    <div class="mx-auto flex h-14 max-w-[1200px] items-center justify-between px-6 sm:px-8">
      <a
        id="header-brand-target"
        href="#top"
        class="text-sm font-semibold tracking-tight text-foreground opacity-0"
        @click.prevent="scrollToTop"
      >
        Arfan Dwi Sukmajaya
      </a>

      <nav class="hidden items-center gap-6 text-sm md:flex">
        <a
          v-for="link in navLinks"
          :key="link.id"
          :href="`#${link.id}`"
          class="transition-colors"
          :class="
            activeSection === link.id
              ? 'font-medium text-foreground'
              : 'text-muted-foreground hover:text-foreground'
          "
          @click.prevent="scrollToSection(link.id)"
        >
          {{ link.label }}
        </a>
      </nav>

      <div class="flex items-center gap-2 sm:gap-3">
        <HealthStatusBar />

        <button
          type="button"
          class="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-secondary/60 text-muted-foreground transition-colors hover:border-amber-500/40 hover:text-foreground"
          :aria-label="themeStore.isDark ? 'Switch to light mode' : 'Switch to dark mode'"
          :title="themeStore.isDark ? 'Switch to light mode' : 'Switch to dark mode'"
          @click="themeStore.toggleTheme"
        >
          <Sun v-if="themeStore.isDark" class="h-3.5 w-3.5 text-amber-400" />
          <Moon v-else class="h-3.5 w-3.5 text-amber-600" />
        </button>
      </div>
    </div>
  </header>

  <!-- Mobile Floating Bottom Navigation Dock -->
  <Teleport to="body">
    <nav
      class="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-full border border-border/90 bg-background/85 p-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.22)] backdrop-blur-xl dark:shadow-[0_14px_40px_rgba(0,0,0,0.7)] md:hidden"
      aria-label="Mobile Navigation"
    >
      <a
        v-for="link in navLinks"
        :key="link.id"
        :href="`#${link.id}`"
        class="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium transition-all"
        :class="
          activeSection === link.id
            ? 'bg-primary text-primary-foreground shadow-sm'
            : 'text-muted-foreground hover:bg-secondary/70 hover:text-foreground'
        "
        @click.prevent="scrollToSection(link.id)"
      >
        <component :is="link.icon" class="h-3.5 w-3.5 shrink-0" />
        <span>{{ link.label }}</span>
      </a>
    </nav>
  </Teleport>
</template>
