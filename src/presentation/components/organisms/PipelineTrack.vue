<script setup lang="ts">
import { GitBranch } from 'lucide-vue-next';
import { usePipelineStore } from '@/application/stores/usePipelineStore';
import type { PipelineStageId } from '@/domain/entities/portfolio.entity';
import PipelineStepNode from '@/presentation/components/molecules/PipelineStepNode.vue';
import { Progress } from '@/presentation/components/ui/progress';

const pipelineStore = usePipelineStore();

function scrollToStage(id: PipelineStageId): void {
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
</script>

<template>
  <aside
    class="sticky top-24 space-y-4 rounded-2xl border border-border/80 bg-card/75 p-4 shadow-sm backdrop-blur"
  >
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-2 text-xs font-semibold text-foreground">
        <GitBranch class="h-4 w-4 text-emerald-400" />
        <span>CI/CD Pipeline</span>
      </div>
      <span class="font-mono text-xs text-muted-foreground">
        {{ pipelineStore.deployedCount }}/{{ pipelineStore.stages.length }}
      </span>
    </div>

    <Progress :model-value="pipelineStore.progressPercentage" class="h-1.5" />

    <div class="space-y-2">
      <PipelineStepNode
        v-for="stage in pipelineStore.stages"
        :key="stage.id"
        :stage="stage"
        :is-active="pipelineStore.activeStageId === stage.id"
        @select="scrollToStage"
      />
    </div>
  </aside>
</template>
