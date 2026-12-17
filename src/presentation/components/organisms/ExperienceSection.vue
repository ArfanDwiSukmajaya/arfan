<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePortfolioStore } from '@/application/stores/usePortfolioStore';
import type { Experience } from '@/domain/entities/portfolio.entity';
import ExperienceCard from '@/presentation/components/molecules/ExperienceCard.vue';

gsap.registerPlugin(ScrollTrigger);

const portfolioStore = usePortfolioStore();
const sectionRef = ref<HTMLElement | null>(null);
let ctx: gsap.Context | null = null;

interface CompanyGroup {
  company: string;
  tenure: string;
  placements: Experience[];
}

const groupedExperiences = computed<CompanyGroup[]>(() => {
  const groups: CompanyGroup[] = [];
  const map = new Map<string, CompanyGroup>();

  for (const exp of portfolioStore.experiences) {
    let group = map.get(exp.company);
    if (!group) {
      group = {
        company: exp.company,
        tenure: exp.pipelineStage,
        placements: [],
      };
      map.set(exp.company, group);
      groups.push(group);
    }
    group.placements.push(exp);
  }

  return groups;
});

function animateExperience(): void {
  ctx?.revert();
  if (!sectionRef.value) return;

  ScrollTrigger.refresh();
  ctx = gsap.context(() => {
    gsap.from('.exp-header', {
      y: 24,
      opacity: 0,
      duration: 0.7,
      ease: 'expo.out',
      scrollTrigger: {
        trigger: sectionRef.value,
        start: 'top 92%',
        once: true,
      },
    });

    // Per-PT 3D perspective scrub + timeline beam + placement choreography
    gsap.utils.toArray<HTMLElement>('.exp-group').forEach((groupEl) => {
      const meta = groupEl.querySelector('.exp-company-meta');
      const beam = groupEl.querySelector('.exp-timeline-beam');
      const dots = groupEl.querySelectorAll('.exp-dot');
      const placements = groupEl.querySelectorAll('.exp-placement');

      gsap.fromTo(
        groupEl,
        {
          transformPerspective: 1400,
          rotateX: 12,
          scale: 0.96,
          y: 28,
          opacity: 0.45,
        },
        {
          rotateX: 0,
          scale: 1,
          y: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: groupEl,
            start: 'top 90%',
            end: 'top 52%',
            scrub: 0.6,
          },
        },
      );

      if (meta) {
        gsap.from(meta, {
          x: -20,
          opacity: 0,
          duration: 0.7,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: groupEl,
            start: 'top 92%',
            once: true,
          },
        });
      }

      if (beam) {
        gsap.fromTo(
          beam,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: groupEl,
              start: 'top 78%',
              end: 'bottom 65%',
              scrub: 0.4,
            },
          },
        );
      }

      if (dots.length > 0) {
        gsap.from(dots, {
          scale: 0,
          opacity: 0,
          duration: 0.45,
          stagger: 0.16,
          ease: 'back.out(2)',
          scrollTrigger: {
            trigger: groupEl,
            start: 'top 80%',
            once: true,
          },
        });
      }

      placements.forEach((placementEl) => {
        const bullets = placementEl.querySelectorAll('.exp-bullet');
        const techs = placementEl.querySelectorAll('.exp-tech');

        gsap.from(placementEl, {
          y: 22,
          opacity: 0,
          duration: 0.65,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: placementEl,
            start: 'top 85%',
            once: true,
          },
        });

        if (bullets.length > 0) {
          gsap.from(bullets, {
            x: -14,
            opacity: 0,
            duration: 0.45,
            stagger: 0.06,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: placementEl,
              start: 'top 82%',
              once: true,
            },
          });
        }

        if (techs.length > 0) {
          gsap.from(techs, {
            scale: 0.85,
            opacity: 0,
            duration: 0.35,
            stagger: 0.03,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: placementEl,
              start: 'top 80%',
              once: true,
            },
          });
        }
      });
    });
  }, sectionRef.value);
}

onMounted(() => {
  if (groupedExperiences.value.length > 0) {
    void nextTick(animateExperience);
  }
});

watch(
  () => groupedExperiences.value.length,
  (len) => {
    if (len > 0) {
      void nextTick(animateExperience);
    }
  },
);

onUnmounted(() => {
  ctx?.revert();
});
</script>

<template>
  <section id="experience" ref="sectionRef" class="scroll-mt-20 space-y-8 py-10 sm:py-16 md:py-24">
    <div class="exp-header flex flex-wrap items-end justify-between gap-2">
      <div class="space-y-1">
        <span class="block text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          CAREER &amp; PLACEMENTS
        </span>
        <h2 class="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Experience
        </h2>
      </div>
      <span v-if="portfolioStore.isUsingFallback" class="text-xs text-muted-foreground">
        Offline fallback data
      </span>
    </div>

    <div v-if="portfolioStore.isLoadingExperiences" class="space-y-6">
      <div
        v-for="n in 2"
        :key="n"
        class="h-40 animate-pulse rounded-lg border border-border bg-card/50"
      />
    </div>

    <div v-else class="exp-list divide-y divide-border/80">
      <ExperienceCard
        v-for="group in groupedExperiences"
        :key="group.company"
        :company="group.company"
        :tenure="group.tenure"
        :placements="group.placements"
      />
    </div>
  </section>
</template>
