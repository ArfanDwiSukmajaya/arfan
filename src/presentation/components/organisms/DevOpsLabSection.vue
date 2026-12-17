<script setup lang="ts">
import ArchitectureDiagram from '@/presentation/components/molecules/ArchitectureDiagram.vue';
</script>

<template>
  <section id="architecture" class="scroll-mt-20 py-12 space-y-6">
    <div class="space-y-1.5">
      <h2 class="text-xl font-semibold tracking-tight text-foreground">
        System Architecture
      </h2>
      <p class="text-sm text-muted-foreground">
        Arsitektur portofolio ini menggunakan 3 repository terpisah yang dijalankan dengan Docker Compose dan Nginx.
      </p>
    </div>

    <ArchitectureDiagram />
  </section>
</template>
