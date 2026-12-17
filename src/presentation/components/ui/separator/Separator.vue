<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { Separator as RekaSeparator, type SeparatorProps } from 'reka-ui';
import { cn } from '@/presentation/lib/utils';

const props = withDefaults(
  defineProps<SeparatorProps & { class?: HTMLAttributes['class'] }>(),
  {
    orientation: 'horizontal',
    decorative: true,
  },
);
</script>

<template>
  <RekaSeparator
    :orientation="props.orientation"
    :decorative="props.decorative"
    :class="
      cn(
        'shrink-0 bg-border',
        props.orientation === 'horizontal' ? 'h-[1px] w-full' : 'h-full w-[1px]',
        props.class,
      )
    "
  />
</template>
