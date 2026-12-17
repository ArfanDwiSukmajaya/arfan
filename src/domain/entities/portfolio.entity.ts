export type ProjectCategory = 'ALL' | 'DEVOPS' | 'FULLSTACK' | 'FRONTEND';

export interface Experience {
  id: string;
  role: string;
  company: string;
  period: string;
  location: string | null;
  description: string;
  highlights: string[];
  techStack: string[];
  pipelineStage: string;
  order: number;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  category: string;
  techStack: string[];
  repoUrl: string | null;
  liveUrl: string | null;
  imageUrl: string | null;
  imageTag: string | null;
  features?: string[];
  challenge?: string | null;
  solution?: string | null;
  roleTitle?: string | null;
  responsibilities?: string[];
  featured: boolean;
  order: number;
}

export interface ContactPayload {
  name: string;
  email: string;
  subject?: string;
  body: string;
}

export interface ContactMessageResponse {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  body: string;
  createdAt: string;
}

export interface HealthStatus {
  status: 'ok' | 'degraded' | 'offline';
  service: string;
  uptimeSeconds: number;
  timestamp: string;
  database: 'connected' | 'disconnected' | 'unknown';
}

export type PipelineStageId =
  | 'stage-01-profile'
  | 'stage-02-experience'
  | 'stage-03-projects'
  | 'stage-04-devops-lab'
  | 'stage-05-contact';

export type PipelineStageStatus = 'queued' | 'building' | 'deployed';

export interface PipelineStage {
  id: PipelineStageId;
  code: string;
  label: string;
  description: string;
  status: PipelineStageStatus;
}
