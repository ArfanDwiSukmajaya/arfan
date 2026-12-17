import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { HealthStatus } from '@/domain/entities/portfolio.entity';
import { portfolioRepository } from '@/infrastructure/repositories/http-portfolio.repository';

export const useHealthStore = defineStore('health', () => {
  const health = ref<HealthStatus>({
    status: 'offline',
    service: 'portfolio-be',
    uptimeSeconds: 0,
    timestamp: new Date().toISOString(),
    database: 'unknown',
  });
  const isChecking = ref(false);
  const lastCheckedAt = ref<string | null>(null);
  let pollIntervalId: number | null = null;

  async function checkHealth(): Promise<void> {
    isChecking.value = true;
    try {
      const result = await portfolioRepository.getHealth();
      health.value = result;
    } catch {
      health.value = {
        status: 'offline',
        service: 'portfolio-be',
        uptimeSeconds: 0,
        timestamp: new Date().toISOString(),
        database: 'disconnected',
      };
    } finally {
      lastCheckedAt.value = new Date().toLocaleTimeString();
      isChecking.value = false;
    }
  }

  function startPolling(intervalMs = 15000): void {
    if (pollIntervalId !== null) return;
    void checkHealth();
    pollIntervalId = window.setInterval(() => {
      void checkHealth();
    }, intervalMs);
  }

  function stopPolling(): void {
    if (pollIntervalId !== null) {
      window.clearInterval(pollIntervalId);
      pollIntervalId = null;
    }
  }

  return {
    health,
    isChecking,
    lastCheckedAt,
    checkHealth,
    startPolling,
    stopPolling,
  };
});
