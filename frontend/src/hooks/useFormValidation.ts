import { useForm, FieldValues, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { 
  createAPIKeySchema, 
  queryRequestSchema, 
  extractRequestSchema, 
  userSettingsSchema, 
  searchSchema, 
  usageFiltersSchema 
} from '@/schemas/validation';

// Generic form hook with Zod validation
export function useFormWithValidation<T extends FieldValues>(
  schema: z.ZodSchema<T>,
  defaultValues?: Partial<T>
) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<T>({
    resolver: zodResolver(schema),
    defaultValues: defaultValues as any,
    mode: 'onChange', // Validate on change
  });

  const submitForm = async (onSubmit: SubmitHandler<T>) => {
    setIsSubmitting(true);
    try {
      await form.handleSubmit(onSubmit)();
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    ...form,
    isSubmitting,
    submitForm,
  };
}

// API Key form hook
export function useAPIKeyForm(defaultValues?: any) {
  return useFormWithValidation(createAPIKeySchema, {
    name: '',
    permissions: { read: true, write: true },
    rate_limit_override: undefined,
    expires_in_days: undefined,
    ...defaultValues
  });
}

// Query form hook
export function useQueryForm(defaultValues?: any) {
  return useFormWithValidation(queryRequestSchema, {
    query: '',
    max_results: 10,
    search_engines: ['google', 'bing'],
    source_types: ['news', 'blog', 'academic'],
    scraping_method: 'all',
    cache: true,
    include_key_points: true,
    include_citations: true,
    timeout_seconds: 120,
    ...defaultValues
  });
}

// Extract form hook
export function useExtractForm(defaultValues?: any) {
  return useFormWithValidation(extractRequestSchema, {
    urls: [],
    method: 'auto',
    include_metadata: true,
    cache: true,
    ...defaultValues
  });
}

// Settings form hook
export function useSettingsForm(defaultValues?: any) {
  return useFormWithValidation(userSettingsSchema, {
    display_name: '',
    email: '',
    timezone: '',
    language: 'en',
    notifications: {
      email_notifications: true,
      api_usage_alerts: true,
      security_alerts: true
    },
    ...defaultValues
  });
}

// Search form hook
export function useSearchForm(defaultValues?: any) {
  return useFormWithValidation(searchSchema, {
    query: '',
    filters: {},
    ...defaultValues
  });
}

// Usage filters form hook
export function useUsageFiltersForm(defaultValues?: any) {
  return useFormWithValidation(usageFiltersSchema, {
    start_date: '',
    end_date: '',
    endpoint: '',
    status_code: undefined,
    method: undefined,
    page: 1,
    limit: 50,
    ...defaultValues
  });
} 