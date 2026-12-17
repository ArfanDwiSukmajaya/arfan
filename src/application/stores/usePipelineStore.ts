import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type {
  PipelineStage,
  PipelineStageId,
  PipelineStageStatus,
} from '@/domain/entities/portfolio.entity';

const initialStages: PipelineStage[] = [
  {
    id: 'stage-01-profile',
    code: 'Stage 01',
    label: 'Profile',
    description: 'Engineer identity & core stack',
    status: 'building',
  },
  {
    id: 'stage-04-devops-lab',
    code: 'Stage 02',
    label: 'Architecture',
    description: 'Interactive system & container flow',
    status: 'queued',
  },
  {
    id: 'stage-02-experience',
    code: 'Stage 03',
    label: 'Experience',
    description: 'Career timeline & milestones',
    status: 'queued',
  },
  {
    id: 'stage-03-projects',
    code: 'Stage 04',
    label: 'Projects',
    description: 'Deliverables & tech stacks',
    status: 'queued',
  },
  {
    id: 'stage-05-contact',
    code: 'Stage 05',
    label: 'Contact',
    description: 'Send message via API',
    status: 'queued',
  },
];

export const usePipelineStore = defineStore('pipeline', () => {
  const bootCompleted = ref(false);
  const stages = ref<PipelineStage[]>(initialStages.map((stage) => ({ ...stage })));
  const activeStageId = ref<PipelineStageId>('stage-01-profile');

  const deployedCount = computed(
    () => stages.value.filter((stage) => stage.status === 'deployed').length,
  );

  const progressPercentage = computed(() =>
    Math.round((deployedCount.value / stages.value.length) * 100),
  );

  function completeBoot(): void {
    bootCompleted.value = true;
  }

  function setStageStatus(id: PipelineStageId, status: PipelineStageStatus): void {
    const target = stages.value.find((stage) => stage.id === id);
    if (target) {
      target.status = status;
    }
  }

  function activateStage(id: PipelineStageId): void {
    activeStageId.value = id;
    const targetIndex = stages.value.findIndex((stage) => stage.id === id);
    if (targetIndex === -1) return;

    stages.value.forEach((stage, index) => {
      if (index < targetIndex) {
        stage.status = 'deployed';
      } else if (index === targetIndex && stage.status !== 'deployed') {
        stage.status = 'building';
      }
    });
  }

  function markStageDeployed(id: PipelineStageId): void {
    setStageStatus(id, 'deployed');
  }

  return {
    bootCompleted,
    stages,
    activeStageId,
    deployedCount,
    progressPercentage,
    completeBoot,
    setStageStatus,
    activateStage,
    markStageDeployed,
  };
});
