import { apiClient } from './apiClient';
import { 
  NLQueryRequest, 
  NLQueryResponse, 
  SupportedScrapersResponse 
} from '@/types/nlQuery';

export const nlQueryService = {
  /**
   * Submit a natural language query
   */
  async submitQuery(request: NLQueryRequest): Promise<NLQueryResponse> {
    try {
      const response = await apiClient.post<NLQueryResponse>('/nl-query', request);
      
      if (response.status === 'success' && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Query failed');
      }
    } catch (error: any) {
      throw new Error(error.message || 'Query failed');
    }
  },

  /**
   * Get supported scrapers information
   */
  async getSupportedScrapers(): Promise<SupportedScrapersResponse> {
    try {
      const response = await apiClient.get<SupportedScrapersResponse>('/nl-query/supported-scrapers');
      
      if (response.status === 'success' && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to get scrapers info');
      }
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Failed to get scrapers');
    }
  },

  /**
   * Health check for the NL query service
   */
  async healthCheck(): Promise<boolean> {
    try {
      await apiClient.get('/nl-query/supported-scrapers');
      return true;
    } catch (error) {
      return false;
    }
  }
}; 