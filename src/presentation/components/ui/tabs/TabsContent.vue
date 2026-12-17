<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { TabsContent as RekaTabsContent, type TabsContentProps } from 'reka-ui';
import { cn } from '@/presentation/lib/utils';

const props = defineProps<TabsContentProps & { class?: HTMLAttributes['class'] }>();
</script>

<template>
  <RekaTabsContent
    v-bind="props"
    :class="
      cn(
        'mt-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        props.class,
      )
    "
  >
    <slot />
  </RekaTabsContent>
</template>
