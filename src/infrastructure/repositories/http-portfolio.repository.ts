import type {
  ContactMessageResponse,
  ContactPayload,
  Experience,
  HealthStatus,
  Project,
} from '@/domain/entities/portfolio.entity';
import type { PortfolioRepository } from '@/domain/repositories/portfolio.repository';
import { apiRequest } from '../http/apiClient';

interface ApiCollectionResponse<T> {
  data: T[];
}

interface ApiItemResponse<T> {
  data: T;
}

export class HttpPortfolioRepository implements PortfolioRepository {
  async getHealth(): Promise<HealthStatus> {
    return apiRequest<HealthStatus>('/health', { method: 'GET' }, 3000);
  }

  async getExperiences(): Promise<Experience[]> {
    const response = await apiRequest<ApiCollectionResponse<Experience>>('/experiences', {
      method: 'GET',
    });
    return response.data;
  }

  async getProjects(category?: string): Promise<Project[]> {
    const query =
      category && category !== 'ALL' ? `?category=${encodeURIComponent(category)}` : '';
    const response = await apiRequest<ApiCollectionResponse<Project>>(`/projects${query}`, {
      method: 'GET',
    });
    return response.data;
  }

  async submitContact(payload: ContactPayload): Promise<ContactMessageResponse> {
    const response = await apiRequest<ApiItemResponse<ContactMessageResponse>>('/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return response.data;
  }
}

export const portfolioRepository = new HttpPortfolioRepository();
