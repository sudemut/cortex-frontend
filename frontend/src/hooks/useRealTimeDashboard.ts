import { useState, useEffect, useCallback } from 'react';
import { useRealTimeDashboard as useWebSocketDashboard } from './useWebSocket';

export interface DashboardMetrics {
  total_requests: number;
  successful_requests: number;
  failed_requests: number;
  average_response_time: number;
  active_api_keys: number;
  total_users: number;
  storage_used: number;
  storage_limit: number;
}

export interface UsageTrend {
  date: string;
  requests: number;
  errors: number;
  response_time: number;
}

export interface EndpointUsage {
  endpoint: string;
  requests: number;
  errors: number;
  avg_response_time: number;
}

export interface DashboardData {
  metrics: DashboardMetrics;
  usage_trends: UsageTrend[];
  endpoint_usage: EndpointUsage[];
  recent_activity: any[];
  alerts: any[];
}

export function useRealTimeDashboard() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const {
    isConnected,
    isRealtimeEnabled,
    dashboardUpdates,
    subscribeToUpdates,
    unsubscribeFromUpdates
  } = useWebSocketDashboard();

  // Handle real-time updates
  useEffect(() => {
    if (dashboardUpdates) {
      setDashboardData(prev => ({
        ...prev,
        ...dashboardUpdates
      }));
      setLastUpdated(new Date());
    }
  }, [dashboardUpdates]);

  // Fetch initial dashboard data
  const fetchDashboardData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/v1/dashboard', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch dashboard data');
      }

      const data = await response.json();
      setDashboardData(data.data || data); // Handle both direct data and wrapped response
      setLastUpdated(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Subscribe to real-time updates
  const enableRealTime = useCallback((userId: string) => {
    if (isConnected) {
      subscribeToUpdates(userId);
    }
  }, [isConnected, subscribeToUpdates]);

  // Unsubscribe from real-time updates
  const disableRealTime = useCallback(() => {
    unsubscribeFromUpdates();
  }, [unsubscribeFromUpdates]);

  // Get metrics with calculated percentages
  const getMetricsWithPercentages = useCallback(() => {
    if (!dashboardData?.metrics) return null;

    const { metrics } = dashboardData;
    const successRate = metrics.total_requests > 0 
      ? (metrics.successful_requests / metrics.total_requests) * 100 
      : 0;
    const errorRate = metrics.total_requests > 0 
      ? (metrics.failed_requests / metrics.total_requests) * 100 
      : 0;
    const storagePercentage = (metrics.storage_used / metrics.storage_limit) * 100;

    return {
      ...metrics,
      success_rate: successRate,
      error_rate: errorRate,
      storage_percentage: storagePercentage,
    };
  }, [dashboardData]);

  // Get usage trends for specific period
  const getUsageTrends = useCallback((days: number = 7) => {
    if (!dashboardData?.usage_trends) return [];

    const now = new Date();
    const cutoffDate = new Date(now.getTime() - (days * 24 * 60 * 60 * 1000));

    return dashboardData.usage_trends.filter(trend => 
      new Date(trend.date) >= cutoffDate
    );
  }, [dashboardData]);

  // Get top endpoints by usage
  const getTopEndpoints = useCallback((limit: number = 5) => {
    if (!dashboardData?.endpoint_usage) return [];

    return dashboardData.endpoint_usage
      .sort((a, b) => b.requests - a.requests)
      .slice(0, limit);
  }, [dashboardData]);

  // Get recent alerts
  const getRecentAlerts = useCallback((limit: number = 5) => {
    if (!dashboardData?.alerts) return [];

    return dashboardData.alerts
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, limit);
  }, [dashboardData]);

  // Refresh dashboard data
  const refreshData = useCallback(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Auto-refresh every 5 minutes
  useEffect(() => {
    const interval = setInterval(() => {
      if (!isRealtimeEnabled) {
        fetchDashboardData();
      }
    }, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [isRealtimeEnabled, fetchDashboardData]);

  // Initial data fetch
  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  return {
    // Data
    dashboardData,
    metrics: getMetricsWithPercentages(),
    usageTrends: getUsageTrends(),
    topEndpoints: getTopEndpoints(),
    recentAlerts: getRecentAlerts(),
    
    // State
    isLoading,
    error,
    lastUpdated,
    isConnected,
    isRealtimeEnabled,
    
    // Actions
    fetchDashboardData,
    refreshData,
    enableRealTime,
    disableRealTime,
    getUsageTrends,
    getTopEndpoints,
    getRecentAlerts,
  };
} 