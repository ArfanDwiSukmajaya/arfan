<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import gsap from 'gsap';
import { ArrowUpRight } from 'lucide-vue-next';
import type { Project } from '@/domain/entities/portfolio.entity';
import { Badge } from '@/presentation/components/ui/badge';

const props = defineProps<{
  project: Project;
  isActive?: boolean;
}>();

const emit = defineEmits<{
  inspect: [project: Project, el: HTMLElement | null];
}>();

const cardRef = ref<HTMLElement | null>(null);
const mouseX = ref(0);
const mouseY = ref(0);
const isHovered = ref(false);

let quickRotateX: gsap.QuickToFunc | null = null;
let quickRotateY: gsap.QuickToFunc | null = null;

function handleMouseMove(event: MouseEvent): void {
  if (!props.isActive || !cardRef.value) return;
  const rect = cardRef.value.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  mouseX.value = x;
  mouseY.value = y;

  const normX = x / rect.width - 0.5;
  const normY = y / rect.height - 0.5;
  quickRotateY?.(normX * 7);
  quickRotateX?.(normY * -7);
}

function handleMouseLeave(): void {
  isHovered.value = false;
  quickRotateX?.(0);
  quickRotateY?.(0);
}

function handleCardClick(): void {
  if (props.isActive) {
    emit('inspect', props.project, cardRef.value);
  }
}

onMounted(() => {
  if (!cardRef.value) return;
  gsap.set(cardRef.value, { transformPerspective: 1000 });
  quickRotateX = gsap.quickTo(cardRef.value, 'rotationX', { duration: 0.4, ease: 'power3.out' });
  quickRotateY = gsap.quickTo(cardRef.value, 'rotationY', { duration: 0.4, ease: 'power3.out' });
});

onUnmounted(() => {
  quickRotateX = null;
  quickRotateY = null;
});
</script>

<template>
  <article
    ref="cardRef"
    class="group relative flex h-full select-none flex-col justify-between overflow-hidden rounded-xl border border-zinc-800/90 bg-[#141418] shadow-2xl shadow-black/80 transition-colors duration-300 will-change-transform hover:border-zinc-500"
    :class="props.isActive ? 'cursor-pointer' : ''"
    @mouseenter="isHovered = true"
    @mouseleave="handleMouseLeave"
    @mousemove="handleMouseMove"
    @click="handleCardClick"
  >
    <!-- Subtle cursor spotlight -->
    <div
      class="pointer-events-none absolute -inset-px z-10 rounded-xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      :style="{
        background:
          isHovered && props.isActive
            ? `radial-gradient(320px circle at ${mouseX}px ${mouseY}px, rgba(255, 255, 255, 0.08), transparent 45%)`
            : 'none',
      }"
    />

    <div>
      <!-- Project Screenshot -->
      <div class="relative aspect-[16/9] w-full overflow-hidden border-b border-zinc-800/80 bg-zinc-950">
        <img
          v-if="props.project.imageUrl"
          :src="props.project.imageUrl"
          :alt="props.project.title"
          class="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
          draggable="false"
        />
      </div>

      <!-- Content -->
      <div class="space-y-1.5 p-3.5 sm:p-4">
        <div class="flex items-center justify-between gap-2">
          <Badge variant="secondary" class="text-[9px] font-medium uppercase tracking-wider text-zinc-300">
            {{ props.project.imageTag || props.project.category }}
          </Badge>
          <span class="font-mono text-[9px] uppercase text-zinc-500">
            {{ props.project.category }}
          </span>
        </div>

        <h3 class="truncate text-sm font-semibold text-white sm:text-base">
          {{ props.project.title }}
        </h3>

        <p class="line-clamp-2 text-xs leading-relaxed text-zinc-400">
          {{ props.project.summary }}
        </p>
      </div>
    </div>

    <div class="flex items-center justify-between border-t border-zinc-800/70 px-3.5 py-2.5 text-[11px] sm:px-4">
      <span class="inline-flex items-center gap-1 font-medium text-zinc-200 transition-colors group-hover:text-white">
        <span>Open Fullscreen</span>
        <ArrowUpRight class="h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>

      <span class="font-mono text-[10px] text-zinc-500">
        {{ props.project.techStack.slice(0, 2).join(' · ') }}
      </span>
    </div>
  </article>
</template>
