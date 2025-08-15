// Natural Language Query Types

export interface NLQueryRequest {
  query: string;
  max_results?: number;
  timeout_seconds?: number;
  enable_caching?: boolean;
}

export interface Citation {
  text: string;
  source: string;
  confidence: number;
}

export interface SearchResult {
  title: string;
  snippet: string;
  url: string;
  citation: Citation;
}

export interface NLQueryResponse {
  query: string;
  results: SearchResult[];
  timestamp: string;
}

export interface ScraperInfo {
  description: string;
  use_cases: string[];
  complexity: string;
  fallback_to: string[];
}

export interface SupportedScrapersResponse {
  scrapers: {
    [key: string]: ScraperInfo;
  };
  total_count: number;
  fallback_strategy: string;
}

// Language options for the UI
export interface Language {
  code: string;
  name: string;
  flag: string;
}

export const LANGUAGES: Language[] = [
  { code: 'tr', name: 'Türkçe', flag: '🇹🇷' },
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'it', name: 'Italiano', flag: '🇮🇹' },
  { code: 'pt', name: 'Português', flag: '🇵🇹' },
  { code: 'ru', name: 'Русский', flag: '🇷🇺' },
  { code: 'ja', name: '日本語', flag: '🇯🇵' },
  { code: 'ko', name: '한국어', flag: '🇰🇷' },
  { code: 'zh', name: '中文', flag: '🇨🇳' },
  { code: 'ar', name: 'العربية', flag: '🇸🇦' },
];

// Confidence level helpers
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