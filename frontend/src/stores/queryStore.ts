import { create } from 'zustand';
import { QueryRequest, QueryResponse } from '@/types/query';
import { queryService } from '@/services/queryService';

interface QueryState {
  currentQuery: QueryResponse | null;
  history: QueryResponse[];
  isLoading: boolean;
  error: string | null;
  search: (request: QueryRequest) => Promise<void>;
  getHistory: () => Promise<void>;
  clearError: () => void;
  clearCurrentQuery: () => void;
}

export const useQueryStore = create<QueryState>((set) => ({
  currentQuery: null,
  history: [],
  isLoading: false,
  error: null,

  search: async (request: QueryRequest) => {
    set({ isLoading: true, error: null });
    
    try {
      const response = await queryService.search(request);
      
      set((state) => ({
        currentQuery: response,
        history: [response, ...state.history.slice(0, 9)], // Keep last 10 queries
        isLoading: false,
        error: null,
      }));
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.message || 'Search failed',
      });
      throw error;
    }
  },

  getHistory: async () => {
    set({ isLoading: true, error: null });
    
    try {
      const history = await queryService.getHistory();
      
      set({
        history,
        isLoading: false,
        error: null,
      });
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.message || 'Failed to fetch history',
      });
    }
  },

  clearError: () => {
    set({ error: null });
  },

  clearCurrentQuery: () => {
    set({ currentQuery: null });
  },
})); 