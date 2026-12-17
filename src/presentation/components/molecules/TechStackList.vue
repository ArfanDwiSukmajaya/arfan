<script setup lang="ts">
import TerminalTag from '@/presentation/components/atoms/TerminalTag.vue';

const props = defineProps<{
  items: string[];
}>();
</script>

<template>
  <div class="flex flex-wrap gap-1.5">
    <TerminalTag v-for="item in props.items" :key="item" :label="item" />
  </div>
</template>
