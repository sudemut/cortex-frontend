import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  TrendingUp, 
  Zap, 
  CheckCircle, 
  Key,
  Activity,
  Plus,
  BarChart3,
  Search,
  Copy,
  Check,
  Clock,
  RefreshCw,
  AlertCircle
} from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useQueryStore } from '@/stores/queryStore'
import { useDashboardStore } from '@/stores/dashboardStore'
import { useRealTimeDashboard } from '@/hooks/useRealTimeDashboard'
import { MetricCard } from '@/components/ui/MetricCard'
import toast from 'react-hot-toast'

// Component will use real data from store

const recentActivity = [
  { action: '/search used', time: '21s ago', type: 'success', badge: 'Success' },
  { action: 'New API key created', time: '2h ago', type: 'info', badge: 'Info' },
  { action: '/validate used', time: '5h ago', type: 'success', badge: 'Success' },
  { action: 'Invalid request', time: '5h ago', type: 'error', badge: 'Error' }
]

const quickActions = [
  { name: 'Create New API Key', icon: Plus, href: '/api-keys' },
  { name: 'View Usage Analytics', icon: BarChart3, href: '/usage-logs' }
]

const gettingStarted = [
  'Create API Key',
  'Make First API Call',
  'Setup Billing',
  'Configure Webhooks'
]

export function Dashboard() {
  const { user } = useAuthStore();
  const { history, getHistory } = useQueryStore();
  const { dashboardData, loading, error, fetchDashboardData, refreshStats } = useDashboardStore();
  const { 
    isConnected, 
    isRealtimeEnabled, 
    enableRealTime
  } = useRealTimeDashboard();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
    getHistory();
  }, [fetchDashboardData, getHistory]);

  // Subscribe to real-time updates
  useEffect(() => {
    if (user?.id && isConnected) {
      enableRealTime(user.id);
    }
  }, [user?.id, isConnected, enableRealTime]);

  const copyToClipboard = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      toast.success('Copied to clipboard!');
      setTimeout(() => setCopiedId(null), 2000);
    } catch (error) {
      toast.error('Failed to copy to clipboard');
    }
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  const handleQuickAction = (action: string) => {
    switch (action) {
      case 'Create New API Key':
        navigate('/api-keys');
        break;
      case 'View Usage Analytics':
        navigate('/usage-logs');
        break;
      default:
        console.warn('Unknown quick action:', action);
    }
  };

  const handleRefresh = () => {
    refreshStats();
    toast.success('Dashboard refreshed!');
  };

  // Create stats array from real data
  const stats = dashboardData ? [
    {
      name: 'Queries This Month',
      value: dashboardData.stats.queries_this_month.toLocaleString(),
      target: dashboardData.stats.queries_target.toLocaleString(),
      icon: TrendingUp,
      color: 'text-green-400',
      progress: (dashboardData.stats.queries_this_month / dashboardData.stats.queries_target) * 100
    },
    {
      name: 'Current Plan',
      value: dashboardData.stats.current_plan,
      detail: dashboardData.stats.plan_details,
      icon: Zap,
      color: 'text-blue-400'
    },
    {
      name: 'API Status',
      value: dashboardData.stats.api_status,
      detail: dashboardData.stats.status_details,
      icon: CheckCircle,
      color: 'text-green-400'
    },
    {
      name: 'Active Keys',
      value: dashboardData.stats.active_keys.toString(),
      detail: dashboardData.stats.keys_details,
      icon: Key,
      color: 'text-blue-400'
    }
  ] : [];

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'tr', name: 'Türkçe' },
    { code: 'es', name: 'Español' },
    { code: 'fr', name: 'Français' },
    { code: 'de', name: 'Deutsch' },
    { code: 'it', name: 'Italiano' },
    { code: 'pt', name: 'Português' },
    { code: 'ru', name: 'Русский' },
    { code: 'ja', name: '日本語' },
    { code: 'ko', name: '한국어' },
    { code: 'zh', name: '中文' },
    { code: 'ar', name: 'العربية' },
  ];
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">
            Welcome back, {user?.name || 'User'}
          </h1>
          <p className="text-gray-400 mt-2">
            Here's what's happening with your Cortex API today.
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={loading}
          className="btn-secondary flex items-center space-x-2"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Error State */}
      {error && (
        <div className="card border-red-500 bg-red-500/10">
          <div className="flex items-center space-x-3">
            <AlertCircle className="w-5 h-5 text-red-400" />
            <div>
              <h3 className="text-red-400 font-medium">Error Loading Dashboard</h3>
              <p className="text-red-300 text-sm">{error}</p>
            </div>
          </div>
        </div>
      )}

            {/* Stats Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="metric-card animate-pulse">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="h-4 bg-gray-600 rounded w-3/4 mb-2"></div>
                  <div className="h-8 bg-gray-600 rounded w-1/2 mb-2"></div>
                  <div className="h-3 bg-gray-600 rounded w-full"></div>
                </div>
                <div className="ml-4">
                  <div className="w-6 h-6 bg-gray-600 rounded"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => {
            const Icon = stat.icon
            return (
              <MetricCard
                key={stat.name}
                title={stat.name}
                value={stat.value}
                icon={<Icon className="w-6 h-6" />}
                change={stat.progress ? Math.round(stat.progress) : undefined}
              />
            )
          })}
        </div>
      )}

      {/* Real-time Status */}
      {isRealtimeEnabled && (
        <div className="card border-green-500 bg-green-500/10">
          <div className="flex items-center space-x-3">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-green-400 text-sm font-medium">Real-time updates enabled</span>
          </div>
        </div>
      )}

      {/* Recent Activity & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="card">
          <div className="flex items-center space-x-2 mb-4">
            <Activity className="w-5 h-5 text-blue-400" />
            <h3 className="text-lg font-semibold text-white">Recent Activity</h3>
          </div>
          <p className="text-sm text-gray-400 mb-4">
            Live updates from your API usage and account changes
          </p>
          <div className="space-y-3">
            {recentActivity.map((activity, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="text-white">{activity.action}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    activity.type === 'success' ? 'badge-success' :
                    activity.type === 'info' ? 'badge-info' :
                    activity.type === 'error' ? 'badge-error' :
                    'badge-warning'
                  }`}>
                    {activity.badge}
                  </span>
                  <span className="text-sm text-gray-400">{activity.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
          <div className="space-y-3">
            {quickActions.map((action) => {
              const Icon = action.icon
              return (
                <button
                  key={action.name}
                  onClick={() => handleQuickAction(action.name)}
                  className="w-full btn-primary flex items-center justify-center space-x-3 py-3"
                >
                  <Icon className="w-4 h-4" />
                  <span>{action.name}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Query History */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Search className="w-5 h-5 text-blue-400" />
            <h3 className="text-lg font-semibold text-white">Recent Queries</h3>
          </div>
          <a 
            href="/playground" 
            className="text-blue-400 hover:text-blue-300 text-sm transition-colors"
          >
            View All →
          </a>
        </div>
        
        {history.length === 0 ? (
          <div className="text-center py-8">
            <Search className="w-12 h-12 text-gray-500 mx-auto mb-3" />
            <p className="text-gray-400 mb-2">No queries yet</p>
            <p className="text-sm text-gray-500">Start by making your first query in the playground</p>
          </div>
        ) : (
          <div className="space-y-3">
            {history.slice(0, 5).map((item, index) => (
              <div 
                key={index} 
                className="p-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors cursor-pointer"
                onClick={() => window.location.href = '/playground'}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-white font-medium mb-1 line-clamp-1">{item.query}</p>
                    <div className="flex items-center space-x-4 text-sm text-gray-400 mb-2">
                      <span>Query</span>
                      <div className="flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>Processed</span>
                      </div>
                    </div>
                    {item.overall_summary && (
                      <p className="text-gray-300 text-sm line-clamp-2">
                        {item.overall_summary.substring(0, 120)}...
                      </p>
                    )}
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      copyToClipboard(item.query, String(index));
                    }}
                    className="p-2 text-gray-400 hover:text-white transition-colors ml-2 flex-shrink-0"
                  >
                    {copiedId === String(index) ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Getting Started */}
      <div className="card">
        <h3 className="text-lg font-semibold text-white mb-4">Getting Started</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {gettingStarted.map((item, index) => (
            <div key={index} className="flex items-center space-x-3">
              <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
              <span className="text-white">{item}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
} 