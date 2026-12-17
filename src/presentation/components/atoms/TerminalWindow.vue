<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    title: string;
    rightLabel?: string;
  }>(),
  {
    rightLabel: 'zsh',
  },
);
</script>

<template>
  <div
    class="overflow-hidden rounded-md border border-emerald-500/25 bg-[#070b0f]/95 shadow-lg shadow-black/40"
  >
    <div
      class="flex items-center justify-between border-b border-emerald-500/20 bg-[#0b1117] px-3.5 py-2"
    >
      <div class="flex items-center gap-2">
        <div class="flex items-center gap-1.5">
          <span class="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
          <span class="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
          <span class="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
        </div>
        <span class="ml-2 font-mono text-[11px] text-slate-400">
          {{ props.title }}
        </span>
      </div>
      <span class="font-mono text-[10px] uppercase tracking-wider text-emerald-400/80">
        [{{ props.rightLabel }}]
      </span>
    </div>

    <div class="p-4 sm:p-6">
      <slot />
    </div>
  </div>
</template>
