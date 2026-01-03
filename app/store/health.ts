import { create } from 'zustand';
import { getHealthProfile, updateHealthProfile as dbUpdateHealthProfile } from '../db/healthProfile';
import { getDailyGoals, upsertDailyGoals } from '../db/dailyGoals';
import { HealthProfile, DailyGoal } from '../db/types';

interface HealthState {
  healthProfile: HealthProfile | null;
  dailyGoals: DailyGoal[];
  isLoading: boolean;
  loadHealthProfile: (userId: string) => Promise<void>;
  updateHealthProfile: (userId: string, data: Partial<Omit<HealthProfile, 'id' | 'user_id' | 'created_at' | 'updated_at'>>) => Promise<void>;
  loadDailyGoals: (userId: string) => Promise<void>;
  updateDailyGoals: (userId: string, goals: {
    goal_type: 'calories' | 'protein' | 'carbs';
    target_value: number;
    min_value: number;
    max_value: number;
    unit: string;
    goal_direction: '>=' | '<=';
    template_name?: string | null;
  }[]) => Promise<void>;
}

export const useHealthStore = create<HealthState>((set, get) => ({
  healthProfile: null,
  dailyGoals: [],
  isLoading: false,

  loadHealthProfile: async (userId: string) => {
    set({ isLoading: true });
    try {
      const profile = await getHealthProfile(userId);
      set({ healthProfile: profile, isLoading: false });
    } catch (error) {
      console.error('Failed to load health profile:', error);
      set({ isLoading: false });
    }
  },

  updateHealthProfile: async (userId: string, data) => {
    set({ isLoading: true });
    try {
      const success = await dbUpdateHealthProfile(userId, data);
      if (success) {
        const profile = await getHealthProfile(userId);
        set({ healthProfile: profile, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      console.error('Failed to update health profile:', error);
      set({ isLoading: false });
    }
  },

  loadDailyGoals: async (userId: string) => {
    set({ isLoading: true });
    try {
      const goals = await getDailyGoals(userId);
      set({ dailyGoals: goals, isLoading: false });
    } catch (error) {
      console.error('Failed to load daily goals:', error);
      set({ isLoading: false });
    }
  },

  updateDailyGoals: async (userId, goals) => {
    set({ isLoading: true });
    try {
      const success = await upsertDailyGoals(userId, goals);
      if (success) {
        const updatedGoals = await getDailyGoals(userId);
        set({ dailyGoals: updatedGoals, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      console.error('Failed to update daily goals:', error);
      set({ isLoading: false });
    }
  },
}));
