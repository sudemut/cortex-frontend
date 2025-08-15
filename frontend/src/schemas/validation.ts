import { z } from 'zod';

// API Key Validation Schemas
export const createAPIKeySchema = z.object({
  name: z.string()
    .min(1, 'API key name is required')
    .max(255, 'API key name must be less than 255 characters')
    .regex(/^[a-zA-Z0-9\s\-_]+$/, 'API key name can only contain letters, numbers, spaces, hyphens, and underscores'),
  permissions: z.record(z.boolean()).optional(),
  rate_limit_override: z.union([z.string(), z.number()])
    .optional()
    .transform((val) => {
      if (!val || val === '') return undefined;
      const num = typeof val === 'number' ? val : parseInt(val, 10);
      if (isNaN(num) || num < 1) {
        throw new Error('Rate limit must be a positive number');
      }
      if (num > 10000) {
        throw new Error('Rate limit cannot exceed 10,000');
      }
      return num;
    }),
  expires_in_days: z.union([z.string(), z.number()])
    .optional()
    .transform((val) => {
      if (!val || val === '') return undefined;
      const num = typeof val === 'number' ? val : parseInt(val, 10);
      if (isNaN(num) || num < 1) {
        throw new Error('Expiration days must be a positive number');
      }
      if (num > 3650) {
        throw new Error('Expiration days cannot exceed 10 years');
      }
      return num;
    })
});

export const updateAPIKeySchema = z.object({
  name: z.string()
    .min(1, 'API key name is required')
    .max(255, 'API key name must be less than 255 characters')
    .optional(),
  permissions: z.array(z.string()).optional(),
  rate_limit_override: z.union([z.string(), z.number()])
    .optional()
    .transform((val) => {
      if (!val || val === '') return undefined;
      const num = typeof val === 'number' ? val : parseInt(val, 10);
      if (isNaN(num) || num < 1) {
        throw new Error('Rate limit must be a positive number');
      }
      if (num > 10000) {
        throw new Error('Rate limit cannot exceed 10,000');
      }
      return num;
    }),
  is_active: z.boolean().optional(),
  expires_at: z.string().optional()
});

// Query Mode Validation Schemas
export const queryRequestSchema = z.object({
  query: z.string()
    .min(3, 'Query must be at least 3 characters')
    .max(1000, 'Query must be less than 1000 characters'),
  max_results: z.number()
    .min(1, 'Max results must be at least 1')
    .max(50, 'Max results cannot exceed 50')
    .default(10),
  search_engines: z.array(z.enum(['google', 'bing', 'duckduckgo']))
    .min(1, 'At least one search engine must be selected')
    .default(['google', 'bing']),
  source_types: z.array(z.enum(['news', 'blog', 'academic', 'documentation', 'web']))
    .min(1, 'At least one source type must be selected')
    .default(['news', 'blog', 'academic']),
  scraping_method: z.enum(['requests', 'selenium', 'playwright', 'all'])
    .default('all'),
  cache: z.boolean().default(true),
  include_key_points: z.boolean().default(true),
  include_citations: z.boolean().default(true),
  timeout_seconds: z.number()
    .min(30, 'Timeout must be at least 30 seconds')
    .max(300, 'Timeout cannot exceed 300 seconds')
    .default(120),
  api_key_id: z.string().optional()  // ✅ FIX: Add API key ID field
});

// Extract Mode Validation Schemas
export const extractRequestSchema = z.object({
  urls: z.union([z.string(), z.array(z.string())])
    .transform((val) => {
      if (!val) return [];
      
      let urls: string[];
      if (typeof val === 'string') {
        // Split by newlines and filter out empty lines
        urls = val
          .split('\n')
          .map((url: string) => url.trim())
          .filter((url: string) => url.length > 0);
      } else {
        urls = val;
      }
      
      // Validate each URL
      const urlRegex = /^https?:\/\/.+/;
      const invalidUrls = urls.filter((url: string) => !urlRegex.test(url));
      if (invalidUrls.length > 0) {
        throw new Error(`Invalid URLs: ${invalidUrls.join(', ')}`);
      }
      
      if (urls.length === 0) {
        throw new Error('At least one URL is required');
      }
      
      if (urls.length > 10) {
        throw new Error('Cannot extract more than 10 URLs at once');
      }
      
      return urls;
    }),
  method: z.enum(['auto', 'requests', 'playwright', 'selenium']).default('auto'),
  include_metadata: z.boolean().default(true),
  cache: z.boolean().default(true)
});

// User Settings Validation Schemas
export const userSettingsSchema = z.object({
  display_name: z.string()
    .min(1, 'Display name is required')
    .max(100, 'Display name must be less than 100 characters')
    .optional(),
  email: z.string()
    .email('Invalid email format')
    .optional(),
  timezone: z.string().optional(),
  language: z.enum(['en', 'tr', 'es', 'fr', 'de', 'it', 'pt', 'ru', 'ja', 'ko', 'zh', 'ar']).default('en'),
  notifications: z.object({
    email_notifications: z.boolean().default(true),
    api_usage_alerts: z.boolean().default(true),
    security_alerts: z.boolean().default(true)
  }).optional()
});

// Usage Filters Validation Schema
export const usageFiltersSchema = z.object({
  start_date: z.string().optional(),
  end_date: z.string().optional(),
  endpoint: z.string().optional(),
  status_code: z.number().optional(),
  method: z.enum(['GET', 'POST', 'PUT', 'DELETE', 'PATCH']).optional(),
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(50)
});

// Search and Filter Schemas
export const searchSchema = z.object({
  query: z.string()
    .min(1, 'Search query is required')
    .max(200, 'Search query must be less than 200 characters'),
  filters: z.record(z.any()).optional()
});

// Pagination Schema
export const paginationSchema = z.object({
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(20),
  sort_by: z.string().optional(),
  sort_order: z.enum(['asc', 'desc']).default('desc')
});

// Export types
export type CreateAPIKeyFormData = z.infer<typeof createAPIKeySchema>;
export type UpdateAPIKeyFormData = z.infer<typeof updateAPIKeySchema>;
export type QueryRequestFormData = z.infer<typeof queryRequestSchema>;
export type ExtractRequestFormData = z.infer<typeof extractRequestSchema>;
export type UserSettingsFormData = z.infer<typeof userSettingsSchema>;
export type UsageFiltersFormData = z.infer<typeof usageFiltersSchema>;
export type SearchFormData = z.infer<typeof searchSchema>;
export type PaginationFormData = z.infer<typeof paginationSchema>; 