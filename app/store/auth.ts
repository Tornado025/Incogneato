import { create } from 'zustand';
import { createUser, getUserById } from '../db/users';
import { createHealthProfile } from '../db/healthProfile';
import { createPrivacySettings } from '../db/privacy';
import { upsertDailyGoals } from '../db/dailyGoals';

interface User {
  id: string;
}

interface HealthData {
  age: string;
  weight: string;
  height: string;
  sex: string;
  activityLevel: string;
  healthConditions: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  signUp: (healthData: HealthData, privacyMode: 'green' | 'yellow' | 'red') => Promise<void>;
  signIn: (userId: string) => Promise<void>;
  signOut: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,

  signUp: async (healthData: HealthData, privacyMode: 'green' | 'yellow' | 'red') => {
    set({ isLoading: true });
    try {
      // Generate UUID for user
      const userId = Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
      
      // Create user
      const user = await createUser(userId);
      if (!user) {
        throw new Error('Failed to create user');
      }
      
      // Create health profile
      await createHealthProfile(
        userId,
        healthData.age ? parseInt(healthData.age) : null,
        healthData.weight ? parseFloat(healthData.weight) : null,
        healthData.height ? parseFloat(healthData.height) : null,
        healthData.sex || null,
        healthData.activityLevel || null,
        healthData.healthConditions || null
      );
      
      // Create privacy settings
      await createPrivacySettings(userId, privacyMode);
      
      // Create default goals (general template)
      await upsertDailyGoals(userId, [
        { goal_type: 'calories', target_value: 2200, min_value: 1000, max_value: 4000, unit: 'kcal', template_name: 'general' },
        { goal_type: 'protein', target_value: 80, min_value: 50, max_value: 300, unit: 'g', template_name: 'general' },
        { goal_type: 'fats', target_value: 70, min_value: 20, max_value: 200, unit: 'g', template_name: 'general' },
        { goal_type: 'carbs', target_value: 275, min_value: 50, max_value: 500, unit: 'g', template_name: 'general' },
      ]);
      
      set({ user: { id: userId }, isAuthenticated: true, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  signIn: async (userId: string) => {
    set({ isLoading: true });
    try {
      const user = await getUserById(userId);
      
      if (!user) {
        throw new Error('User not found');
      }
      
      set({ user: { id: user.id }, isAuthenticated: true, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  signOut: () => {
    set({ user: null, isAuthenticated: false });
  },
}));

