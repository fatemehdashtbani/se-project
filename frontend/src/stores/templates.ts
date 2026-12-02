/** Routine templates an administrator published for users (F-039, F-041). */

import { defineStore } from 'pinia';
import { apiRequest } from '@/shared/api/client';

/** One published template as `GET /api/v1/templates` returns it. */
export interface RoutineTemplate {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  duration_days: number | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

/** One template the signed-in user has activated. */
export interface TemplateAdoption {
  id: string;
  template_id: string | null;
  template_title: string;
  routine_id: string | null;
  created_at: string;
}

interface TemplateListResponse {
  items: RoutineTemplate[];
  total: number;
}

interface AdoptionListResponse {
  items: TemplateAdoption[];
  total: number;
}

export const useTemplateStore = defineStore('templates', {
  state: () => ({
    templates: [] as RoutineTemplate[],
    adoptions: [] as TemplateAdoption[],
    isLoading: false,
  }),

  getters: {
    /** Whether the current user already activated this template. */
    isAdopted: (state) => (templateId: string) =>
      state.adoptions.some((adoption) => adoption.template_id === templateId),
  },

  actions: {
    /** Load the published catalogue; drafts are filtered by the server. */
    async fetchPublished(): Promise<void> {
      this.isLoading = true;

      try {
        const response = await apiRequest<TemplateListResponse>('/api/v1/templates', {
          method: 'GET',
        });
        this.templates = response.items;
      } finally {
        this.isLoading = false;
      }
    },

    /** Load the templates this user has already activated. */
    async fetchAdoptions(): Promise<void> {
      this.isLoading = true;

      try {
        const response = await apiRequest<AdoptionListResponse>(
          '/api/v1/templates/adoptions',
          { method: 'GET' },
        );
        this.adoptions = response.items;
      } finally {
        this.isLoading = false;
      }
    },

    /** Activate a template (the server creates its routine once per user). */
    async adoptTemplate(templateId: string): Promise<void> {
      this.isLoading = true;

      try {
        await apiRequest<TemplateAdoption>(`/api/v1/templates/${templateId}/use`, {
          method: 'POST',
        });
        await this.fetchAdoptions();
      } finally {
        this.isLoading = false;
      }
    },
  },
});
