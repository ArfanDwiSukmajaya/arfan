<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  Container,
  Database,
  FileCode2,
  Globe,
  Layers,
  Network,
  ServerCog,
} from 'lucide-vue-next';

type NodeId = 'nginx' | 'frontend' | 'backend' | 'database' | 'docker';

interface ArchitectureNodeDetail {
  id: NodeId;
  title: string;
  subtitle: string;
  image: string;
  port: string;
  summary: string;
  implementations: string[];
  stack: string[];
  files: string[];
}

const nodes: Record<NodeId, ArchitectureNodeDetail> = {
  frontend: {
    id: 'frontend',
    title: 'Frontend (portfolio-fe)',
    subtitle: 'Single Page Application',
    image: 'node:20-alpine → nginx:1.27-alpine',
    port: 'Port 80',
    summary:
      'Antarmuka web yang dibangun dengan pemisahan layer bersih dan dikompilasi menjadi static bundle ringan.',
    implementations: [
      'Vue 3 Composition API (<script setup lang="ts">) dengan TypeScript strict mode',
      'Clean Architecture (domain, application, infrastructure, presentation)',
      'State management menggunakan Pinia (Health, Portfolio stores)',
      'UI components berbasis shadcn-vue (Reka UI) + Tailwind CSS',
      'Multi-stage Dockerfile + Nginx SPA fallback (try_files $uri $uri/ /index.html)',
    ],
    stack: ['Vue 3', 'TypeScript', 'Vite', 'Tailwind CSS', 'shadcn-vue', 'Pinia'],
    files: ['portfolio-fe/Dockerfile', 'portfolio-fe/nginx.conf', 'src/application/stores/'],
  },
  nginx: {
    id: 'nginx',
    title: 'Nginx Reverse Proxy (portfolio-infra)',
    subtitle: 'API Gateway & Ingress',
    image: 'nginx:1.27-alpine',
    port: 'Host 8080 → 80',
    summary:
      'Single entry point yang memisahkan trafik halaman frontend dan request API backend dalam satu origin.',
    implementations: [
      'Routing "/" ke container frontend (http://frontend:80)',
      'Routing "/api/*" ke container backend (http://backend:4000)',
      'Forwarding header standar (Host, X-Real-IP, X-Forwarded-For, X-Forwarded-Proto)',
      'Konfigurasi terpisah di repository portfolio-infra',
    ],
    stack: ['Nginx 1.27', 'Reverse Proxy', 'HTTP Routing'],
    files: ['portfolio-infra/nginx/default.conf'],
  },
  backend: {
    id: 'backend',
    title: 'Backend API (portfolio-be)',
    subtitle: 'REST API & Validation Service',
    image: 'node:20-alpine (user: node)',
    port: 'Port 4000',
    summary:
      'Layanan REST API yang menangani endpoint portofolio, health check database, serta validasi request.',
    implementations: [
      'Fastify + TypeScript dengan struktur Clean Architecture',
      'Validasi request body, query, dan env menggunakan Zod',
      'Security headers (@fastify/helmet) dan konfigurasi @fastify/cors',
      'Endpoint GET /api/health, GET /api/experiences, GET /api/projects, POST /api/contact',
      'Multi-stage Docker build dan berjalan sebagai non-root user (node)',
    ],
    stack: ['Fastify', 'TypeScript', 'Prisma 7', 'Zod', 'Helmet', 'CORS'],
    files: ['portfolio-be/Dockerfile', 'src/presentation/server.ts', 'src/main.ts'],
  },
  database: {
    id: 'database',
    title: 'PostgreSQL 16 (portfolio-db)',
    subtitle: 'Relational Database & Persistence',
    image: 'postgres:16-alpine',
    port: 'Port 5432',
    summary:
      'Penyimpanan data persisten untuk pengalaman kerja, proyek, dan pesan kontak dengan skema terkelola oleh Prisma 7.',
    implementations: [
      'Prisma 7 schema (Experience, Project, Message) + @prisma/adapter-pg',
      'Otomatis push schema (prisma db push) dan idempotent seed saat container start',
      'Data persisten menggunakan Docker named volume (pgdata)',
      'Healthcheck aktif dengan pg_isready sebelum backend menyala',
    ],
    stack: ['PostgreSQL 16', 'Prisma ORM 7', 'pgdata Volume'],
    files: ['portfolio-be/prisma/schema.prisma', 'portfolio-be/prisma/seed.ts', 'portfolio-be/prisma.config.ts'],
  },
  docker: {
    id: 'docker',
    title: 'Docker Compose & Multi-Repo',
    subtitle: 'Container Orchestration',
    image: 'Bridge Network (portfolio_net)',
    port: '4 Services',
    summary:
      'Seluruh layanan dibangun dari 3 repository Git mandiri (FE, BE, Infra) dan dijalankan serentak dalam jaringan terisolasi.',
    implementations: [
      '3 repository terpisah: portfolio-fe, portfolio-be, dan portfolio-infra',
      'Orkestrasi 4 container (db, backend, frontend, nginx) dalam 1 bridge network',
      'Startup terurut dengan depends_on (condition: service_healthy pada PostgreSQL)',
      'Manajemen konfigurasi via .env / .env.example tanpa hardcoded secrets',
    ],
    stack: ['Docker', 'Docker Compose', 'Bridge Network', 'Healthcheck'],
    files: ['portfolio-infra/docker-compose.yml', 'portfolio-infra/.env.example'],
  },
};

const selectedId = ref<NodeId>('frontend');
const activeNode = computed(() => nodes[selectedId.value]);

function selectNode(id: NodeId): void {
  selectedId.value = id;
}
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[1.1fr_1fr] lg:items-start">
    <!-- Architecture Diagram -->
    <div class="rounded-lg border border-border bg-card p-5">
      <div class="mb-4 flex items-center justify-between">
        <span class="text-xs font-medium text-muted-foreground">
          Klik komponen untuk melihat detail implementasi
        </span>
      </div>

      <div class="space-y-3 rounded-md border border-border/80 bg-background/60 p-4">
        <!-- Client -->
        <div class="flex flex-col items-center">
          <div class="inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-1.5 text-xs text-zinc-300">
            <Globe class="h-3.5 w-3.5 text-zinc-400" />
            <span>Browser (localhost:8080)</span>
          </div>
          <svg class="h-6 w-6 text-zinc-500" viewBox="0 0 24 24" fill="none">
            <path d="M12 0V22" stroke="currentColor" stroke-width="1.4" class="animate-flow-dash" />
          </svg>
        </div>

        <!-- Nginx -->
        <div class="flex flex-col items-center">
          <button
            type="button"
            class="w-full max-w-xs rounded-md border px-3.5 py-2.5 text-left transition-colors"
            :class="
              selectedId === 'nginx'
                ? 'border-zinc-300 bg-zinc-800/80'
                : 'border-border bg-card hover:border-zinc-600'
            "
            @click="selectNode('nginx')"
          >
            <div class="flex items-center gap-2.5">
              <Network class="h-4 w-4 shrink-0 text-zinc-300" />
              <div>
                <div class="text-xs font-semibold text-foreground">Nginx Reverse Proxy</div>
                <div class="text-[11px] text-muted-foreground">nginx:1.27-alpine &middot; :8080 &rarr; :80</div>
              </div>
            </div>
          </button>
        </div>

        <!-- Orthogonal Branch Connector -->
        <div class="hidden sm:block">
          <svg class="mx-auto h-6 w-full max-w-sm text-zinc-500" viewBox="0 0 360 24" fill="none">
            <path d="M180 0V12H85V24" stroke="currentColor" stroke-width="1.4" class="animate-flow-dash" />
            <path d="M180 12H275V24" stroke="currentColor" stroke-width="1.4" class="animate-flow-dash" />
          </svg>
        </div>

        <!-- Frontend & Backend + DB -->
        <div class="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            class="h-fit rounded-md border px-3.5 py-3 text-left transition-colors"
            :class="
              selectedId === 'frontend'
                ? 'border-zinc-300 bg-zinc-800/80'
                : 'border-border bg-card hover:border-zinc-600'
            "
            @click="selectNode('frontend')"
          >
            <div class="flex items-center gap-2.5">
              <Layers class="h-4 w-4 shrink-0 text-zinc-300" />
              <div>
                <div class="text-xs font-semibold text-foreground">Frontend (Vue 3)</div>
                <div class="text-[11px] text-muted-foreground">Route / &middot; Port 80</div>
              </div>
            </div>
            <div class="mt-2 text-[11px] text-zinc-400">
              Vue 3, TypeScript, Pinia, shadcn-vue
            </div>
          </button>

          <div class="flex flex-col items-center">
            <button
              type="button"
              class="w-full rounded-md border px-3.5 py-3 text-left transition-colors"
              :class="
                selectedId === 'backend'
                  ? 'border-zinc-300 bg-zinc-800/80'
                  : 'border-border bg-card hover:border-zinc-600'
              "
              @click="selectNode('backend')"
            >
              <div class="flex items-center gap-2.5">
                <ServerCog class="h-4 w-4 shrink-0 text-zinc-300" />
                <div>
                  <div class="text-xs font-semibold text-foreground">Backend (Fastify)</div>
                  <div class="text-[11px] text-muted-foreground">Route /api/* &middot; Port 4000</div>
                </div>
              </div>
              <div class="mt-2 text-[11px] text-zinc-400">
                Fastify, Prisma 7, Zod
              </div>
            </button>

            <svg class="h-5 w-6 text-zinc-500" viewBox="0 0 24 20" fill="none">
              <path d="M12 0V19" stroke="currentColor" stroke-width="1.4" class="animate-flow-dash" />
            </svg>

            <button
              type="button"
              class="w-full rounded-md border px-3.5 py-2.5 text-left transition-colors"
              :class="
                selectedId === 'database'
                  ? 'border-zinc-300 bg-zinc-800/80'
                  : 'border-border bg-card hover:border-zinc-600'
              "
              @click="selectNode('database')"
            >
              <div class="flex items-center gap-2.5">
                <Database class="h-4 w-4 shrink-0 text-zinc-300" />
                <div>
                  <div class="text-xs font-semibold text-foreground">PostgreSQL 16</div>
                  <div class="text-[11px] text-muted-foreground">pgdata volume &middot; Port 5432</div>
                </div>
              </div>
            </button>
          </div>
        </div>

        <!-- Docker Layer -->
        <button
          type="button"
          class="flex w-full items-center justify-between gap-3 rounded-md border border-dashed px-3.5 py-2.5 text-left transition-colors"
          :class="
            selectedId === 'docker'
              ? 'border-zinc-300 bg-zinc-800/80'
              : 'border-border bg-card/50 hover:border-zinc-600'
          "
          @click="selectNode('docker')"
        >
          <div class="flex items-center gap-2.5">
            <Container class="h-4 w-4 shrink-0 text-zinc-300" />
            <div>
              <div class="text-xs font-semibold text-foreground">
                Docker Compose (portfolio_net)
              </div>
              <div class="text-[11px] text-muted-foreground">
                Orkestrasi 4 container &amp; 3 repository Git
              </div>
            </div>
          </div>
        </button>
      </div>
    </div>

    <!-- Detail Inspector -->
    <div class="rounded-lg border border-border bg-card p-5 space-y-5">
      <div class="border-b border-border pb-4">
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span class="font-mono">{{ activeNode.image }}</span>
          <span>{{ activeNode.port }}</span>
        </div>
        <h3 class="mt-2 text-lg font-semibold text-foreground">
          {{ activeNode.title }}
        </h3>
        <p class="text-xs text-muted-foreground">{{ activeNode.subtitle }}</p>
      </div>

      <p class="text-sm leading-relaxed text-zinc-300">
        {{ activeNode.summary }}
      </p>

      <div class="space-y-2">
        <h4 class="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Implementasi
        </h4>
        <ul class="space-y-1.5 text-sm text-zinc-300">
          <li
            v-for="(item, idx) in activeNode.implementations"
            :key="idx"
            class="flex items-start gap-2"
          >
            <span class="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-zinc-400" />
            <span>{{ item }}</span>
          </li>
        </ul>
      </div>

      <div class="space-y-2">
        <h4 class="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Tech Stack
        </h4>
        <div class="flex flex-wrap gap-1.5">
          <span
            v-for="tech in activeNode.stack"
            :key="tech"
            class="rounded border border-border bg-secondary px-2 py-0.5 text-xs text-zinc-300"
          >
            {{ tech }}
          </span>
        </div>
      </div>

      <div class="space-y-2">
        <h4 class="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          File Terkait
        </h4>
        <div class="flex flex-wrap gap-1.5">
          <span
            v-for="file in activeNode.files"
            :key="file"
            class="inline-flex items-center gap-1 rounded border border-border bg-background px-2 py-0.5 font-mono text-[11px] text-zinc-400"
          >
            <FileCode2 class="h-3 w-3" />
            {{ file }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
