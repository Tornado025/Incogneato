import { create } from 'zustand';
import { getBiomarkersByUser, createBiomarker as dbCreateBiomarker, deleteBiomarker as dbDeleteBiomarker } from '../db/biomarkers';
import { Biomarker } from '../db/types';

interface BiomarkerState {
  biomarkers: Biomarker[];
  isLoading: boolean;
  loadBiomarkers: (userId: string) => Promise<void>;
  addBiomarker: (biomarker: Omit<Biomarker, 'created_at'>) => Promise<void>;
  deleteBiomarker: (id: string, userId: string) => Promise<void>;
  getBiomarkersByType: (type: string) => Biomarker[];
}

export const useBiomarkerStore = create<BiomarkerState>((set, get) => ({
  biomarkers: [],
  isLoading: false,

  loadBiomarkers: async (userId: string) => {
    set({ isLoading: true });
    try {
      const biomarkers = await getBiomarkersByUser(userId);
      set({ biomarkers, isLoading: false });
    } catch (error) {
      console.error('Failed to load biomarkers:', error);
      set({ isLoading: false });
    }
  },

  addBiomarker: async (biomarker) => {
    try {
      // Optimistic update
      set(state => ({ biomarkers: [biomarker as Biomarker, ...state.biomarkers] }));
      
      const result = await dbCreateBiomarker(biomarker);
      if (result) {
        // Reload to get accurate data
        const biomarkers = await getBiomarkersByUser(biomarker.user_id);
        set({ biomarkers });
      }
    } catch (error) {
      console.error('Failed to add biomarker:', error);
      // Rollback
      set(state => ({ biomarkers: state.biomarkers.filter(b => b.id !== biomarker.id) }));
    }
  },

  deleteBiomarker: async (id, userId) => {
    try {
      // Optimistic update
      set(state => ({ biomarkers: state.biomarkers.filter(b => b.id !== id) }));
      
      const success = await dbDeleteBiomarker(id);
      if (!success) {
        // Rollback
        const biomarkers = await getBiomarkersByUser(userId);
        set({ biomarkers });
      }
    } catch (error) {
      console.error('Failed to delete biomarker:', error);
    }
  },

  getBiomarkersByType: (type: string) => {
    return get().biomarkers.filter(b => b.biomarker_type === type);
  },
}));
