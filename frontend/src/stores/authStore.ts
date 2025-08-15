import { create } from 'zustand';
import { AuthState, LoginCredentials, RegisterCredentials } from '@/types/auth';
import { authService } from '@/services/authService';

interface AuthStore extends AuthState {
  register: (credentials: RegisterCredentials) => Promise<void>;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  register: async (credentials: RegisterCredentials) => {
    set({ isLoading: true, error: null });
    
    try {
      const response = await authService.register(credentials);
      
      set({
        user: response.user,
        token: response.access_token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.message || 'Registration failed',
        isAuthenticated: false,
      });
      throw error;
    }
  },

  login: async (credentials: LoginCredentials) => {
    set({ isLoading: true, error: null });
    
    try {
      const response = await authService.login(credentials);
      
      // Store token and user data immediately
      localStorage.setItem('cortex_token', response.access_token);
      localStorage.setItem('cortex_user', JSON.stringify(response.user));
      if (response.api_key) {
        localStorage.setItem('cortex_api_key', response.api_key);
      }
      
      // Set authentication state
      set({
        user: response.user,
        token: response.access_token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
      
      // Redirect to intended page or dashboard
      const intendedPath = sessionStorage.getItem('intendedPath') || '/';
      sessionStorage.removeItem('intendedPath');
      // Use window.location.href for login redirect to ensure full page reload
      window.location.href = intendedPath;
      
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.message || 'Login failed',
        isAuthenticated: false,
      });
      throw error;
    }
  },

  logout: async () => {
    set({ isLoading: true });
    
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });
    }
  },

  checkAuth: async () => {
    set({ isLoading: true });
    
    const token = authService.getToken();
    const user = authService.getUser();
    
    console.log('🔍 Debug - checkAuth called');
    console.log('🔍 Debug - Token from localStorage:', token ? token.substring(0, 20) + '...' : 'null');
    console.log('🔍 Debug - User from localStorage:', user);
    
    if (token && user) {
      console.log('🔍 Debug - Token and user found, setting authenticated state');
      set({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
      });
      
      // Verify token with backend
      try {
        console.log('🔍 Debug - Calling getCurrentUser to verify token');
        const currentUser = await authService.getCurrentUser();
        console.log('🔍 Debug - getCurrentUser response:', currentUser);
        
        // Update user data if successful
        if (currentUser) {
          console.log('🔍 Debug - Token validation successful, updating user data');
          set({
            user: currentUser,
            token,
            isAuthenticated: true,
            isLoading: false,
          });
        }
      } catch (error: any) {
        console.warn('Token validation failed:', error);
        console.log('🔍 Debug - Token validation failed, clearing auth state');
        // Token is invalid, clear auth state
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        });
        // Clear localStorage as well
        localStorage.removeItem('cortex_token');
        localStorage.removeItem('cortex_user');
        localStorage.removeItem('cortex_api_key');
      }
    } else {
      console.log('🔍 Debug - No token or user found, setting unauthenticated state');
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  },

  clearError: () => {
    set({ error: null });
  },

  // Debug function to check localStorage
  debugAuthState: () => {
    const token = localStorage.getItem('cortex_token');
    const user = localStorage.getItem('cortex_user');
    const apiKey = localStorage.getItem('cortex_api_key');
    
    console.log('🔍 Debug - localStorage contents:');
    console.log('Token:', token ? token.substring(0, 20) + '...' : 'null');
    console.log('User:', user);
    console.log('API Key:', apiKey ? apiKey.substring(0, 10) + '...' : 'null');
    
    return { token: !!token, user: !!user, apiKey: !!apiKey };
  },
})); 