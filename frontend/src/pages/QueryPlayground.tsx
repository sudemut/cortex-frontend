import { useState, useEffect } from 'react';
import { 
  Search, 
  Globe, 
  FileText, 
  CheckCircle, 
  AlertCircle,
  Copy,
  Download,
  Settings,
  History,
  BarChart3,
  Key
} from 'lucide-react';
import { useQueryStore } from '@/stores/queryStore';
import { useAPIKeyOperations } from '@/stores/apiKeyStore';
import { useQueryForm, useExtractForm } from '@/hooks/useFormValidation';
import { Input, Textarea, Checkbox } from '@/components/ui/Form';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import toast from 'react-hot-toast';
import { apiClient } from '@/services/apiClient';
import { CortexExtractResult } from '@/types/cortex';

interface QueryResult {
  query: string;
  overall_summary: string;  // Changed from summary to overall_summary
  url_summaries: Array<{    // Add URL summaries
    url: string;
    title: string;
    summary: string;
    content_length: number;
    confidence_score: number;
    key_points: string[];
    scraping_method: string;
    extraction_time_seconds: number;
  }>;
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



type Mode = 'query' | 'extract';

export function QueryPlayground() {
  const { history, getHistory } = useQueryStore();
  const { 
    apiKeys, 
    fetchAPIKeys, 
    getMostRecentAPIKey, 
    getAPIKeyFull 
  } = useAPIKeyOperations();
  
  const [mode, setMode] = useState<Mode>('query');
  const [loading, setLoading] = useState<boolean>(false);
  const [results, setResults] = useState<QueryResult | CortexExtractResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [selectedAPIKeyId, setSelectedAPIKeyId] = useState<string | null>(null);
  const [selectedAPIKeyValue, setSelectedAPIKeyValue] = useState<string | null>(null);
  
  // Form hooks
  const queryForm = useQueryForm();
  const extractForm = useExtractForm();
  


  useEffect(() => {
    getHistory();
    fetchAPIKeys();
  }, [getHistory, fetchAPIKeys]);

  // Set default API key to most recently created one
  useEffect(() => {
    if (apiKeys.length > 0 && !selectedAPIKeyId) {
      const mostRecentKey = getMostRecentAPIKey();
      if (mostRecentKey) {
        setSelectedAPIKeyId(mostRecentKey.id);
        // Use the key_value directly from the API key object
        if (mostRecentKey.key_value) {
          setSelectedAPIKeyValue(mostRecentKey.key_value);
          // Store in localStorage for API client
          localStorage.setItem('cortex_api_key', mostRecentKey.key_value);
        }
      }
    }
  }, [apiKeys, selectedAPIKeyId, getMostRecentAPIKey]);

  const handleSubmit = async (formData: any) => {
    if (mode === 'query' && !formData.query?.trim()) {
      toast.error('Please enter a query');
      return;
    }
    
    if (mode === 'extract' && (!formData.urls || formData.urls.length === 0)) {
      toast.error('Please enter at least one URL');
      return;
    }

    setLoading(true);
    setError(null);
    setResults(null);

    try {
      if (mode === 'query') {
        await submitQuery(formData);
      } else {
        await submitExtraction(formData);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      toast.error('Request failed');
    } finally {
      setLoading(false);
    }
  };

  const submitQuery = async (formData: any) => {
    // Ensure formData has all required fields
    const requestData = {
      query: formData.query,
      max_results: formData.max_results || 10,
      search_engines: formData.search_engines || ['google', 'bing'],
      source_types: formData.source_types || ['news', 'blog', 'academic'],
      scraping_method: formData.scraping_method || 'all',
      cache: formData.cache !== undefined ? formData.cache : true,
      include_key_points: formData.include_key_points !== undefined ? formData.include_key_points : true,
      include_citations: formData.include_citations !== undefined ? formData.include_citations : true,
      timeout_seconds: formData.timeout_seconds || 120,
      api_key_id: selectedAPIKeyId  // ✅ FIX: Add API key ID to request
    };

    console.log('Sending query request:', requestData);
    console.log('Request JSON:', JSON.stringify(requestData, null, 2));

    try {
      const response = await apiClient.post('/query', requestData);
      console.log('Query response data:', response);
      
      // Handle the new response structure
      if (response.status === 'success' && response.data) {
        setResults(response.data);
        toast.success('Query processed successfully!');
      } else {
        throw new Error(response.message || 'Query processing failed');
      }
    } catch (error: any) {
      console.error('Query error:', error);
      toast.error(error.message || 'Query processing failed');
    }
  };

  const submitExtraction = async (formData: any) => {
    // Transform formData to match ExtractRequest model for multiple URLs
    const urls = Array.isArray(formData.urls) ? formData.urls : [formData.urls].filter(Boolean);
    
    if (urls.length === 0) {
      toast.error('Please provide at least one URL');
      return;
    }
    
    // Use the /extract endpoint for multiple URLs
    const requestData = {
      urls: urls,
      method: formData.method || 'auto',
      include_metadata: formData.include_metadata !== undefined ? formData.include_metadata : true,
      cache: formData.cache !== undefined ? formData.cache : true,
      timeout_seconds: formData.timeout_seconds || 30
    };

    console.log('Sending multi-URL extraction request:', requestData);
    console.log('Request JSON:', JSON.stringify(requestData, null, 2));

    try {
      const response: any = await apiClient.post('/extract', requestData);
      console.log('Extraction response data:', response);
      console.log('Response data structure:', JSON.stringify(response, null, 2));
      
      // Handle the response structure - backend returns ExtractResponse directly
      if (response.status === 'success') {
        // Response is already in ExtractResponse format
        const extractResult = response;
        
        console.log('Extract result:', extractResult);
        setResults(extractResult);
        
        // Show success message with count
        const successCount = extractResult.extracted_contents?.length || 0;
        const totalCount = urls.length;
        toast.success(`Content extracted successfully from ${successCount}/${totalCount} URL(s)!`);
      } else {
        throw new Error(response.message || 'Content extraction failed');
      }
    } catch (error: any) {
      console.error('Extraction error:', error);
      toast.error(error.message || 'Content extraction failed');
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Copied to clipboard!');
    } catch (error) {
      toast.error('Failed to copy to clipboard');
    }
  };

  const exportResults = () => {
    if (!results) return;
    
    const dataStr = JSON.stringify(results, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cortex-${mode}-${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('Results exported successfully!');
  };

  const renderQueryResults = (results: QueryResult) => (
    <div className="space-y-6">
      {/* Summary */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4">AI Summary</h3>
        <p className="text-gray-300 leading-relaxed">{results.overall_summary}</p>
        <div className="flex items-center gap-4 mt-4 text-sm text-gray-400">
          <span>Confidence: {Math.round(results.confidence_score * 100)}%</span>
          <span>Processing Time: {results.processing_time_ms}ms</span>
          <span>Sources: {results.extracted_urls_count}</span>
        </div>
      </div>

      {/* Individual URL Summaries */}
      {results.url_summaries && results.url_summaries.length > 0 && (
        <div className="bg-gray-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Individual URL Summaries</h3>
          <div className="space-y-6">
            {results.url_summaries.map((urlSummary, index) => (
              <div key={index} className="border border-gray-700 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h4 className="text-white font-medium mb-1">
                      {urlSummary.title || 'Untitled'}
                    </h4>
                    <a 
                      href={urlSummary.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:text-blue-300 text-sm break-all"
                    >
                      {urlSummary.url}
                    </a>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <span>Confidence: {Math.round(urlSummary.confidence_score * 100)}%</span>
                    <span>•</span>
                    <span>{urlSummary.scraping_method}</span>
                    <span>•</span>
                    <span>{urlSummary.extraction_time_seconds.toFixed(1)}s</span>
                  </div>
                </div>
                
                <p className="text-gray-300 leading-relaxed mb-3">
                  {urlSummary.summary}
                </p>
                
                {urlSummary.key_points && urlSummary.key_points.length > 0 && (
                  <div className="mt-3">
                    <h5 className="text-sm font-medium text-gray-400 mb-2">Key Points:</h5>
                    <ul className="space-y-1">
                      {urlSummary.key_points.map((point, pointIndex) => (
                        <li key={pointIndex} className="flex items-start gap-2">
                          <CheckCircle className="w-3 h-3 text-green-400 mt-0.5 flex-shrink-0" />
                          <span className="text-sm text-gray-300">{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                
                <div className="mt-3 text-xs text-gray-500">
                  Content length: {urlSummary.content_length.toLocaleString()} characters
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Key Points */}
      {results.key_points && results.key_points.length > 0 && (
        <div className="bg-gray-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Key Points</h3>
          <ul className="space-y-2">
            {results.key_points.map((point, index) => (
              <li key={index} className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                <span className="text-gray-300">{point}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Citations */}
      {results.citations && results.citations.length > 0 && (
        <div className="bg-gray-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Citations</h3>
          <div className="space-y-4">
            {results.citations.map((citation, index) => (
              <div key={index} className="border-l-4 border-blue-500 pl-4">
                <p className="text-gray-300 mb-2">{citation.citation_text}</p>
                <div className="flex items-center justify-between">
                  <a 
                    href={citation.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:text-blue-300 text-sm"
                  >
                    {citation.title}
                  </a>
                  <span className="text-sm text-gray-400">
                    Confidence: {Math.round(citation.confidence * 100)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sources */}
      {results.sources && results.sources.length > 0 && (
        <div className="bg-gray-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Sources</h3>
          <div className="space-y-3">
            {results.sources.map((source, index) => (
              <div key={index} className="border border-gray-700 rounded-lg p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="font-medium text-white mb-1">{source.title}</h4>
                    <p className="text-gray-400 text-sm mb-2">{source.snippet}</p>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span>Rank: {source.rank}</span>
                      <span>Type: {source.source_type}</span>
                      <span>Confidence: {Math.round(source.confidence * 100)}%</span>
                    </div>
                  </div>
                  <a 
                    href={source.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:text-blue-300 ml-4"
                  >
                    <FileText className="w-4 h-4" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderExtractResults = (results: CortexExtractResult) => (
    <div className="space-y-6">
      {/* Stats */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Extraction Summary</h3>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <span className="text-gray-400 text-sm">Cache Hits</span>
            <p className={`font-semibold ${results.cache_hits > 0 ? 'text-green-400' : 'text-white'}`}>
              {results.cache_hits}
            </p>
          </div>
          <div>
            <span className="text-gray-400 text-sm">Fresh Scrapes</span>
            <p className={`font-semibold ${results.fresh_scrapes > 0 ? 'text-blue-400' : 'text-white'}`}>
              {results.fresh_scrapes}
            </p>
          </div>
          <div>
            <span className="text-gray-400 text-sm">Total URLs</span>
            <p className="text-white font-semibold">{results.extracted_contents.length}</p>
          </div>
        </div>
        
        {/* Cache status message */}
        {results.cache_hits > 0 && (
          <div className="mt-4 p-3 bg-green-900/20 border border-green-500/30 rounded-lg">
            <p className="text-green-400 text-sm">
              ✅ {results.cache_hits} URL(s) served from cache for faster response
            </p>
          </div>
        )}
      </div>

      {/* Extracted Contents */}
      {results.extracted_contents && results.extracted_contents.length > 0 && (
        <div className="space-y-4">
          {results.extracted_contents.map((content, index) => (
            <div key={index} className="bg-gray-800 rounded-lg p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h4 className="font-medium text-white mb-2">{content.title}</h4>
                  <a 
                    href={content.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:text-blue-300 text-sm"
                  >
                    {content.url}
                  </a>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <span>Method: {content.scraping_method}</span>
                  <span>Confidence: {Math.round(content.confidence_score * 100)}%</span>
                </div>
              </div>
              
              <div className="prose prose-invert max-w-none">
                <p className="text-gray-300 leading-relaxed">
                  {content.content.length > 500 
                    ? `${content.content.substring(0, 500)}...` 
                    : content.content
                  }
                </p>
              </div>

              {content.metadata && (
                <div className="mt-4 pt-4 border-t border-gray-700">
                  <h5 className="text-sm font-medium text-gray-400 mb-2">Metadata</h5>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {Object.entries(content.metadata).map(([key, value]) => (
                      <div key={key}>
                        <span className="text-gray-500">{key}:</span>
                        <span className="text-gray-300 ml-2">{String(value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">Query Playground</h1>
        <p className="text-gray-400 mt-2">
          Test and explore Cortex's intelligent web search and content extraction capabilities
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Mode Selector */}
          <div className="bg-gray-800 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Select Mode</h3>
            <div className="flex gap-4">
              <button
                onClick={() => setMode('query')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-medium transition-colors ${
                  mode === 'query'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                <Search size={16} />
                Query Mode
              </button>
              <button
                onClick={() => setMode('extract')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-medium transition-colors ${
                  mode === 'extract'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                <Globe size={16} />
                Extract Mode
              </button>
            </div>
          </div>

          {/* Form */}
          {mode === 'query' ? (
            <form onSubmit={queryForm.handleSubmit(handleSubmit)} className="space-y-6">
              {/* Input Section */}
              <div className="bg-gray-800 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-white mb-4">
                  Natural Language Query
                </h3>
                
                <Textarea
                  label="Query"
                  placeholder="Enter your natural language query (e.g., 'Latest AI developments in 2024')"
                  error={queryForm.formState.errors.query?.message}
                  {...queryForm.register('query')}
                  className="h-32"
                />
                
                {/* API Key Selection */}
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    <Key size={16} className="inline mr-2" />
                    API Key
                  </label>
                  <select
                    value={selectedAPIKeyId || ''}
                    onChange={(e) => {
                      const keyId = e.target.value || null;
                      setSelectedAPIKeyId(keyId);
                      if (keyId) {
                        // Get the full API key value when selected
                        getAPIKeyFull(keyId).then((response) => {
                          if (response && response.api_key) {
                            setSelectedAPIKeyValue(response.api_key);
                            // Store in localStorage for API client
                            localStorage.setItem('cortex_api_key', response.api_key);
                          }
                        }).catch((error) => {
                          console.error('Failed to get full API key:', error);
                        });
                      } else {
                        setSelectedAPIKeyValue(null);
                        localStorage.removeItem('cortex_api_key');
                      }
                    }}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select API Key</option>
                    {apiKeys.map((apiKey) => (
                      <option key={apiKey.id} value={apiKey.id}>
                        {apiKey.name} ({apiKey.key_prefix}...)
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-400 mt-1">
                    {selectedAPIKeyValue ? 'Using selected API key' : 'Using JWT token (fallback)'}
                  </p>
                </div>
                
                <Button
                  type="submit"
                  loading={loading}
                  disabled={loading}
                  className="w-full mt-4"
                  leftIcon={<Search size={16} />}
                >
                  Search & Summarize
                </Button>
              </div>

              {/* Settings */}
              <div className="bg-gray-800 rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                    <Settings size={16} />
                    Settings
                  </h3>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowSettings(true)}
                  >
                    Advanced Settings
                  </Button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Max Results"
                    type="number"
                    min="1"
                    max="50"
                    error={queryForm.formState.errors.max_results?.message}
                    {...queryForm.register('max_results', { valueAsNumber: true })}
                  />
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Search Engines
                    </label>
                    <div className="space-y-2">
                      {['google', 'bing', 'duckduckgo'].map(engine => (
                        <label key={engine} className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={queryForm.watch('search_engines')?.includes(engine as any) || false}
                            onChange={(e) => {
                              const current = queryForm.watch('search_engines') || [];
                              if (e.target.checked) {
                                queryForm.setValue('search_engines', [...current, engine] as any);
                              } else {
                                queryForm.setValue('search_engines', current.filter(e => e !== engine) as any);
                              }
                            }}
                            className="rounded border-gray-600 bg-gray-700 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-300 capitalize">{engine}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Source Types
                    </label>
                    <div className="space-y-2">
                      {['news', 'blog', 'academic', 'documentation'].map(type => (
                        <label key={type} className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={queryForm.watch('source_types')?.includes(type as any) || false}
                            onChange={(e) => {
                              const current = queryForm.watch('source_types') || [];
                              if (e.target.checked) {
                                queryForm.setValue('source_types', [...current, type] as any);
                              } else {
                                queryForm.setValue('source_types', current.filter(t => t !== type) as any);
                              }
                            }}
                            className="rounded border-gray-600 bg-gray-700 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-300 capitalize">{type}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <Checkbox
                      label="Include Key Points"
                      {...queryForm.register('include_key_points')}
                    />
                    <Checkbox
                      label="Include Citations"
                      {...queryForm.register('include_citations')}
                    />
                    <Checkbox
                      label="Use Cache"
                      {...queryForm.register('cache')}
                    />
                  </div>
                </div>
              </div>
            </form>
          ) : (
            <form onSubmit={extractForm.handleSubmit(handleSubmit)} className="space-y-6">
              {/* Input Section */}
              <div className="bg-gray-800 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-white mb-4">
                  URLs to Extract
                </h3>
                
                <Textarea
                  label="URLs"
                  placeholder="Enter URLs (one per line):&#10;https://example1.com&#10;https://example2.com"
                  error={extractForm.formState.errors.urls?.message}
                  {...extractForm.register('urls')}
                  className="h-32"
                />
                
                {/* API Key Selection */}
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    <Key size={16} className="inline mr-2" />
                    API Key
                  </label>
                  <select
                    value={selectedAPIKeyId || ''}
                    onChange={(e) => {
                      const keyId = e.target.value || null;
                      setSelectedAPIKeyId(keyId);
                      if (keyId) {
                        // Get the full API key value when selected
                        getAPIKeyFull(keyId).then((response) => {
                          if (response && response.api_key) {
                            setSelectedAPIKeyValue(response.api_key);
                            // Store in localStorage for API client
                            localStorage.setItem('cortex_api_key', response.api_key);
                          }
                        }).catch((error) => {
                          console.error('Failed to get full API key:', error);
                        });
                      } else {
                        setSelectedAPIKeyValue(null);
                        localStorage.removeItem('cortex_api_key');
                      }
                    }}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select API Key</option>
                    {apiKeys.map((apiKey) => (
                      <option key={apiKey.id} value={apiKey.id}>
                        {apiKey.name} ({apiKey.key_prefix}...)
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-400 mt-1">
                    {selectedAPIKeyValue ? 'Using selected API key' : 'Using JWT token (fallback)'}
                  </p>
                </div>
                
                <Button
                  type="submit"
                  loading={loading}
                  disabled={loading}
                  className="w-full mt-4"
                  leftIcon={<Globe size={16} />}
                >
                  Extract Content
                </Button>
              </div>

              {/* Settings */}
              <div className="bg-gray-800 rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                    <Settings size={16} />
                    Settings
                  </h3>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowSettings(true)}
                  >
                    Advanced Settings
                  </Button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Extraction Method
                    </label>
                    <select 
                      className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      {...extractForm.register('method')}
                    >
                      <option value="auto">Auto (Recommended)</option>
                      <option value="requests">Requests</option>
                      <option value="playwright">Playwright</option>
                      <option value="selenium">Selenium</option>
                    </select>
                  </div>
                  
                  <div className="space-y-3">
                    <Checkbox
                      label="Include Metadata"
                      {...extractForm.register('include_metadata')}
                    />
                    <Checkbox
                      label="Use Cache"
                      {...extractForm.register('cache')}
                    />
                  </div>
                </div>
              </div>
            </form>
          )}

          {/* Results */}
          {error && (
            <div className="bg-red-900/20 border border-red-500 rounded-lg p-4">
              <div className="flex items-center gap-2 text-red-400">
                <AlertCircle size={16} />
                <span className="font-medium">Error</span>
              </div>
              <p className="text-red-300 mt-2">{error}</p>
            </div>
          )}

          {results && (
            <div className="bg-gray-800 rounded-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-white">Results</h3>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(JSON.stringify(results, null, 2))}
                    leftIcon={<Copy size={14} />}
                  >
                    Copy
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={exportResults}
                    leftIcon={<Download size={14} />}
                  >
                    Export
                  </Button>
                </div>
              </div>
              
              {mode === 'query' ? renderQueryResults(results as QueryResult) : renderExtractResults(results as CortexExtractResult)}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* History */}
          <div className="bg-gray-800 rounded-lg p-6">
            <div className="flex items-center gap-2 mb-4">
              <History size={16} />
              <h3 className="text-lg font-semibold text-white">Recent Queries</h3>
            </div>
            
            {history.length === 0 ? (
              <p className="text-gray-400 text-sm">No recent queries</p>
            ) : (
              <div className="space-y-3">
                {history.slice(0, 5).map((item: any, index) => (
                  <div key={index} className="p-3 bg-gray-700 rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <p className="text-white text-sm font-medium line-clamp-2">{item.query_text}</p>
                      <span className={`text-xs px-2 py-1 rounded ${
                        item.status === 'success' ? 'bg-green-900 text-green-300' : 
                        item.status === 'failed' ? 'bg-red-900 text-red-300' : 
                        'bg-yellow-900 text-yellow-300'
                      }`}>
                        {item.status}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-gray-400">
                      <span>{new Date(item.created_at).toLocaleDateString()}</span>
                      <span>{item.execution_time_seconds?.toFixed(2)}s</span>
                    </div>
                    {item.api_key_id && (
                      <div className="mt-2 flex items-center gap-1">
                        <Key className="w-3 h-3 text-blue-400" />
                        <span className="text-xs text-blue-400">API Key Used</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="bg-gray-800 rounded-lg p-6">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 size={16} />
              <h3 className="text-lg font-semibold text-white">Usage Stats</h3>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-400 text-sm">Queries Today</span>
                <span className="text-white font-medium">12</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400 text-sm">Cache Hit Rate</span>
                <span className="text-white font-medium">67%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400 text-sm">Avg Response Time</span>
                <span className="text-white font-medium">2.3s</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Advanced Settings Modal */}
      <Modal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        title="Advanced Settings"
        size="lg"
      >
        <div className="space-y-6">
          {mode === 'query' ? (
            <>
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Query Processing</h4>
                <div className="space-y-3">
                  <Input
                    label="Timeout (seconds)"
                    type="number"
                    min="30"
                    max="300"
                    {...queryForm.register('timeout_seconds', { valueAsNumber: true })}
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Extraction Options</h4>
                <div className="space-y-3">
                  <Checkbox
                    label="Follow Redirects"
                    helperText="Automatically follow URL redirects"
                  />
                  <Checkbox
                    label="Extract Images"
                    helperText="Include image URLs in metadata"
                  />
                </div>
              </div>
            </>
          )}

          <div className="flex justify-end gap-2 pt-4 border-t border-gray-200">
            <Button
              variant="outline"
              onClick={() => setShowSettings(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={() => setShowSettings(false)}
            >
              Save Settings
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
} 