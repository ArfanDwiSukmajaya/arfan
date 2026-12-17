<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    command: string;
    path?: string;
    cursor?: boolean;
  }>(),
  {
    path: '~',
    cursor: false,
  },
);
</script>

<template>
  <div class="flex flex-wrap items-center gap-1.5 font-mono text-xs sm:text-sm">
    <span class="font-semibold text-emerald-400">arfan@devops-prod</span>
    <span class="text-slate-500">:</span>
    <span class="font-semibold text-sky-400">{{ props.path }}</span>
    <span class="text-slate-400">$</span>
    <span class="text-slate-100">{{ props.command }}</span>
    <span v-if="props.cursor" class="terminal-cursor" aria-hidden="true" />
  </div>
</template>
