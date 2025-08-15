export interface QueryRequest {
  query: string;
  max_results?: number;
  search_engines?: string[];
  source_types?: string[];
  scraping_method?: string;
  cache?: boolean;
  include_key_points?: boolean;
  include_citations?: boolean;
  timeout_seconds?: number;
  api_key_id?: string;  // ✅ FIX: Add API key ID field
}

export interface URLSummary {
  url: string;
  title: string;
  summary: string;
  content_length: number;
  confidence_score: number;
  key_points: string[];
  scraping_method: string;
  extraction_time_seconds: number;
}

export interface Source {
  title: string;
  url: string;
  snippet: string;
  rank: number;
  source_type: string;
  confidence: number;
}

export interface Citation {
  url: string;
  title: string;
  citation_text: string;
  confidence: number;
}

export interface QueryResponse {
  query: string;
  overall_summary: string;
  url_summaries: URLSummary[];
  sources: Source[];
  citations: Citation[];
  confidence_score: number;
  key_points: string[];
  verified_consistency: boolean;
  processing_time_ms: number;
  extracted_urls_count: number;
  search_results_count: number;
}

export interface Highlight {
  text: string;
  start: number;
  end: number;
  relevance: number;
}

export interface Language {
  code: string;
  name: string;
  flag?: string;
} 