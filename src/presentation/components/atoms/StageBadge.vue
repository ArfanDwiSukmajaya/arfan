<script setup lang="ts">
import { CheckCircle2, Clock, Loader2 } from 'lucide-vue-next';
import type { PipelineStageStatus } from '@/domain/entities/portfolio.entity';
import { Badge } from '@/presentation/components/ui/badge';

const props = defineProps<{
  status: PipelineStageStatus;
}>();
</script>

<template>
  <Badge
    v-if="props.status === 'deployed'"
    variant="success"
    class="gap-1 font-mono text-[11px]"
  >
    <CheckCircle2 class="h-3 w-3" />
    deployed ✓
  </Badge>
  <Badge
    v-else-if="props.status === 'building'"
    variant="info"
    class="gap-1 font-mono text-[11px]"
  >
    <Loader2 class="h-3 w-3 animate-spin" />
    building...
  </Badge>
  <Badge v-else variant="outline" class="gap-1 font-mono text-[11px] text-muted-foreground">
    <Clock class="h-3 w-3" />
    queued
  </Badge>
</template>
