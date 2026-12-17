<script setup lang="ts">
import { Box, ExternalLink, FolderGit2 } from 'lucide-vue-next';
import type { Project } from '@/domain/entities/portfolio.entity';
import TechStackList from '@/presentation/components/molecules/TechStackList.vue';
import { Badge } from '@/presentation/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/presentation/components/ui/dialog';

const open = defineModel<boolean>('open', { default: false });

const props = defineProps<{
  project: Project | null;
}>();
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent v-if="props.project" class="max-w-2xl">
      <DialogHeader>
        <div class="flex flex-wrap items-center gap-2 pb-2">
          <Badge variant="secondary" class="text-xs">{{ props.project.category }}</Badge>
          <Badge v-if="props.project.imageTag" variant="outline" class="gap-1 font-mono text-xs">
            <Box class="h-3 w-3" />
            {{ props.project.imageTag }}
          </Badge>
        </div>
        <DialogTitle>{{ props.project.title }}</DialogTitle>
        <DialogDescription class="text-xs text-zinc-400">
          {{ props.project.summary }}
        </DialogDescription>
      </DialogHeader>

      <div class="space-y-4">
        <div
          v-if="props.project.imageUrl"
          class="overflow-hidden rounded-lg border border-zinc-800 bg-zinc-950"
        >
          <img
            :src="props.project.imageUrl"
            :alt="props.project.title"
            class="max-h-64 w-full object-cover object-center"
          />
        </div>

        <p class="text-sm leading-relaxed text-zinc-300">
          {{ props.project.description }}
        </p>

        <div class="space-y-2">
          <p class="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Tech Stack
          </p>
          <TechStackList :items="props.project.techStack" />
        </div>

        <div v-if="props.project.repoUrl || props.project.liveUrl" class="flex flex-wrap gap-3 pt-2">
          <a
            v-if="props.project.repoUrl"
            :href="props.project.repoUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-2 rounded-md border border-border bg-secondary px-3 py-2 text-xs text-foreground transition-colors hover:bg-secondary/80"
          >
            <FolderGit2 class="h-4 w-4" />
            Source Repository
          </a>
          <a
            v-if="props.project.liveUrl"
            :href="props.project.liveUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <ExternalLink class="h-4 w-4" />
            Open Deployment
          </a>
        </div>
      </div>
    </DialogContent>
  </Dialog>
</template>
