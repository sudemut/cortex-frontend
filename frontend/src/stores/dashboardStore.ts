import { create } from 'zustand';
import { dashboardService, DashboardData } from '@/services/dashboardService';

interface DashboardState {
  // Data
  dashboardData: DashboardData | null;
  loading: boolean;
  error: string | null;
  
  // Actions
  fetchDashboardData: () => Promise<void>;
  refreshStats: () => Promise<void>;
  clearError: () => void;
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
  // Initial state
  dashboardData: null,
  loading: false,
  error: null,

  // Actions
  fetchDashboardData: async () => {
    set({ loading: true, error: null });
    
    try {
      const data = await dashboardService.getDashboardData();
      set({ dashboardData: data, loading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch dashboard data',
        loading: false 
      });
    }
  },

  refreshStats: async () => {
    const { dashboardData } = get();
    if (!dashboardData) return;

    try {
      const newData = await dashboardService.getDashboardData();
      set({ dashboardData: newData });
    } catch (error) {
      // Silently fail for refresh operations
      console.error('Failed to refresh stats:', error);
    }
  },

  clearError: () => {
    set({ error: null });
  }
})); 