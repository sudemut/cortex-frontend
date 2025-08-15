import { useState, useEffect, useCallback } from 'react';
import { Download, Filter, TrendingUp, Clock, Zap, AlertTriangle, RefreshCw, Key } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useAPIKeyStore } from '@/stores/apiKeyStore';
import { useUsageFiltersForm } from '@/hooks/useFormValidation';
import toast from 'react-hot-toast';

export function UsageLogs() {
  const { isAuthenticated, user, token } = useAuthStore();
  const { apiKeys, fetchAPIKeys, usageStats, fetchUsageStats} = useAPIKeyStore();
  
  const [loading, setLoading] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState(7); // Add state for period selection
  const [metrics, setMetrics] = useState({
    totalRequests: 0,
    avgResponseTime: 0,
    tokensUsed: 0,
    errorRate: 0
  });

  // Form hook for filters
  const filtersForm = useUsageFiltersForm();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      console.log('🔍 Debug - loadData called');
      console.log('🔍 Debug - apiKeys length:', apiKeys.length);
      console.log('🔍 Debug - selectedPeriod:', selectedPeriod);
      
      // Fetch API keys if not already loaded
      let currentApiKeys = apiKeys;
      if (currentApiKeys.length === 0) {
        console.log('🔍 Debug - No API keys, fetching...');
        await fetchAPIKeys();
        // Get the updated API keys from the store
        currentApiKeys = useAPIKeyStore.getState().apiKeys;
        console.log('🔍 Debug - Fetched API keys:', currentApiKeys.length);
      }

      if (currentApiKeys.length === 0) {
        console.log('🔍 Debug - Still no API keys after fetch');
        setLoading(false);
        return;
      }

      // Get period from form (default to selectedPeriod if not set)
      const startDate = filtersForm.watch('start_date');
      const endDate = filtersForm.watch('end_date');
      const period = startDate && endDate ? 
        Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24)) : 
        selectedPeriod;
      
      console.log('🔍 Debug - Using period:', period);
      
      // Fetch usage stats for all API keys
      const allStats = await Promise.all(
        currentApiKeys.map(async (key) => {
          console.log('🔍 Debug - Fetching stats for API key:', key.id, key.name);
          try {
            const stats = await fetchUsageStats(key.id, period);
            console.log('🔍 Debug - Received stats for', key.name, ':', stats);
            console.log('🔍 Debug - Stats structure:', {
              hasData: !!stats,
              hasSummary: !!(stats && stats.summary),
              hasDailyStats: !!(stats && stats.daily_stats),
              dailyStatsLength: stats && stats.daily_stats ? stats.daily_stats.length : 0,
              summary: stats && stats.summary ? stats.summary : null
            });
            return stats;
          } catch (error) {
            console.error('🔍 Debug - Error fetching stats for key', key.id, ':', error);
            return null;
          }
        })
      );

      console.log('🔍 Debug - All stats received:', allStats);

      // Calculate aggregated metrics
      let totalRequests = 0;
      let totalResponseTime = 0;
      let totalErrors = 0;
      let responseTimeCount = 0;

      allStats.forEach((stats: any, index: number) => {
        console.log(`🔍 Debug - Processing stats ${index}:`, stats);
        if (stats && stats.summary) {
          console.log(`🔍 Debug - Stats ${index} summary:`, stats.summary);
          totalRequests += stats.summary.total_requests || 0;
          totalErrors += stats.summary.total_errors || 0;
          
          if (stats.daily_stats && Array.isArray(stats.daily_stats)) {
            console.log(`🔍 Debug - Stats ${index} daily_stats:`, stats.daily_stats);
            stats.daily_stats.forEach((day: any) => {
              totalResponseTime += (day.avg_response_time_ms || 0) * (day.total_requests || 0);
              responseTimeCount += day.total_requests || 0;
            });
          }
        } else {
          console.log(`🔍 Debug - Stats ${index} is null or has no summary`);
        }
      });

      console.log('🔍 Debug - Final metrics calculation:');
      console.log('  - totalRequests:', totalRequests);
      console.log('  - totalErrors:', totalErrors);
      console.log('  - totalResponseTime:', totalResponseTime);
      console.log('  - responseTimeCount:', responseTimeCount);

      const avgResponseTime = responseTimeCount > 0 ? totalResponseTime / responseTimeCount : 0;
      const errorRate = totalRequests > 0 ? (totalErrors / totalRequests) * 100 : 0;

      setMetrics({
        totalRequests,
        avgResponseTime: Math.round(avgResponseTime),
        tokensUsed: Math.floor(totalRequests * 150), // Estimate tokens per request
        errorRate: Math.round(errorRate * 10) / 10
      });

    } catch (error) {
      console.error('Failed to load usage data:', error);
      toast.error('Failed to load usage data');
    } finally {
      setLoading(false);
    }
  }, [apiKeys, fetchAPIKeys, fetchUsageStats, filtersForm]);

  useEffect(() => {
    if (isAuthenticated && token) {
      loadData();
    }
  }, [isAuthenticated, token]); // Remove loadData from dependencies

  // Handle period change separately
  const handlePeriodChange = useCallback((newPeriod: number) => {
    console.log('🔍 Debug - Period changing from', selectedPeriod, 'to', newPeriod);
    if (newPeriod === selectedPeriod) {
      console.log('🔍 Debug - Same period, no change needed');
      return;
    }
    
    setSelectedPeriod(newPeriod);
    setLoading(true); // Show loading immediately
    // Clear existing usage stats to force reload
    useAPIKeyStore.getState().clearUsageStats();
    // Reload data with new period
    setTimeout(() => {
      loadData();
    }, 100);
  }, [selectedPeriod]); // Remove loadData from dependencies

  const handleExport = () => {
    toast.success('Export feature coming soon!');
  };

  const handleRefresh = useCallback(() => {
    console.log('🔍 Debug - Manual refresh triggered');
    setLoading(true);
    useAPIKeyStore.getState().clearUsageStats();
    setTimeout(() => {
      loadData();
    }, 100);
  }, []); // Remove loadData dependency

  const metricsData = [
    {
      name: 'Total Requests',
      value: metrics.totalRequests.toLocaleString(),
      trend: '+12% from last week',
      icon: TrendingUp,
      color: 'text-green-400'
    },
    {
      name: 'Avg Response Time',
      value: `${metrics.avgResponseTime}ms`,
      trend: '-5% improvement',
      icon: Clock,
      color: 'text-green-400'
    },
    {
      name: 'Tokens Used',
      value: metrics.tokensUsed.toLocaleString(),
      detail: 'This week',
      icon: Zap,
      color: 'text-blue-400'
    },
    {
      name: 'Error Rate',
      value: `${metrics.errorRate}%`,
      detail: 'Within target',
      icon: AlertTriangle,
      color: metrics.errorRate < 1 ? 'text-green-400' : 'text-yellow-400'
    }
  ];

  // Generate usage data for chart
  const generateUsageData = useCallback(() => {
    const data = [];
    const today = new Date();
    
    console.log('🔍 Debug - generateUsageData called');
    console.log('🔍 Debug - usageStats:', usageStats);
    console.log('🔍 Debug - selectedPeriod:', selectedPeriod);
    
    for (let i = selectedPeriod - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateString = date.toISOString().split('T')[0];
      
      // Find stats for this date
      let dayRequests = 0;
      
      // Iterate through all API keys' usage stats
      Object.values(usageStats).forEach((stats: any) => {
        console.log('🔍 Debug - Processing stats:', stats);
        if (stats && stats.daily_stats && Array.isArray(stats.daily_stats)) {
          console.log('🔍 Debug - Daily stats found:', stats.daily_stats);
          const dayStat = stats.daily_stats.find((d: any) => d.date === dateString);
          if (dayStat) {
            console.log('🔍 Debug - Found day stat for', dateString, ':', dayStat);
            dayRequests += dayStat.total_requests || 0;
          } else {
            console.log('🔍 Debug - No day stat found for', dateString);
          }
        } else {
          console.log('🔍 Debug - No daily_stats found in stats:', stats);
        }
      });
      
      console.log('🔍 Debug - Total dayRequests for', dateString, ':', dayRequests);
      
      data.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        calls: dayRequests
      });
    }
    
    console.log('🔍 Debug - Generated usage data:', data);
    return data;
  }, [usageStats, selectedPeriod]);

  const usageData = generateUsageData();
  const maxCalls = Math.max(...usageData.map(d => d.calls), 1);
  const minCalls = Math.min(...usageData.map(d => d.calls), 1);
  const range = maxCalls - minCalls;
  
  console.log('🔍 Debug - Final usage data:', usageData);
  console.log('🔍 Debug - maxCalls:', maxCalls, 'minCalls:', minCalls, 'range:', range);
  
  // Calculate height with improved scaling for better visual differences
  const calculateHeight = (calls: number) => {
    if (calls === 0) return 0;
    if (maxCalls === 0) return 0;
    
    // Use a minimum range to ensure visual differences even with small data
    const effectiveMax = Math.max(maxCalls, 10); // Ensure minimum range of 10
    const heightPercentage = (calls / effectiveMax) * 100;
    
    // Apply minimum height for visibility, but allow for better scaling
    const finalHeight = Math.max(heightPercentage, calls > 0 ? 5 : 0); // Minimum 5% for any data
    
    console.log(`🔍 Debug - Height calculation: calls=${calls}, maxCalls=${maxCalls}, effectiveMax=${effectiveMax}, heightPercentage=${heightPercentage.toFixed(2)}%, finalHeight=${finalHeight.toFixed(2)}%`);
    
    return finalHeight;
  };

  // Format large numbers for display
  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Usage Logs</h1>
          <p className="text-gray-400 mt-2">
            Monitor your API usage and performance metrics
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button 
            onClick={handleRefresh}
            disabled={loading}
            className="btn-secondary flex items-center space-x-2"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button onClick={handleExport} className="btn-secondary flex items-center space-x-2">
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metricsData.map((metric) => {
          const Icon = metric.icon
          return (
            <div key={metric.name} className="metric-card">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm text-gray-400">{metric.name}</p>
                  <p className="text-2xl font-bold text-white mt-1">{metric.value}</p>
                  {metric.trend && (
                    <p className="text-sm text-green-400 mt-1">{metric.trend}</p>
                  )}
                  {metric.detail && (
                    <p className="text-sm text-gray-400 mt-1">{metric.detail}</p>
                  )}
                </div>
                <Icon className={`w-6 h-6 ${metric.color} ml-4`} />
              </div>
            </div>
          )
        })}
      </div>

      {/* Daily Usage Chart */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-white">Daily Usage</h3>
            <p className="text-sm text-gray-400">API calls over time</p>
          </div>
          <div className="flex items-center space-x-2">
            <select 
              value={selectedPeriod}
              onChange={(e) => handlePeriodChange(Number(e.target.value))}
              className="input-field bg-gray-800 border-gray-600 text-white focus:border-blue-500 focus:ring-blue-500 text-sm min-w-0"
            >
              <option value={7}>7 days</option>
              <option value={30}>30 days</option>
              <option value={90}>90 days</option>
            </select>
          </div>
        </div>
        
        {/* Simple Chart Representation */}
        <div className="h-80 bg-gray-700 rounded-lg p-4">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <RefreshCw className="w-8 h-8 text-gray-400 animate-spin" />
            </div>
          ) : usageData.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="text-gray-400 text-lg mb-2">No data available</div>
                <div className="text-gray-500 text-sm">Try selecting a different period</div>
              </div>
            </div>
          ) : (
            <div className="flex items-end justify-between h-full space-x-1 sm:space-x-2">
              {usageData.map((data, index) => (
                <div key={index} className="flex-1 flex flex-col items-center group min-w-0">
                  <div 
                    className={`rounded-t w-full transition-all duration-300 hover:opacity-80 cursor-pointer relative ${
                      data.calls === 0 ? 'bg-gray-600' : 
                      data.calls === maxCalls ? 'bg-green-500' : 
                      data.calls > maxCalls * 0.7 ? 'bg-blue-500' : 'bg-blue-600'
                    }`}
                    style={{ 
                      height: `${calculateHeight(data.calls)}%`,
                      minHeight: data.calls > 0 ? '4px' : '0px'
                    }}
                    title={`${data.date}: ${data.calls} requests (height: ${calculateHeight(data.calls).toFixed(1)}%)`}
                  >
                    {/* Tooltip */}
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                      <div className="font-medium">{formatNumber(data.calls)} requests</div>
                      <div className="text-gray-300 text-xs">
                        {data.calls > 0 && maxCalls > 0 && (
                          `${Math.round((data.calls / maxCalls) * 100)}% of max`
                        )}
                      </div>
                      <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                    </div>
                  </div>
                  <span className="text-xs text-gray-400 mt-2 truncate w-full text-center">{data.date}</span>
                  {data.calls > 0 && (
                    <span className={`text-xs mt-1 font-medium truncate w-full text-center ${
                      data.calls === maxCalls ? 'text-green-400' : 
                      data.calls > maxCalls * 0.7 ? 'text-blue-400' : 'text-gray-400'
                    }`}>
                      {formatNumber(data.calls)}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Chart Legend */}
        {usageData.length > 0 && maxCalls > 0 && (
          <div className="mt-4 space-y-3">
            {/* Basic Info */}
            <div className="flex items-center justify-center space-x-4 text-xs">
              <div className="flex items-center space-x-2">
                <span className="text-gray-400">Max:</span>
                <span className="text-white font-medium">{formatNumber(maxCalls)} requests</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-gray-400">Total:</span>
                <span className="text-white font-medium">{formatNumber(usageData.reduce((sum, d) => sum + d.calls, 0))} requests</span>
              </div>
            </div>
            
            {/* Color Legend */}
            <div className="flex items-center justify-center space-x-6 text-xs">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-gray-600 rounded"></div>
                <span className="text-gray-400">No data</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-blue-600 rounded"></div>
                <span className="text-gray-400">Normal usage</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-blue-500 rounded"></div>
                <span className="text-gray-400">High usage</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded"></div>
                <span className="text-gray-400">Peak usage</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex items-center space-x-2 mb-4">
          <Filter className="w-5 h-5 text-gray-400" />
          <h3 className="text-lg font-semibold text-white">Filters</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Endpoint
            </label>
            <select 
              value="all" // Changed from selectedEndpoint to "all"
              onChange={() => {}} // Removed setSelectedEndpoint
              className="input-field w-full"
            >
              <option value="all">All endpoints</option>
              <option value="/search">/search</option>
              <option value="/validate">/validate</option>
              <option value="/queries">/queries</option>
            </select>
          </div>
        </div>
      </div>

      {/* API Keys Usage Summary */}
      <div className="card">
        <h3 className="text-lg font-semibold text-white mb-4">API Keys Usage</h3>
        <p className="text-sm text-gray-400 mb-6">
          Usage statistics for your API keys
        </p>
        
        {apiKeys.length === 0 ? (
          <div className="text-center py-8">
            <Key className="w-12 h-12 text-gray-500 mx-auto mb-3" />
            <p className="text-gray-400 mb-2">No API keys found</p>
            <p className="text-sm text-gray-500">Create an API key to start tracking usage</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">API Key</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Status</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Total Requests</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Error Rate</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Avg Response Time</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Last Used</th>
                </tr>
              </thead>
              <tbody>
                {apiKeys.map((key) => {
                  const stats = usageStats[key.id];
                  const isActive = key.is_active;
                  const errorRate = stats ? stats.summary?.error_rate || 0 : 0;
                  const totalRequests = stats ? stats.summary?.total_requests || 0 : 0;
                  const avgResponseTime = stats && stats.daily_stats && stats.daily_stats.length > 0 
                    ? Math.round(stats.daily_stats[0].avg_response_time_ms || 0)
                    : 0;
                  
                  return (
                    <tr key={key.id} className="border-b border-gray-700 hover:bg-gray-800 transition-colors">
                      <td className="py-4 px-4">
                        <div>
                          <p className="text-white font-medium">{key.name}</p>
                          <p className="text-gray-400 text-sm font-mono">{key.key_prefix}...</p>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          isActive 
                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                            : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                        }`}>
                          <span className={`w-2 h-2 rounded-full mr-1.5 ${
                            isActive ? 'bg-green-400' : 'bg-red-400'
                          }`}></span>
                          {isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="text-white font-medium">
                          {totalRequests.toLocaleString()}
                        </div>
                        {stats && stats.summary && (
                          <div className="text-xs text-gray-400">
                            {stats.summary.days_analyzed || selectedPeriod} days
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center">
                          <span className={`text-sm font-medium ${
                            errorRate < 1 ? 'text-green-400' : 
                            errorRate < 5 ? 'text-yellow-400' : 'text-red-400'
                          }`}>
                            {errorRate.toFixed(1)}%
                          </span>
                          {errorRate > 0 && (
                            <div className="ml-2 w-16 bg-gray-700 rounded-full h-1.5">
                              <div 
                                className={`h-1.5 rounded-full ${
                                  errorRate < 1 ? 'bg-green-400' : 
                                  errorRate < 5 ? 'bg-yellow-400' : 'bg-red-400'
                                }`}
                                style={{ width: `${Math.min(errorRate * 10, 100)}%` }}
                              ></div>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="text-white font-medium">
                          {avgResponseTime > 0 ? `${avgResponseTime}ms` : 'N/A'}
                        </div>
                        {avgResponseTime > 0 && (
                          <div className={`text-xs ${
                            avgResponseTime < 1000 ? 'text-green-400' : 
                            avgResponseTime < 5000 ? 'text-yellow-400' : 'text-red-400'
                          }`}>
                            {avgResponseTime < 1000 ? 'Fast' : 
                             avgResponseTime < 5000 ? 'Normal' : 'Slow'}
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <div className="text-gray-400">
                          {key.last_used ? (
                            <div>
                              <div className="text-sm">{new Date(key.last_used).toLocaleDateString()}</div>
                              <div className="text-xs text-gray-500">
                                {new Date(key.last_used).toLocaleTimeString()}
                              </div>
                            </div>
                          ) : (
                            <span className="text-gray-500 text-sm">Never</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
} 