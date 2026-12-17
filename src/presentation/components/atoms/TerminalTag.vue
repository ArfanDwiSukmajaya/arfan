<script setup lang="ts">
const props = defineProps<{
  label: string;
}>();
</script>

<template>
  <span
    class="inline-flex items-center rounded border border-border/80 bg-secondary/60 px-2 py-0.5 font-mono text-[11px] text-slate-300"
  >
    {{ props.label }}
  </span>
</template>
