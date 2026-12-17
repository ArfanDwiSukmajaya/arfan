<script setup lang="ts">
import HealthStatusBar from '@/presentation/components/molecules/HealthStatusBar.vue';
</script>

<template>
  <footer class="border-t border-border/80">
    <div class="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-4 px-6 pt-8 pb-24 text-xs text-muted-foreground sm:flex-row sm:items-center sm:px-8 md:py-8">
      <div>
        &copy; {{ new Date().getFullYear() }} Arfan Dwi Sukmajaya &middot; Vue 3, Fastify, PostgreSQL, Docker
      </div>
      <HealthStatusBar />
    </div>
  </footer>
</template>
