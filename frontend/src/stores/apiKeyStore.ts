// src/stores/apiKeyStore.ts
import { create } from 'zustand';
import { apiKeyService, APIKey, CreateAPIKeyRequest, UpdateAPIKeyRequest, CreateAPIKeyResponse } from '@/services/apiKeyService';
import toast from 'react-hot-toast';

// ============================================================================
// STORE STATE INTERFACE
// ============================================================================

interface APIKeyStore {
  // State
  apiKeys: APIKey[];
  loading: boolean;
  error: string | null;
  creatingKey: boolean;
  deletingKeys: Set<string>; // Track which keys are being deleted
  updatingKeys: Set<string>; // Track which keys are being updated
  usageStats: Record<string, any>; // Cache usage stats by key ID
  loadingUsage: Set<string>; // Track which keys are loading usage stats

  // Actions
  fetchAPIKeys: () => Promise<void>;
  createAPIKey: (request: CreateAPIKeyRequest) => Promise<CreateAPIKeyResponse | null>;
  updateAPIKey: (keyId: string, updates: UpdateAPIKeyRequest) => Promise<APIKey | null>;
  deleteAPIKey: (keyId: string) => Promise<boolean>;
  toggleAPIKeyStatus: (keyId: string) => Promise<boolean>;
  fetchUsageStats: (keyId: string, _days?: number) => Promise<any | null>;
  clearError: () => void;
  clearUsageStats: (keyId?: string) => void;
  
  // Utility actions
  copyAPIKey: (text: string) => Promise<boolean>;
  regenerateAPIKey: (keyId: string) => Promise<{ api_key: string; api_key_prefix: string } | null>;
  getAPIKeyFull: (keyId: string) => Promise<{ api_key: string; api_key_prefix: string } | null>;
  
  // API Key selection
  getMostRecentAPIKey: () => APIKey | null;
  getAPIKeyById: (id: string) => APIKey | null;
}

// ============================================================================
// ZUSTAND STORE
// ============================================================================

export const useAPIKeyStore = create<APIKeyStore>((set, get) => ({
  // Initial State
  apiKeys: [],
  loading: false,
  error: null,
  creatingKey: false,
  deletingKeys: new Set(),
  updatingKeys: new Set(),
  usageStats: {},
  loadingUsage: new Set(),

  // ============================================================================
  // FETCH API KEYS
  // ============================================================================
  fetchAPIKeys: async () => {
    // Check authentication
    const token = localStorage.getItem('cortex_token');
    if (!token) {
      set({ 
        loading: false, 
        error: 'Authentication required',
        apiKeys: [] 
      });
      return;
    }

    set({ loading: true, error: null });

    try {
      const response = await apiKeyService.getAPIKeys();
      console.log('API Keys response:', response);
      const apiKeys = response.data || [];
      
      set({ 
        apiKeys,
        loading: false,
        error: null 
      });

      console.log(`✅ Fetched ${apiKeys.length} API keys`);
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to fetch API keys';
      
      set({ 
        loading: false, 
        error: errorMessage,
        apiKeys: [] 
      });

      toast.error(errorMessage);
      console.error('❌ Fetch API keys error:', error);
    }
  },

  // ============================================================================
  // GET MOST RECENT API KEY
  // ============================================================================
  getMostRecentAPIKey: () => {
    const { apiKeys } = get();
    if (apiKeys.length === 0) return null;
    
    // Sort by created_at in descending order and return the most recent active key
    const sortedKeys = apiKeys
      .filter(key => key.is_active)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    
    return sortedKeys.length > 0 ? sortedKeys[0] : null;
  },

  // ============================================================================
  // GET API KEY BY ID
  // ============================================================================
  getAPIKeyById: (id: string) => {
    const { apiKeys } = get();
    return apiKeys.find(key => key.id === id) || null;
  },

  // ============================================================================
  // CREATE API KEY
  // ============================================================================
  createAPIKey: async (request: CreateAPIKeyRequest): Promise<CreateAPIKeyResponse | null> => {
    // Check authentication
    const token = localStorage.getItem('cortex_token');
    if (!token) {
      set({ 
        creatingKey: false, 
        error: 'Authentication required' 
      });
      return null;
    }

    set({ creatingKey: true, error: null });

    try {
      // Validate request
      if (!request.name?.trim()) {
        throw new Error('API key name is required');
      }

      console.log('Creating API key with request:', request);
      const response = await apiKeyService.createAPIKey(request);
      console.log('API key service response:', response);
      
      // Backend returns data.api_key structure - fix the parsing
      const apiKeyData = response.data?.api_key || response.api_key || response;
      console.log('API key data:', apiKeyData);
      console.log('Full response:', response);
      
      // Ensure we have valid data
      if (!apiKeyData || !(apiKeyData as any).id) {
        console.error('Invalid API key response structure:', response);
        throw new Error('Invalid response from server');
      }
      
      // Convert CreateAPIKeyResponse to APIKey format for the list
      const apiKey: APIKey = {
        id: (apiKeyData as any).id,
        name: (apiKeyData as any).name || '',
        key_prefix: (apiKeyData as any).key_prefix || '',
        permissions: Array.isArray((apiKeyData as any).permissions) 
          ? (apiKeyData as any).permissions 
          : Object.keys((apiKeyData as any).permissions || {}),
        is_active: (apiKeyData as any).is_active ?? true,
        usage_count: (apiKeyData as any).usage_count || 0,
        created_at: (apiKeyData as any).created_at || new Date().toISOString(),
        updated_at: (apiKeyData as any).updated_at || (apiKeyData as any).created_at || new Date().toISOString(),
        expires_at: (apiKeyData as any).expires_at,
        rate_limit_override: (apiKeyData as any).rate_limit_override,
        last_used: (apiKeyData as any).last_used
      };
      
      // Add to the beginning of the list
      const currentKeys = get().apiKeys;
      set({ 
        apiKeys: [apiKey, ...currentKeys],
        creatingKey: false,
        error: null 
      });

      toast.success(`API key "${request.name}" created successfully!`);
      console.log('✅ Created new API key:', apiKey.id);
      
      return response;
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to create API key';
      
      set({ 
        creatingKey: false, 
        error: errorMessage 
      });

      toast.error(errorMessage);
      console.error('❌ Create API key error:', error);
      return null;
    }
  },

  // ============================================================================
  // UPDATE API KEY
  // ============================================================================
  updateAPIKey: async (keyId: string, updates: UpdateAPIKeyRequest): Promise<APIKey | null> => {
    const { updatingKeys } = get();
    const newUpdatingKeys = new Set(updatingKeys);
    newUpdatingKeys.add(keyId);
    
    set({ updatingKeys: newUpdatingKeys, error: null });

    try {
      console.log('Updating API key:', keyId, 'with updates:', updates);
      const updatedKey = await apiKeyService.updateAPIKey(keyId, updates);
      console.log('Updated API key response:', updatedKey);
      
      // Update the key in the list
      const currentKeys = get().apiKeys;
      const updatedKeys = currentKeys.map(key => 
        key.id === keyId ? updatedKey : key
      );
      
      set({ 
        apiKeys: updatedKeys,
        updatingKeys: new Set([...updatingKeys].filter(id => id !== keyId)),
        error: null 
      });

      toast.success(`API key "${updatedKey.name}" updated successfully!`);
      console.log('✅ Updated API key:', keyId);
      
      return updatedKey;
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to update API key';
      
      set({ 
        updatingKeys: new Set([...updatingKeys].filter(id => id !== keyId)),
        error: errorMessage 
      });

      toast.error(errorMessage);
      console.error('❌ Update API key error:', error);
      return null;
    }
  },

  // ============================================================================
  // DELETE API KEY
  // ============================================================================
  deleteAPIKey: async (keyId: string): Promise<boolean> => {
    const { deletingKeys } = get();
    const newDeletingKeys = new Set(deletingKeys);
    newDeletingKeys.add(keyId);
    
    set({ deletingKeys: newDeletingKeys, error: null });

    try {
      const success = await apiKeyService.deleteAPIKey(keyId);
      
      if (success) {
        // Remove from the list
        const currentKeys = get().apiKeys;
        const remainingKeys = currentKeys.filter(key => key.id !== keyId);
        
        // Remove from usage stats
        const currentUsageStats = get().usageStats;
        const { [keyId]: deletedStats, ...remainingStats } = currentUsageStats;
        
        set({ 
          apiKeys: remainingKeys,
          deletingKeys: new Set([...deletingKeys].filter(id => id !== keyId)),
          usageStats: remainingStats,
          error: null 
        });

        toast.success('API key deleted successfully!');
        console.log('✅ API key deleted:', keyId);

        return true;
      } else {
        throw new Error('Failed to delete API key');
      }
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to delete API key';
      
      set({ 
        deletingKeys: new Set([...deletingKeys].filter(id => id !== keyId)),
        error: errorMessage 
      });

      toast.error(errorMessage);
      console.error('❌ Delete API key error:', error);
      return false;
    }
  },

  // ============================================================================
  // TOGGLE API KEY STATUS
  // ============================================================================
  toggleAPIKeyStatus: async (keyId: string): Promise<boolean> => {
    console.log('Toggling API key status for ID:', keyId);
    
    const currentKey = get().apiKeys.find(key => key.id === keyId);
    if (!currentKey) {
      console.error('API key not found for ID:', keyId);
      console.log('Available API keys:', get().apiKeys.map(k => ({ id: k.id, name: k.name })));
      toast.error('API key not found');
      return false;
    }

    const newStatus = !currentKey.is_active;
    console.log('Current status:', currentKey.is_active, 'New status:', newStatus);
    
    const result = await get().updateAPIKey(keyId, { is_active: newStatus });
    
    if (result) {
      const statusText = newStatus ? 'activated' : 'deactivated';
      toast.success(`API key "${result.name}" ${statusText}!`);
      console.log('✅ API key status toggled successfully');
    } else {
      console.error('Failed to toggle API key status');
    }

    return result !== null;
  },

  // ============================================================================
  // FETCH USAGE STATISTICS
  // ============================================================================
  fetchUsageStats: async (keyId: string, days: number = 30): Promise<any | null> => {
    const { loadingUsage } = get();
    set({ 
      loadingUsage: new Set([...loadingUsage, keyId]),
      error: null 
    });

    try {
      console.log(`🔍 Debug - Fetching usage stats for key ${keyId} with ${days} days`);
      // Use getAPIKeyStats with days parameter
      const usageStats = await apiKeyService.getAPIKeyStats(keyId, days);
      
      const newLoadingUsage = new Set(loadingUsage);
      newLoadingUsage.delete(keyId);
      
      const currentUsageStats = get().usageStats;
      
      set({ 
        usageStats: {
          ...currentUsageStats,
          [keyId]: usageStats
        },
        loadingUsage: newLoadingUsage,
        error: null 
      });

      console.log(`✅ Fetched usage stats for API key: ${keyId}`, usageStats);
      return usageStats;
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to fetch usage statistics';
      
      const newLoadingUsage = new Set(loadingUsage);
      newLoadingUsage.delete(keyId);
      
      set({ 
        loadingUsage: newLoadingUsage,
        error: errorMessage 
      });

      toast.error(errorMessage);
      console.error('❌ Fetch usage stats error:', error);
      return null;
    }
  },

  // ============================================================================
  // COPY API KEY
  // ============================================================================
  copyAPIKey: async (text: string): Promise<boolean> => {
    try {
      // Use native clipboard API instead of service method
      await navigator.clipboard.writeText(text);
      toast.success('API key copied to clipboard!');
      return true;
    } catch (error: any) {
      toast.error('Failed to copy to clipboard');
      return false;
    }
  },

  // ============================================================================
  // REGENERATE API KEY
  // ============================================================================
  regenerateAPIKey: async (keyId: string): Promise<{ api_key: string; api_key_prefix: string } | null> => {
    try {
      const response = await apiKeyService.regenerateAPIKey(keyId);
      
      // Backend'den gelen response'u parse et - fix the parsing
      const apiKeyData = response.data?.api_key || response.api_key || response;
      const fullKey = (apiKeyData as any).full_key;
      const keyPrefix = (apiKeyData as any).key_prefix;
      
      console.log('Regenerate response:', response);
      console.log('API key data:', apiKeyData);
      console.log('Full key:', fullKey);
      console.log('Key prefix:', keyPrefix);
      
      if (fullKey && keyPrefix) {
        toast.success('API key regenerated successfully!');
        return { api_key: fullKey, api_key_prefix: keyPrefix };
      } else {
        console.error('Missing full_key or key_prefix in response');
        console.error('Response structure:', response);
        toast.error('Failed to get API key from response');
        return null;
      }
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to regenerate API key';
      toast.error(errorMessage);
      return null;
    }
  },

  // ============================================================================
  // GET API KEY FULL VALUE
  // ============================================================================
  getAPIKeyFull: async (keyId: string): Promise<{ api_key: string; api_key_prefix: string } | null> => {
    try {
      const response = await apiKeyService.getAPIKeyFull(keyId);
      
      // Backend'den gelen response'u parse et
      const apiKeyData = response.data?.api_key || response.api_key || response;
      const fullKey = (apiKeyData as any).full_key;
      const keyPrefix = (apiKeyData as any).key_prefix;
      
      console.log('Get full key response:', response);
      console.log('API key data:', apiKeyData);
      console.log('Full key:', fullKey);
      console.log('Key prefix:', keyPrefix);
      
      if (fullKey && keyPrefix) {
        return { api_key: fullKey, api_key_prefix: keyPrefix };
      } else {
        console.error('Missing full_key or key_prefix in response');
        console.error('Response structure:', response);
        return null;
      }
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to get API key full value';
      console.error('Get full key error:', error);
      return null;
    }
  },

  // ============================================================================
  // UTILITY ACTIONS
  // ============================================================================
  clearError: () => {
    set({ error: null });
  },

  clearUsageStats: (keyId?: string) => {
    if (keyId) {
      const currentUsageStats = get().usageStats;
      const { [keyId]: removed, ...remainingStats } = currentUsageStats;
      set({ usageStats: remainingStats });
    } else {
      set({ usageStats: {} });
    }
  },
}));

// ============================================================================
// CUSTOM HOOKS FOR COMMON OPERATIONS
// ============================================================================

/**
 * Hook for managing API key operations with loading states
 */
export const useAPIKeyOperations = () => {
  const { 
    apiKeys, 
    loading, 
    error, 
    creatingKey, 
    deletingKeys, 
    updatingKeys,
    usageStats,
    loadingUsage,
    fetchAPIKeys, 
    createAPIKey, 
    updateAPIKey, 
    deleteAPIKey, 
    toggleAPIKeyStatus,
    fetchUsageStats,
    clearError, 
    clearUsageStats,
    getAPIKeyFull,
    getMostRecentAPIKey,
    getAPIKeyById
  } = useAPIKeyStore();

  // Utility functions
  const copyToClipboard = async (text: string): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('API key copied to clipboard!');
      return true;
    } catch (error) {
      toast.error('Failed to copy to clipboard');
      return false;
    }
  };

  const regenerateAPIKey = async (keyId: string): Promise<{ api_key: string; api_key_prefix: string } | null> => {
    try {
      const response = await apiKeyService.regenerateAPIKey(keyId);
      
      // Backend'den gelen response'u parse et - fix the parsing
      const apiKeyData = response.data?.api_key || response.api_key || response;
      const fullKey = (apiKeyData as any).full_key;
      const keyPrefix = (apiKeyData as any).key_prefix;
      
      console.log('Regenerate response:', response);
      console.log('API key data:', apiKeyData);
      console.log('Full key:', fullKey);
      console.log('Key prefix:', keyPrefix);
      
      if (fullKey && keyPrefix) {
        toast.success('API key regenerated successfully!');
        return { api_key: fullKey, api_key_prefix: keyPrefix };
      } else {
        console.error('Missing full_key or key_prefix in response');
        console.error('Response structure:', response);
        toast.error('Failed to get API key from response');
        return null;
      }
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to regenerate API key';
      toast.error(errorMessage);
      return null;
    }
  };

  const getAPIKeyUsage = async (keyId: string, _days: number = 30): Promise<any> => {
    return await fetchUsageStats(keyId, _days);
  };

  const getStatusText = (isActive: boolean): string => {
    return isActive ? 'Active' : 'Inactive';
  };

  const getStatusColor = (isActive: boolean): string => {
    return isActive ? 'text-green-400' : 'text-red-400';
  };

  const formatLastUsed = (lastUsed: string | null): string => {
    if (!lastUsed) return 'Never';
    const date = new Date(lastUsed);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatKeyForDisplay = (keyPrefix: string): string => {
    return `${keyPrefix}...`;
  };

  const isExpired = (expiresAt: string | null): boolean => {
    if (!expiresAt) return false;
    return new Date(expiresAt) < new Date();
  };

  const getTimeUntilExpiration = (expiresAt: string | null): string => {
    if (!expiresAt) return 'Never expires';
    const expirationDate = new Date(expiresAt);
    const now = new Date();
    const diffMs = expirationDate.getTime() - now.getTime();
    
    if (diffMs <= 0) return 'Expired';
    
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'Expires today';
    if (diffDays === 1) return 'Expires tomorrow';
    if (diffDays < 7) return `Expires in ${diffDays} days`;
    if (diffDays < 30) return `Expires in ${Math.floor(diffDays / 7)} weeks`;
    return `Expires in ${Math.floor(diffDays / 30)} months`;
  };

  return {
    // State
    apiKeys,
    loading,
    error,
    creatingKey,
    deletingKeys,
    updatingKeys,
    usageStats,
    loadingUsage,
    
    // Actions
    fetchAPIKeys,
    createAPIKey,
    updateAPIKey,
    deleteAPIKey,
    toggleAPIKeyStatus,
    fetchUsageStats,
    clearError,
    clearUsageStats,
    
    // Utility functions
    copyToClipboard,
    regenerateAPIKey,
    getAPIKeyFull,
    getAPIKeyUsage,
    getStatusText,
    getStatusColor,
    formatLastUsed,
    formatDate,
    formatKeyForDisplay,
    isExpired,
    getTimeUntilExpiration,
    
    // API Key selection
    getMostRecentAPIKey,
    getAPIKeyById
  };
};

/**
 * Hook specifically for usage statistics
 */
export const useAPIKeyUsage = (keyId: string) => {
  const { usageStats, loadingUsage, fetchUsageStats, clearUsageStats } = useAPIKeyStore();
  
  return {
    usageStats: usageStats[keyId] || null,
    loading: loadingUsage.has(keyId),
    fetchUsage: (days?: number) => fetchUsageStats(keyId, days),
    clearUsage: () => clearUsageStats(keyId),
  };
};

export default useAPIKeyStore;