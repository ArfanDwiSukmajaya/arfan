<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import { useHealthStore } from '@/application/stores/useHealthStore';
import { usePortfolioStore } from '@/application/stores/usePortfolioStore';
import AppFooter from '@/presentation/components/organisms/AppFooter.vue';
import AppHeader from '@/presentation/components/organisms/AppHeader.vue';
import ContactSection from '@/presentation/components/organisms/ContactSection.vue';
import ExperienceSection from '@/presentation/components/organisms/ExperienceSection.vue';
import HeroProfileSection from '@/presentation/components/organisms/HeroProfileSection.vue';
import ProjectsSection from '@/presentation/components/organisms/ProjectsSection.vue';

const healthStore = useHealthStore();
const portfolioStore = usePortfolioStore();

onMounted(() => {
  healthStore.startPolling(15000);
  void portfolioStore.fetchExperiences();
  void portfolioStore.fetchProjects('ALL');
});

onUnmounted(() => {
  healthStore.stopPolling();
});
</script>

<template>
  <div class="min-h-screen overflow-x-clip bg-background text-foreground">
    <AppHeader />

    <main class="mx-auto max-w-[1200px] px-6 sm:px-8">
      <HeroProfileSection />
      <ExperienceSection />
      <ProjectsSection />
      <ContactSection />
    </main>

    <AppFooter />
  </div>
</template>
