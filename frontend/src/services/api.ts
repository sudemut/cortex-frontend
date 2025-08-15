import axios, { AxiosInstance, AxiosResponse } from 'axios';
import toast from 'react-hot-toast';

// API Response Types
export interface APIResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> extends APIResponse<T[]> {
  pagination?: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

// API Error Types
export class APIError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string
  ) {
    super(message);
    this.name = 'APIError';
  }
}

// API Client Configuration
class APIClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor - Add auth token
    this.client.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor - Handle errors
    this.client.interceptors.response.use(
      (response: AxiosResponse) => {
        return response;
      },
      (error) => {
        if (error.response) {
          const { status, data } = error.response;
          
          // Handle specific error cases
          switch (status) {
            case 401:
              // Unauthorized - clear tokens but don't redirect
              localStorage.removeItem('access_token');
              localStorage.removeItem('refresh_token');
              break;
            case 403:
              toast.error('Access denied. Please check your permissions.');
              break;
            case 429:
              toast.error('Rate limit exceeded. Please try again later.');
              break;
            case 500:
              toast.error('Server error. Please try again later.');
              break;
            default:
              toast.error(data?.message || 'An error occurred');
          }
          
          throw new APIError(
            data?.message || 'An error occurred',
            status,
            data?.code
          );
        } else if (error.request) {
          // Network error
          toast.error('Network error. Please check your connection.');
          throw new APIError('Network error', 0);
        } else {
          // Other error
          toast.error('An unexpected error occurred');
          throw new APIError('Unexpected error', 0);
        }
      }
    );
  }

  // Generic request methods
  async get<T>(url: string, params?: any): Promise<APIResponse<T>> {
    const response = await this.client.get(url, { params });
    return response.data;
  }

  async post<T>(url: string, data?: any): Promise<APIResponse<T>> {
    const response = await this.client.post(url, data);
    return response.data;
  }

  async put<T>(url: string, data?: any): Promise<APIResponse<T>> {
    const response = await this.client.put(url, data);
    return response.data;
  }

  async delete<T>(url: string): Promise<APIResponse<T>> {
    const response = await this.client.delete(url);
    return response.data;
  }

  async patch<T>(url: string, data?: any): Promise<APIResponse<T>> {
    const response = await this.client.patch(url, data);
    return response.data;
  }
}

// Export singleton instance
export const apiClient = new APIClient();

// Health check
export const healthCheck = async (): Promise<boolean> => {
  try {
    const response = await apiClient.get('/health');
    return response.success;
  } catch (error) {
    return false;
  }
}; 