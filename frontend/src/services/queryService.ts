import { apiClient } from './apiClient';
import { QueryRequest, QueryResponse } from '@/types/query';

export const queryService = {
  // Query processing
  async processQuery(request: QueryRequest): Promise<QueryResponse> {
    try {
      console.log('Sending query request:', request);
      
      const response = await apiClient.post('/query', request);
      
      if (response.status === 'success' && response.data) {
        // Return the data directly as it matches our interface
        return response.data;
      } else {
        throw new Error(response.message || 'Query processing failed');
      }
    } catch (error: any) {
      throw new Error(error.message || 'Query processing failed');
    }
  },

  // Search query (legacy - for backward compatibility)
  async search(request: QueryRequest): Promise<QueryResponse> {
    try {
      console.log('Sending search request:', request);
      
      const response = await apiClient.post('/search', request);
      
      if (response.status === 'success' && response.data) {
        // Transform backend response to frontend format
        const backendData = response.data;
        
        // Get the first successful result
        const firstResult = Object.values(backendData.results)[0] as any;
        
        if (firstResult && firstResult.success) {
          return {
            query: request.query || 'Content extraction',
            overall_summary: firstResult.content || 'Content extracted successfully',
            url_summaries: [{
              url: backendData.url || request.query || '',
              title: firstResult.metadata?.title || 'Extracted Content',
              summary: firstResult.content || '',
              content_length: firstResult.character_count || 0,
              confidence_score: 0.95,
              key_points: [],
              scraping_method: firstResult.method || 'unknown',
              extraction_time_seconds: firstResult.extraction_time_seconds || 0
            }],
            sources: [{
              title: backendData.url || request.query || '',
              url: backendData.url || request.query || '',
              snippet: firstResult.content?.substring(0, 200) || '',
              rank: 1,
              source_type: 'extracted',
              confidence: 0.95
            }],
            citations: [],
            confidence_score: 0.95,
            key_points: [],
            verified_consistency: true,
            processing_time_ms: (response as any).execution_time_ms || 0,
            extracted_urls_count: 1,
            search_results_count: 1
          };
        } else {
          throw new Error('No successful extraction results');
        }
      } else {
        throw new Error(response.message || 'Search failed');
      }
    } catch (error: any) {
      throw new Error(error.message || 'Search failed');
    }
  },

  // Get search history
  async getHistory(): Promise<QueryResponse[]> {
    try {
      const response = await apiClient.get<any>('/query/history');
      
      if (response.status === 'success' && response.data) {
        return response.data.queries || [];
      } else {
        throw new Error(response.message || 'Failed to fetch history');
      }
    } catch (error: any) {
      throw new Error(error.message || 'Failed to fetch history');
    }
  }
}; 