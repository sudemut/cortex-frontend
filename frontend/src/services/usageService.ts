import { apiClient } from './api';

// Usage Types
export interface UsageLog {
  id: string;
  endpoint: string;
  method: string;
  status_code: number;
  response_time_ms: number;
  content_length: number;
  user_agent?: string;
  ip_address?: string;
  created_at: string;
  user_id?: string;
  api_key_id?: string;
}

export interface UsageStats {
  total_requests: number;
  avg_response_time_ms: number;
  total_tokens: number;
  error_rate: number;
  success_rate: number;
  requests_by_endpoint: Record<string, number>;
  requests_by_status: Record<string, number>;
  daily_stats: Array<{
    date: string;
    requests: number;
    errors: number;
    avg_response_time: number;
  }>;
}

export interface UsageFilters {
  start_date?: string;
  end_date?: string;
  endpoint?: string;
  status_code?: number;
  method?: string;
  page?: number;
  limit?: number;
}

// Usage Service
export const usageService = {
  // Get usage logs with pagination and filters
  async getUsageLogs(filters?: UsageFilters): Promise<any> { // Changed PaginatedResponse to any as PaginatedResponse is removed
    const response = await apiClient.get<UsageLog[]>('/api/v1/usage/logs', filters);
    return response;
  },

  // Get usage statistics
  async getUsageStats(filters?: {
    start_date?: string;
    end_date?: string;
    endpoint?: string;
  }): Promise<UsageStats> {
    try {
      const response = await apiClient.get<UsageStats>('/api/v1/usage/stats', filters);
      return response.data!;
    } catch (error) {
      // Fallback to mock data
      return getMockUsageStats();
    }
  },

  // Get real-time usage metrics
  async getRealTimeMetrics(): Promise<{
    current_requests_per_minute: number;
    avg_response_time_ms: number;
    error_rate: number;
    active_users: number;
  }> {
    try {
      const response = await apiClient.get<{
        current_requests_per_minute: number;
        avg_response_time_ms: number;
        error_rate: number;
        active_users: number;
      }>('/api/v1/usage/realtime');
      return response.data!;
    } catch (error) {
      return {
        current_requests_per_minute: 0,
        avg_response_time_ms: 0,
        error_rate: 0,
        active_users: 0
      };
    }
  },

  // Get endpoint-specific statistics
  async getEndpointStats(endpoint: string): Promise<any> {
    try {
      const response = await apiClient.get(`/api/v1/usage/endpoints/${endpoint}/stats`);
      return response.data;
    } catch (error) {
      return null;
    }
  },

  // Export usage logs
  async exportUsageLogs(filters?: UsageFilters, format: 'csv' | 'json' = 'csv'): Promise<string> {
    const response = await apiClient.get<string>('/api/v1/usage/export', {
      ...filters,
      format
    });
    return response.data!;
  },

  // Get available endpoints for filtering
  async getAvailableEndpoints(): Promise<string[]> {
    try {
      const response = await apiClient.get<string[]>('/api/v1/usage/endpoints');
      return response.data || [];
    } catch (error) {
      return [
        '/api/v1/query',
        '/api/v1/extract',
        '/api/v1/validate',
        '/api/v1/health'
      ];
    }
  }
};

// Mock data fallback
function getMockUsageStats(): UsageStats {
  return {
    total_requests: 15420,
    avg_response_time_ms: 245,
    total_tokens: 1250000,
    error_rate: 0.02,
    success_rate: 0.98,
    requests_by_endpoint: {
      '/api/v1/query': 8500,
      '/api/v1/extract': 4200,
      '/api/v1/validate': 2720
    },
    requests_by_status: {
      '200': 15112,
      '400': 154,
      '401': 77,
      '500': 77
    },
    daily_stats: [
      { date: '2024-01-01', requests: 512, errors: 10, avg_response_time: 230 },
      { date: '2024-01-02', requests: 498, errors: 8, avg_response_time: 245 },
      { date: '2024-01-03', requests: 523, errors: 12, avg_response_time: 260 },
      { date: '2024-01-04', requests: 487, errors: 6, avg_response_time: 235 },
      { date: '2024-01-05', requests: 501, errors: 9, avg_response_time: 250 }
    ]
  };
} 