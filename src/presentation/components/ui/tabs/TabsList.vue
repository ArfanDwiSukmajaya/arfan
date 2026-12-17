<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { TabsList as RekaTabsList, type TabsListProps } from 'reka-ui';
import { cn } from '@/presentation/lib/utils';

const props = defineProps<TabsListProps & { class?: HTMLAttributes['class'] }>();
</script>

<template>
  <RekaTabsList
    v-bind="props"
    :class="
      cn(
        'inline-flex h-10 items-center justify-center rounded-md bg-muted p-1 text-muted-foreground',
        props.class,
      )
    "
  >
    <slot />
  </RekaTabsList>
</template>
