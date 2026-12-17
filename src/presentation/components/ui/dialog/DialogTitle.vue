<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { DialogTitle as RekaDialogTitle, type DialogTitleProps } from 'reka-ui';
import { cn } from '@/presentation/lib/utils';

const props = defineProps<DialogTitleProps & { class?: HTMLAttributes['class'] }>();
</script>

<template>
  <RekaDialogTitle
    v-bind="props"
    :class="cn('text-lg font-semibold leading-none tracking-tight', props.class)"
  >
    <slot />
  </RekaDialogTitle>
</template>
