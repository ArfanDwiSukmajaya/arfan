<script setup lang="ts">
import { computed } from 'vue';
import { RefreshCw } from 'lucide-vue-next';
import { useHealthStore } from '@/application/stores/useHealthStore';

const healthStore = useHealthStore();

const dotColor = computed(() => {
  if (healthStore.health.status === 'ok') return 'bg-emerald-500';
  if (healthStore.health.status === 'degraded') return 'bg-amber-500';
  return 'bg-zinc-500';
});

const label = computed(() => {
  if (healthStore.health.status === 'ok') return 'API online';
  if (healthStore.health.status === 'degraded') return 'API degraded';
  return 'API offline';
});
</script>

<template>
  <div class="inline-flex items-center gap-2 text-xs text-muted-foreground">
    <span class="relative inline-flex h-2 w-2 items-center justify-center">
      <span
        v-if="healthStore.health.status === 'ok'"
        class="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75"
      />
      <span class="relative inline-flex h-1.5 w-1.5 rounded-full" :class="dotColor" />
    </span>
    <span>{{ label }}</span>
    <span v-if="healthStore.health.database === 'connected'" class="hidden text-muted-foreground/80 sm:inline">
      &middot; DB connected
    </span>
    <button
      type="button"
      class="ml-0.5 rounded p-1 text-muted-foreground transition-colors hover:text-foreground"
      title="Check API health"
      @click="healthStore.checkHealth()"
    >
      <RefreshCw :class="['h-3 w-3', healthStore.isChecking ? 'animate-spin' : '']" />
    </button>
  </div>
</template>
