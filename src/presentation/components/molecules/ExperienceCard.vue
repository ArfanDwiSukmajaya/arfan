<script setup lang="ts">
import type { Experience } from '@/domain/entities/portfolio.entity';

const props = defineProps<{
  company: string;
  tenure: string;
  placements: Experience[];
}>();
</script>

<template>
  <div class="exp-group grid gap-6 py-10 first:pt-2 last:pb-2 lg:grid-cols-[280px_1fr]">
    <!-- Left: PT / Company & Overall Tenure -->
    <div class="exp-company-meta space-y-1.5">
      <div class="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
        {{ props.tenure }}
      </div>
      <h3 class="text-lg font-semibold text-foreground">
        {{ props.company }}
      </h3>
      <p class="text-xs text-muted-foreground/80">
        {{ props.placements.length }}
        {{ props.placements.length > 1 ? 'Client Placements' : 'Client Placement' }}
      </p>
    </div>

    <!-- Right: Placements Timeline with Scrubbed Beam -->
    <div class="exp-timeline-wrap relative space-y-8 pl-6">
      <!-- Static track line -->
      <span
        class="pointer-events-none absolute bottom-1 left-0 top-1.5 w-px bg-border"
        aria-hidden="true"
      />
      <!-- GSAP Scrubbed Active Progress Beam -->
      <span
        class="exp-timeline-beam pointer-events-none absolute bottom-1 left-0 top-1.5 w-px origin-top bg-gradient-to-b from-amber-500 via-foreground/70 to-muted-foreground/40 will-change-transform"
        aria-hidden="true"
      />

      <div
        v-for="placement in props.placements"
        :key="placement.id"
        class="exp-placement relative space-y-3"
      >
        <!-- Animated Timeline Dot -->
        <span
          class="exp-dot absolute -left-6 top-1.5 -ml-[0.3125rem] h-2.5 w-2.5 rounded-full border border-muted-foreground bg-background will-change-transform"
          aria-hidden="true"
        />

        <div class="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h4 class="text-base font-semibold text-foreground">
              {{ placement.location || placement.company }}
            </h4>
            <p class="text-sm font-medium text-muted-foreground">
              {{ placement.role }}
            </p>
          </div>
          <span class="text-xs font-medium text-muted-foreground">
            {{ placement.period }}
          </span>
        </div>

        <ul
          v-if="placement.highlights.length > 0"
          class="space-y-2 text-sm leading-relaxed text-foreground/80"
        >
          <li
            v-for="(highlight, hIdx) in placement.highlights"
            :key="hIdx"
            class="exp-bullet flex items-start gap-2.5"
          >
            <span class="mt-2 h-1 w-1 shrink-0 rounded-full bg-muted-foreground/70" />
            <span>{{ highlight }}</span>
          </li>
        </ul>

        <div v-if="placement.techStack.length > 0" class="flex flex-wrap gap-1.5 pt-1">
          <span
            v-for="tech in placement.techStack"
            :key="tech"
            class="exp-tech rounded border border-border bg-secondary/70 px-2 py-0.5 text-xs text-secondary-foreground"
          >
            {{ tech }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
