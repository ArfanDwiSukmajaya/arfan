<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { DialogDescription as RekaDialogDescription, type DialogDescriptionProps } from 'reka-ui';
import { cn } from '@/presentation/lib/utils';

const props = defineProps<DialogDescriptionProps & { class?: HTMLAttributes['class'] }>();
</script>

<template>
  <RekaDialogDescription
    v-bind="props"
    :class="cn('text-sm text-muted-foreground', props.class)"
  >
    <slot />
  </RekaDialogDescription>
</template>
