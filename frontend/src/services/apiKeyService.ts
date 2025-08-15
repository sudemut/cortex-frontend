// src/services/apiKeyService.ts
import { apiClient } from './apiClient';

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  success: boolean;
}

// API Key Types
export interface APIKey {
  id: string;
  name: string;
  key_value?: string;  // Full API key value (only included in list response)
  key_prefix: string;
  permissions: string[];
  rate_limit_override?: number;
  is_active: boolean;
  last_used?: string;
  usage_count: number;
  created_at: string;
  updated_at: string;
  expires_at?: string;
}

export interface CreateAPIKeyRequest {
  name: string;
  permissions?: { [key: string]: boolean };
  rate_limit_override?: number;
  expires_in_days?: number;
}

export interface CreateAPIKeyResponse {
  data?: {
    api_key: {
      id: string;
      name: string;
      full_key: string;
      key_prefix: string;
      permissions: { [key: string]: boolean };
      created_at: string;
      expires_at?: string;
      is_active: boolean;
      usage_count: number;
      updated_at?: string;
      rate_limit_override?: number;
      last_used?: string;
    };
  };
  api_key?: {
    id: string;
    name: string;
    full_key: string;
    key_prefix: string;
    permissions: { [key: string]: boolean };
    created_at: string;
    expires_at?: string;
    is_active: boolean;
    usage_count: number;
    updated_at?: string;
    rate_limit_override?: number;
    last_used?: string;
  };
  // Fallback fields for direct response
  id?: string;
  name?: string;
  full_key?: string;
  key_prefix?: string;
  permissions?: { [key: string]: boolean };
  created_at?: string;
  expires_at?: string;
  is_active?: boolean;
  usage_count?: number;
  updated_at?: string;
  rate_limit_override?: number;
  last_used?: string;
}

export interface UpdateAPIKeyRequest {
  name?: string;
  permissions?: { [key: string]: boolean };
  rate_limit_override?: number;
  is_active?: boolean;
  expires_in_days?: number;
}

// API Key Service
export const apiKeyService = {
  // Get all API keys
  async getAPIKeys(params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: 'active' | 'inactive';
  }): Promise<PaginatedResponse<APIKey>> {
    const response = await apiClient.get<any>('/auth/api-keys', { params });
    // Backend returns StandardAPIResponse with data.api_keys
    const responseData = response.data?.data || response.data;
    const apiKeys = responseData?.api_keys || [];
    
    // Transform permissions from object to array if needed
    const transformedKeys = apiKeys.map((key: any) => ({
      ...key,
      permissions: Array.isArray(key.permissions) 
        ? key.permissions 
        : Object.keys(key.permissions || {})
    }));
    
    return {
      data: transformedKeys,
      total: responseData?.total_count || 0,
      page: params?.page || 1,
      limit: params?.limit || 10,
      success: response.status === 'success'
    };
  },

  // Create new API key
  async createAPIKey(request: CreateAPIKeyRequest): Promise<CreateAPIKeyResponse> {
    console.log('API Key Service - Creating API key with request:', request);
    const response = await apiClient.post<CreateAPIKeyResponse>('/auth/api-keys', request);
    console.log('API Key Service - Response:', response);
    return response.data!;
  },

  // Update API key
  async updateAPIKey(id: string, request: UpdateAPIKeyRequest): Promise<APIKey> {
    console.log('API Key Service - Updating API key:', id, 'with request:', request);
    
    const response = await apiClient.put<any>(`/auth/api-keys/${id}`, request);
    console.log('API Key Service - Update response:', response);
    
    // Backend returns StandardAPIResponse with data.api_key
    const apiKeyData = response.data?.data?.api_key || response.data?.api_key || response.data;
    console.log('API Key Service - API key data:', apiKeyData);
    
    if (!apiKeyData || !apiKeyData.id) {
      console.error('Invalid API key response structure:', response);
      throw new Error('Invalid response from server');
    }
    
    // Convert to APIKey format
    return {
      id: apiKeyData.id,
      name: apiKeyData.name,
      key_prefix: apiKeyData.key_prefix,
      permissions: Array.isArray(apiKeyData.permissions) 
        ? apiKeyData.permissions 
        : Object.keys(apiKeyData.permissions || {}),
      is_active: apiKeyData.is_active,
      usage_count: apiKeyData.usage_count,
      created_at: apiKeyData.created_at,
      updated_at: apiKeyData.updated_at,
      expires_at: apiKeyData.expires_at,
      rate_limit_override: apiKeyData.rate_limit_override,
      last_used: apiKeyData.last_used
    };
  },

  // Delete API key
  async deleteAPIKey(id: string): Promise<boolean> {
    const response = await apiClient.delete(`/auth/api-keys/${id}`);
    return response.status === 'success';
  },

  // Regenerate API key
  async regenerateAPIKey(id: string): Promise<CreateAPIKeyResponse> {
    const response = await apiClient.post<CreateAPIKeyResponse>(`/auth/api-keys/${id}/regenerate`);
    return response.data!;
  },

  // Get API key usage stats
  async getAPIKeyStats(id: string, days: number = 30): Promise<any> {
    try {
      console.log(`🔍 Debug - API Key Service: Fetching stats for ${id} with ${days} days`);
      const response = await apiClient.get(`/auth/api-keys/${id}/usage?days=${days}`);
      
      // Backend returns StandardAPIResponse with data field
      const responseData = response.data?.data || response.data;
      
      console.log(`🔍 Debug - API Key Service: Received response for ${id}:`, responseData);
      return responseData;
    } catch (error: any) {
      console.error('API Key Stats Error:', error);
      console.error('Error response:', error.response?.data);
      
      // If it's a 500 error, return empty stats instead of throwing
      if (error.response?.status === 500) {
        console.warn('Server error for usage stats, returning empty data');
        return {
          api_key: { id, name: 'Unknown' },
          summary: {
            total_requests: 0,
            total_errors: 0,
            error_rate: 0,
            days_analyzed: days
          },
          daily_stats: []
        };
      }
      
      throw error;
    }
  },

  // Get API key full value (for display)
  async getAPIKeyFull(id: string): Promise<CreateAPIKeyResponse> {
    const response = await apiClient.get<any>(`/auth/api-keys/${id}/full`);
    return response.data!;
  },

  // Get API key permissions - removed as permissions are now hardcoded in frontend
  // async getAvailablePermissions(): Promise<string[]> {
  //   return [
  //     'read:queries',
  //     'write:queries',
  //     'read:extract',
  //     'write:extract',
  //     'read:analytics',
  //     'write:analytics',
  //     'admin:users',
  //     'admin:system'
  //   ];
  // }
};