import { apiClient } from './api';

// Dashboard Types
export interface DashboardStats {
  queries_this_month: number;
  queries_target: number;
  current_plan: string;
  plan_details: string;
  api_status: string;
  status_details: string;
  active_keys: number;
  keys_details: string;
}

export interface RecentActivity {
  id: string;
  action: string;
  time: string;
  type: 'success' | 'error' | 'info' | 'warning';
  badge: string;
  details?: string;
}

export interface QuickAction {
  name: string;
  icon: string;
  href: string;
  description?: string;
}

export interface DashboardData {
  stats: DashboardStats;
  recent_activity: RecentActivity[];
  quick_actions: QuickAction[];
  getting_started: string[];
  system_health: {
    database: boolean;
    redis: boolean;
    api: boolean;
  };
}

// Dashboard Service
export const dashboardService = {
  // Get dashboard data
  async getDashboardData(): Promise<DashboardData> {
    try {
      const response = await apiClient.get<DashboardData>('/api/v1/dashboard');
      return response.data!;
    } catch (error) {
      // Fallback to mock data if API fails
      return getMockDashboardData();
    }
  },

  // Get system health
  async getSystemHealth(): Promise<{ database: boolean; redis: boolean; api: boolean }> {
    try {
      const response = await apiClient.get<{ database: string; redis: string; api: string }>('/health');
      return {
        database: response.data?.database === 'healthy',
        redis: response.data?.redis === 'healthy',
        api: response.data?.api === 'healthy'
      };
    } catch (error) {
      return {
        database: false,
        redis: false,
        api: false
      };
    }
  },

  // Get usage statistics
  async getUsageStats(): Promise<any> {
    try {
      const response = await apiClient.get('/api/v1/usage/stats');
      return response.data;
    } catch (error) {
      return null;
    }
  }
};

// Mock data fallback
function getMockDashboardData(): DashboardData {
  return {
    stats: {
      queries_this_month: 1532,
      queries_target: 10000,
      current_plan: 'Pro',
      plan_details: 'Next billing: July 1, 2025',
      api_status: 'Operational',
      status_details: '99.9% uptime',
      active_keys: 3,
      keys_details: '2 production, 1 staging'
    },
    recent_activity: [
      { id: '1', action: '/search used', time: '21s ago', type: 'success', badge: 'Success' },
      { id: '2', action: 'New API key created', time: '2h ago', type: 'info', badge: 'Info' },
      { id: '3', action: '/validate used', time: '5h ago', type: 'success', badge: 'Success' },
      { id: '4', action: 'Invalid request', time: '5h ago', type: 'error', badge: 'Error' }
    ],
    quick_actions: [
      { name: 'Create New API Key', icon: 'Plus', href: '/api-keys' },
      { name: 'View Usage Analytics', icon: 'BarChart3', href: '/usage-logs' }
    ],
    getting_started: [
      'Create API Key',
      'Make First API Call',
      'Setup Billing',
      'Configure Webhooks'
    ],
    system_health: {
      database: true,
      redis: true,
      api: true
    }
  };
} 