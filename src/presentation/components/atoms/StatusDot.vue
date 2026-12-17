<script setup lang="ts">
import { computed } from 'vue';
import { cn } from '@/presentation/lib/utils';

type DotTone = 'success' | 'info' | 'warning' | 'danger' | 'muted';

const props = withDefaults(
  defineProps<{
    tone?: DotTone;
    pulse?: boolean;
  }>(),
  {
    tone: 'success',
    pulse: false,
  },
);

const toneClasses = computed(() => {
  switch (props.tone) {
    case 'success':
      return 'bg-emerald-400';
    case 'info':
      return 'bg-sky-400';
    case 'warning':
      return 'bg-amber-400';
    case 'danger':
      return 'bg-rose-500';
    default:
      return 'bg-slate-500';
  }
});
</script>

<template>
  <span class="relative inline-flex h-2.5 w-2.5 items-center justify-center">
    <span
      v-if="props.pulse"
      :class="cn('absolute inline-flex h-full w-full animate-ping rounded-full opacity-75', toneClasses)"
    />
    <span :class="cn('relative inline-flex h-2 w-2 rounded-full', toneClasses)" />
  </span>
</template>
