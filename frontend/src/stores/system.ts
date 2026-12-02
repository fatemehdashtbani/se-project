import { defineStore } from 'pinia';
import { apiRequest } from '@/shared/api/client';

export interface UserBroadcast {
  id: string;
  title: string;
  body: string;
  audience: string;
  created_at: string;
}

export interface UserPlan {
  id: string;
  code: 'free' | 'pro';
  name: string;
  description: string;
  price_monthly_toman: number;
  max_routines: number | null;
  mentor_access: boolean;
  is_active: boolean;
}

export interface PlansOverview {
  current_plan: UserPlan | null;
  active_routines_count: number;
  plans: UserPlan[];
}

const DISMISSED_KEY = 'routine-yar-dismissed-broadcasts';

function loadDismissedIds(): string[] {
  try {
    const raw = window.localStorage.getItem(DISMISSED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export const useSystemStore = defineStore('system', {
  state: () => ({
    broadcasts: [] as UserBroadcast[],
    dismissedIds: loadDismissedIds(),
    planOverview: null as PlansOverview | null,
    isLoading: false,
  }),

  getters: {
    visibleBroadcasts(state): UserBroadcast[] {
      const hidden = new Set(state.dismissedIds);
      return state.broadcasts.filter((item) => !hidden.has(item.id));
    },
  },

  actions: {
    async fetchBroadcasts(): Promise<void> {
      const response = await apiRequest<{ items: UserBroadcast[]; total: number }>(
        '/api/v1/broadcasts',
        { method: 'GET' },
      );
      this.broadcasts = response.items;
    },

    dismissBroadcast(id: string): void {
      if (this.dismissedIds.includes(id)) return;
      this.dismissedIds = [...this.dismissedIds, id];
      try {
        window.localStorage.setItem(DISMISSED_KEY, JSON.stringify(this.dismissedIds));
      } catch {
        // Ignore storage write failures in restricted environments.
      }
    },

    async fetchPlanOverview(): Promise<void> {
      this.planOverview = await apiRequest<PlansOverview>('/api/v1/plans', {
        method: 'GET',
      });
    },
  },
});
