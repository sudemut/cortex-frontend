import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { toast } from 'react-hot-toast';

// Environment variables
const API_VERSION = import.meta.env.VITE_API_VERSION || 'v1';
const API_TIMEOUT = parseInt(import.meta.env.VITE_API_TIMEOUT || '60000'); // 60 saniye



// API Response interface
export interface ApiResponse<T = any> {
  status: 'success' | 'error';
  message?: string;
  data?: T;
  error_code?: string;
  error_type?: string;
  timestamp?: number;
  request_id?: string;
}

// Error types
export interface ApiError {
  status: 'error';
  message: string;
  error_code: string;
  error_type: string;
  details?: string;
  timestamp: number;
  request_id?: string;
}

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: `/api/${API_VERSION}`,  // Proxy kullanıyoruz
      timeout: API_TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        // Add API key if available (prioritize over JWT for extraction/query endpoints)
        const apiKey = this.getApiKey();
        if (apiKey) {
          config.headers['X-API-Key'] = apiKey;
          console.log('🔑 Using API key authentication:', apiKey.substring(0, 10) + '...');
        } else {
          // Add auth token if available (only if no API key)
          const token = this.getAuthToken();
          console.log('🔍 Debug - Token from localStorage:', token ? token.substring(0, 20) + '...' : 'null');
          
          if (token) {
            config.headers.Authorization = `Bearer ${token}`;
            console.log('🔐 Using JWT authentication');
            console.log('🔍 Debug - Authorization header:', config.headers.Authorization);
          } else {
            console.log('⚠️ No authentication found');
            // For API key endpoints, require authentication
            if (config.url?.includes('/auth/api-keys')) {
              console.warn('No authentication token found for API key request');
            }
          }
        }

        // Add request ID for tracking
        config.headers['X-Request-ID'] = this.generateRequestId();

        console.log('📤 Request headers:', config.headers);
        console.log('🔍 Debug - Request URL:', config.url);
        return config;
      },
      (error) => {
        console.error('Request interceptor error:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response: AxiosResponse<ApiResponse>) => {
        // Handle successful responses
        return response;
      },
      (error) => {
        // Handle errors
        this.handleApiError(error);
        return Promise.reject(error);
      }
    );
  }

  private handleApiError(error: any) {
    const { response, request, message } = error;

    if (response) {
      // Server responded with error status
      const { status, data } = response;
      
      // Check for maintenance mode
      if (status === 503 && data?.maintenance_mode) {
        // Redirect to maintenance page
        window.location.href = '/maintenance';
        return;
      }
      
      switch (status) {
        case 401:
          // Check if we're using API key authentication
          const apiKey = this.getApiKey();
          if (apiKey) {
            // API key authentication failed
            toast.error('Invalid API key. Please check your API key and try again.');
            // Don't redirect to login for API key authentication failures
          } else {
            // JWT authentication failed - redirect to login
            this.handleUnauthorized();
          }
          break;
        case 403:
          // Forbidden
          toast.error('Access denied. You do not have permission to perform this action.');
          break;
        case 404:
          // Not found
          toast.error('The requested resource was not found.');
          break;
        case 405:
          // Method not allowed
          toast.error('Method not allowed for this endpoint.');
          break;
        case 422:
          // Validation error
          const validationMessage = typeof data?.message === 'string' ? data.message : 'Validation failed. Please check your input.';
          toast.error(validationMessage);
          break;
        case 429:
          // Rate limit exceeded
          toast.error('Rate limit exceeded. Please try again later.');
          break;
        case 500:
          // Server error
          toast.error('Server error. Please try again later.');
          break;
        default:
          // Other errors
          const errorMessage = typeof data?.message === 'string' ? data.message : 'An unexpected error occurred.';
          toast.error(errorMessage);
      }
    } else if (request) {
      // Network error
      toast.error('Network error. Please check your connection.');
    } else {
      // Other error
      toast.error(message || 'An unexpected error occurred.');
    }
  }

  private handleUnauthorized() {
    // Clear auth data
    this.clearAuthData();
    
    // Don't redirect here - let the ProtectedRoute handle it
    // This prevents infinite redirects
  }

  private getAuthToken(): string | null {
    return localStorage.getItem('cortex_token');
  }

  private getApiKey(): string | null {
    return localStorage.getItem('cortex_api_key');
  }

  private clearAuthData() {
    localStorage.removeItem('cortex_token');
    localStorage.removeItem('cortex_user');
    localStorage.removeItem('cortex_api_key');
  }

  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Public methods
  public async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.client.get<ApiResponse<T>>(url, config);
    return response.data;
  }

  public async post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.client.post<ApiResponse<T>>(url, data, config);
    return response.data;
  }

  public async put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.client.put<ApiResponse<T>>(url, data, config);
    return response.data;
  }

  public async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.client.delete<ApiResponse<T>>(url, config);
    return response.data;
  }

  public async patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.client.patch<ApiResponse<T>>(url, data, config);
    return response.data;
  }

  // Health check
  public async healthCheck(): Promise<ApiResponse> {
    try {
      const response = await axios.get(`/health`, { timeout: 5000 });
      return response.data;
    } catch (error) {
      throw new Error('Backend is not available');
    }
  }
}

// Export singleton instance
export const apiClient = new ApiClient(); 