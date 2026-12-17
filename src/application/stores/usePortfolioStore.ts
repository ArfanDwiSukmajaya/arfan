import { defineStore } from 'pinia';
import { ref } from 'vue';
import type {
  ContactPayload,
  Experience,
  Project,
  ProjectCategory,
} from '@/domain/entities/portfolio.entity';
import { fallbackExperiences, fallbackProjects } from '@/infrastructure/data/fallbackData';
import { ApiError } from '@/infrastructure/http/apiClient';
import { portfolioRepository } from '@/infrastructure/repositories/http-portfolio.repository';

export const usePortfolioStore = defineStore('portfolio', () => {
  const experiences = ref<Experience[]>([]);
  const projects = ref<Project[]>([]);
  const selectedCategory = ref<ProjectCategory>('ALL');

  const isLoadingExperiences = ref(false);
  const isLoadingProjects = ref(false);
  const isUsingFallback = ref(false);

  const isSubmittingContact = ref(false);
  const contactSuccess = ref<string | null>(null);
  const contactError = ref<string | null>(null);
  const contactFieldErrors = ref<Record<string, string[]>>({});

  async function fetchExperiences(): Promise<void> {
    isLoadingExperiences.value = true;
    try {
      const data = await portfolioRepository.getExperiences();
      experiences.value = data;
      isUsingFallback.value = false;
    } catch {
      experiences.value = fallbackExperiences;
      isUsingFallback.value = true;
    } finally {
      isLoadingExperiences.value = false;
    }
  }

  async function fetchProjects(category: ProjectCategory = selectedCategory.value): Promise<void> {
    selectedCategory.value = category;
    isLoadingProjects.value = true;
    try {
      const data = await portfolioRepository.getProjects(category);
      projects.value = data;
      isUsingFallback.value = false;
    } catch {
      projects.value =
        category === 'ALL'
          ? fallbackProjects
          : fallbackProjects.filter((project) => project.category === category);
      isUsingFallback.value = true;
    } finally {
      isLoadingProjects.value = false;
    }
  }

  async function submitContact(payload: ContactPayload): Promise<boolean> {
    isSubmittingContact.value = true;
    contactSuccess.value = null;
    contactError.value = null;
    contactFieldErrors.value = {};

    try {
      await portfolioRepository.submitContact(payload);
      contactSuccess.value =
        'Thank you! Your message has been sent. I will get back to you soon.';
      return true;
    } catch (error) {
      if (error instanceof ApiError) {
        contactError.value = error.message;
        contactFieldErrors.value = error.details ?? {};
      } else {
        contactError.value =
          'Unable to send your message right now. Please try again later or reach out via email.';
      }
      return false;
    } finally {
      isSubmittingContact.value = false;
    }
  }

  function resetContactFeedback(): void {
    contactSuccess.value = null;
    contactError.value = null;
    contactFieldErrors.value = {};
  }

  return {
    experiences,
    projects,
    selectedCategory,
    isLoadingExperiences,
    isLoadingProjects,
    isUsingFallback,
    isSubmittingContact,
    contactSuccess,
    contactError,
    contactFieldErrors,
    fetchExperiences,
    fetchProjects,
    submitContact,
    resetContactFeedback,
  };
});
