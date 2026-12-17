<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { Container } from 'lucide-vue-next';
import { usePipelineStore } from '@/application/stores/usePipelineStore';
import { Button } from '@/presentation/components/ui/button';
import { Progress } from '@/presentation/components/ui/progress';

const pipelineStore = usePipelineStore();
const progress = ref(20);
const statusText = ref('Initializing portfolio containers...');
let timerId: number | null = null;
const stepTimers: number[] = [];

const steps = [
  { at: 250, progress: 55, text: 'Loading architecture diagram & services...' },
  { at: 600, progress: 88, text: 'Connecting Fastify API & PostgreSQL health probe...' },
  { at: 950, progress: 100, text: 'Ready!' },
];

function skip(): void {
  if (timerId !== null) window.clearTimeout(timerId);
  stepTimers.forEach((id) => window.clearTimeout(id));
  pipelineStore.completeBoot();
}

onMounted(() => {
  steps.forEach((step) => {
    const id = window.setTimeout(() => {
      if (!pipelineStore.bootCompleted) {
        progress.value = step.progress;
        statusText.value = step.text;
      }
    }, step.at);
    stepTimers.push(id);
  });

  timerId = window.setTimeout(() => {
    pipelineStore.completeBoot();
  }, 1150);
});

onUnmounted(() => {
  if (timerId !== null) window.clearTimeout(timerId);
  stepTimers.forEach((id) => window.clearTimeout(id));
});
</script>

<template>
  <Transition
    leave-active-class="transition-opacity duration-300 ease-out"
    leave-to-class="opacity-0"
  >
    <div
      v-if="!pipelineStore.bootCompleted"
      class="fixed inset-0 z-50 flex items-center justify-center bg-background/95 p-6 backdrop-blur-md"
    >
      <div class="w-full max-w-md space-y-4 rounded-2xl border border-border bg-card p-6 shadow-2xl">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2.5">
            <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
              <Container class="h-4 w-4" />
            </span>
            <span class="text-sm font-semibold text-foreground">Starting Portfolio Stack</span>
          </div>
          <Button variant="ghost" size="sm" class="text-xs" @click="skip">
            Skip &rarr;
          </Button>
        </div>

        <Progress :model-value="progress" class="h-2" />

        <div class="flex items-center justify-between text-xs text-muted-foreground">
          <span>{{ statusText }}</span>
          <span class="font-mono">{{ progress }}%</span>
        </div>
      </div>
    </div>
  </Transition>
</template>
