import { apiClient } from './apiClient';
import { LoginCredentials, RegisterCredentials, AuthResponse, BackendAuthResponse } from '@/types/auth';

export const authService = {
  // Register user
  async register(credentials: RegisterCredentials): Promise<AuthResponse> {
    try {
      // Transform frontend format to backend format
      const backendCredentials = {
        email: credentials.email,
        password: credentials.password,
        full_name: credentials.name // Map 'name' to 'full_name'
        // Don't send username if not provided - let backend handle optional fields
      };
      
      console.log('Sending registration data:', backendCredentials);
      const response = await apiClient.post<BackendAuthResponse>('/auth/register', backendCredentials);
      
      if (response.status === 'success' && response.data) {
        // Store token and user data securely
        localStorage.setItem('cortex_token', response.data.tokens.access_token);
        localStorage.setItem('cortex_user', JSON.stringify(response.data.user));
        
        // Store API key if provided
        if (response.data.api_key) {
          localStorage.setItem('cortex_api_key', response.data.api_key);
        }
        
        // Transform to frontend format
        return {
          access_token: response.data.tokens.access_token,
          token_type: response.data.tokens.token_type,
          expires_in: response.data.tokens.expires_in,
          user: {
            id: response.data.user.id,
            email: response.data.user.email,
            name: response.data.user.full_name || response.data.user.username || '',
            role: response.data.user.is_admin ? 'admin' : 'user'
          },
          api_key: response.data.api_key,
          session_id: response.data.session_id
        };
      } else {
        throw new Error(response.message || 'Registration failed');
      }
    } catch (error: any) {
      throw new Error(error.message || 'Registration failed');
    }
  },

  // Login user
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<BackendAuthResponse>('/auth/login', credentials);
      
      if (response.status === 'success' && response.data) {
        // Transform to frontend format first
        const authResponse = {
          access_token: response.data.tokens.access_token,
          token_type: response.data.tokens.token_type,
          expires_in: response.data.tokens.expires_in,
          user: {
            id: response.data.user.id,
            email: response.data.user.email,
            name: response.data.user.full_name || response.data.user.username || '',
            role: response.data.user.is_admin ? 'admin' : 'user'
          },
          api_key: response.data.api_key,
          session_id: response.data.session_id
        };
        
        // Store in localStorage immediately
        localStorage.setItem('cortex_token', response.data.tokens.access_token);
        localStorage.setItem('cortex_user', JSON.stringify(response.data.user));
        if (response.data.api_key) {
          localStorage.setItem('cortex_api_key', response.data.api_key);
        }
        
        return authResponse;
      } else {
        throw new Error(response.message || 'Login failed');
      }
    } catch (error: any) {
      throw new Error(error.message || 'Login failed');
    }
  },

  // Logout user
  async logout(): Promise<void> {
    try {
      // Mock logout - no API call needed for demo
      console.log('User logged out successfully');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear local storage
      localStorage.removeItem('cortex_token');
      localStorage.removeItem('cortex_user');
      localStorage.removeItem('cortex_api_key');
    }
  },

  // Get current user
  async getCurrentUser() {
    try {
      const response = await apiClient.get('/auth/profile');
      
      if (response.status === 'success' && response.data) {
        // Transform backend user data to frontend format
        return {
          id: response.data.user.id,
          email: response.data.user.email,
          name: response.data.user.full_name || response.data.user.username || '',
          role: response.data.user.is_admin ? 'admin' : 'user'
        };
      } else {
        throw new Error(response.message || 'Failed to get user data');
      }
    } catch (error: any) {
      throw new Error(error.message || 'Failed to get user data');
    }
  },

  // Check if user is authenticated
  isAuthenticated(): boolean {
    const token = localStorage.getItem('cortex_token');
    return !!token;
  },

  // Get stored token
  getToken(): string | null {
    return localStorage.getItem('cortex_token');
  },

  // Get stored user
  getUser() {
    const userStr = localStorage.getItem('cortex_user');
    return userStr ? JSON.parse(userStr) : null;
  },

  // Refresh token
  async refreshToken(): Promise<boolean> {
    try {
      const refreshToken = localStorage.getItem('cortex_refresh_token');
      if (!refreshToken) {
        console.log('🔍 Debug - No refresh token found');
        return false;
      }

      const response = await apiClient.post('/auth/refresh', {
        refresh_token: refreshToken
      });

      if (response.status === 'success' && response.data) {
        // Update tokens
        localStorage.setItem('cortex_token', response.data.tokens.access_token);
        if (response.data.tokens.refresh_token) {
          localStorage.setItem('cortex_refresh_token', response.data.tokens.refresh_token);
        }
        console.log('🔍 Debug - Token refreshed successfully');
        return true;
      } else {
        console.log('🔍 Debug - Token refresh failed');
        return false;
      }
    } catch (error: any) {
      console.log('🔍 Debug - Token refresh error:', error.message);
      return false;
    }
  },

  // Check if token is expired
  isTokenExpired(): boolean {
    const token = localStorage.getItem('cortex_token');
    if (!token) return true;

    try {
      // Decode JWT token (without verification)
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Math.floor(Date.now() / 1000);
      const expirationTime = payload.exp;
      
      // Check if token expires in next 5 minutes
      return currentTime >= (expirationTime - 300);
    } catch (error) {
      console.log('🔍 Debug - Error parsing token:', error);
      return true;
    }
  },
}; 