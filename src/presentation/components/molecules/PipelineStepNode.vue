<script setup lang="ts">
import type { PipelineStage } from '@/domain/entities/portfolio.entity';
import StageBadge from '@/presentation/components/atoms/StageBadge.vue';
import StatusDot from '@/presentation/components/atoms/StatusDot.vue';

const props = defineProps<{
  stage: PipelineStage;
  isActive: boolean;
}>();

const emit = defineEmits<{
  select: [id: PipelineStage['id']];
}>();

function getDotTone(status: PipelineStage['status']) {
  if (status === 'deployed') return 'success';
  if (status === 'building') return 'info';
  return 'muted';
}
</script>

<template>
  <button
    type="button"
    class="group flex w-full flex-col gap-1 rounded-xl border px-3 py-2.5 text-left transition-all duration-200"
    :class="
      props.isActive
        ? 'border-emerald-500/50 bg-emerald-500/10'
        : 'border-border/60 bg-background/40 hover:border-border hover:bg-card'
    "
    @click="emit('select', props.stage.id)"
  >
    <div class="flex items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <StatusDot :tone="getDotTone(props.stage.status)" :pulse="props.stage.status === 'building'" />
        <span class="text-[11px] font-medium text-muted-foreground">
          {{ props.stage.code }}
        </span>
      </div>
      <StageBadge :status="props.stage.status" />
    </div>

    <div class="pl-4">
      <div class="text-sm font-semibold text-foreground group-hover:text-emerald-300">
        {{ props.stage.label }}
      </div>
      <div class="text-xs text-muted-foreground">
        {{ props.stage.description }}
      </div>
    </div>
  </button>
</template>
