import type {
  ContactMessageResponse,
  ContactPayload,
  Experience,
  HealthStatus,
  Project,
} from '../entities/portfolio.entity';

export interface PortfolioRepository {
  getHealth(): Promise<HealthStatus>;
  getExperiences(): Promise<Experience[]>;
  getProjects(category?: string): Promise<Project[]>;
  submitContact(payload: ContactPayload): Promise<ContactMessageResponse>;
}
