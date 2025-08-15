// Cortex API Types for Query Mode and Extract Mode

// ============================================================================
// QUERY MODE TYPES
// ============================================================================

export interface CortexQueryRequest {
  query: string;
  max_results?: number;
  source_types?: string[];
  cache?: boolean;
  include_key_points?: boolean;
  include_citations?: boolean;
  timeout_seconds?: number;
}

export interface CortexQueryResult {
  query: string;
  summary: string;
  sources: Array<{
    title: string;
    url: string;
    snippet: string;
    rank: number;
    source_type: string;
    confidence: number;
  }>;
  citations: Array<{
    url: string;
    title: string;
    citation_text: string;
    confidence: number;
  }>;
  confidence_score: number;
  key_points: string[];
  verified_consistency: boolean;
  processing_time_ms: number;
  extracted_urls_count: number;
  search_results_count: number;
}

// ============================================================================
// EXTRACT MODE TYPES
// ============================================================================

export interface CortexExtractRequest {
  urls: string[];
  options: {
    method?: 'auto' | 'requests' | 'playwright' | 'selenium';
    include_metadata?: boolean;
    cache?: boolean;
  };
}

export interface CortexExtractResult {
  extracted_contents: Array<{
    url: string;
    title: string;
    content: string;
    metadata: {
      author?: string;
      published_date?: string;
      word_count?: number;
      language?: string;
      reading_time?: number;
    };
    scraping_method: string;
    confidence_score: number;
  }>;
  cache_hits: number;
  fresh_scrapes: number;
}

// ============================================================================
// API KEY TYPES
// ============================================================================

export interface APIKeyPermissions {
  read: boolean;
  write: boolean;
  admin?: boolean;
}

export interface APIKeyUsage {
  requests_today: number;
  requests_limit: number;
  cost_today: number;
  last_used?: string;
}

export interface APIKeyInfo {
  id: string;
  name: string;
  key_prefix: string;
  permissions: APIKeyPermissions;
  rate_limit_override?: number;
  is_active: boolean;
  is_deleted?: boolean;
  usage: APIKeyUsage;
  created_at: string;
  expires_at?: string;
}

// ============================================================================
// ANALYTICS TYPES
// ============================================================================

export interface UsageAnalytics {
  period: string;
  total_requests: number;
  successful_requests: number;
  failed_requests: number;
  average_response_time: number;
  total_cost: number;
  endpoint_breakdown: {
    [endpoint: string]: {
      requests: number;
      success_rate: number;
      average_time: number;
      cost: number;
    };
  };
}

export interface QueryHistoryItem {
  id: string;
  query_type: 'search' | 'extract';
  input_data: any;
  output_data: any;
  status: 'success' | 'error' | 'processing';
  execution_time_ms: number;
  cost_units: number;
  created_at: string;
}

// ============================================================================
// CACHE TYPES
// ============================================================================

export interface CacheStats {
  total_entries: number;
  cache_hits: number;
  cache_misses: number;
  hit_rate: number;
  total_size_mb: number;
  oldest_entry: string;
  newest_entry: string;
}

// ============================================================================
// COMMON TYPES
// ============================================================================

export type CortexMode = 'query' | 'extract';

export interface CortexResponse<T> {
  status: 'success' | 'error';
  data: T;
  message?: string;
  timestamp: string;
  request_id?: string;
}

// ============================================================================
// SETTINGS TYPES
// ============================================================================

export interface QuerySettings {
  maxResults: number;
  searchEngines: string[];
  sourceTypes: string[];
  cache: boolean;
  includeKeyPoints: boolean;
  includeCitations: boolean;
}

export interface ExtractSettings {
  method: 'auto' | 'requests' | 'playwright' | 'selenium';
  includeMetadata: boolean;
  cache: boolean;
}

// ============================================================================
// UTILITY TYPES
// ============================================================================

export const SEARCH_ENGINES = ['google', 'bing', 'duckduckgo'] as const;
export const SOURCE_TYPES = ['news', 'blog', 'academic', 'documentation', 'web'] as const;
export const SCRAPING_METHODS = ['auto', 'requests', 'playwright', 'selenium'] as const;

export const getConfidenceLevel = (confidence: number): 'high' | 'medium' | 'low' => {
  if (confidence >= 0.8) return 'high';
  if (confidence >= 0.6) return 'medium';
  return 'low';
};

export const getConfidenceColor = (confidence: number): string => {
  if (confidence >= 0.8) return 'text-green-500';
  if (confidence >= 0.6) return 'text-yellow-500';
  return 'text-red-500';
};

export const getConfidenceIcon = (confidence: number): string => {
  if (confidence >= 0.8) return 'check-circle';
  if (confidence >= 0.6) return 'clock';
  return 'alert-circle';
}; 