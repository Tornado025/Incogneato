import { create } from 'zustand';
import { getPrivacySettings, updatePrivacySettings as dbUpdatePrivacySettings } from '../db/privacy';

interface PrivacyState {
  privacyMode: 'green' | 'yellow' | 'red';
  isLoading: boolean;
  loadPrivacySettings: (userId: string) => Promise<void>;
  updatePrivacyMode: (userId: string, mode: 'green' | 'yellow' | 'red') => Promise<void>;
}

export const usePrivacyStore = create<PrivacyState>((set) => ({
  privacyMode: 'green',
  isLoading: false,

  loadPrivacySettings: async (userId: string) => {
    set({ isLoading: true });
    try {
      const settings = await getPrivacySettings(userId);
      if (settings) {
        set({ privacyMode: settings.privacy_mode, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      console.error('Failed to load privacy settings:', error);
      set({ isLoading: false });
    }
  },

  updatePrivacyMode: async (userId: string, mode: 'green' | 'yellow' | 'red') => {
    set({ isLoading: true });
    try {
      // Optimistic update
      set({ privacyMode: mode });
      
      const success = await dbUpdatePrivacySettings(userId, mode);
      if (success) {
        set({ isLoading: false });
      } else {
        // Rollback
        const settings = await getPrivacySettings(userId);
        set({ privacyMode: settings?.privacy_mode || 'green', isLoading: false });
      }
    } catch (error) {
      console.error('Failed to update privacy mode:', error);
      set({ isLoading: false });
    }
  },
}));
