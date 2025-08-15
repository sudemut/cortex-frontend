# QueryPlayground Frontend Component

## Overview

The `QueryPlayground` is a responsive React component built with TypeScript and Tailwind CSS that provides a user-friendly interface for natural language queries. It connects to the backend NL Query API to scrape web content and display results with citations.

## Features

- **Natural Language Input**: Text input for user queries
- **Language Selection**: Dropdown with 12 supported languages
- **Real-time Search**: Submit queries and get instant results
- **Loading States**: Spinner and progress indicators
- **Error Handling**: Graceful error display and recovery
- **Result Display**: Formatted results with titles, snippets, and citations
- **Confidence Scoring**: Visual indicators for result quality
- **Query History**: Local storage for recent queries
- **Responsive Design**: Works on desktop and mobile devices

## Component Structure

### Main Component: `QueryPlayground`

Located in `frontend/src/pages/QueryPlayground.tsx`

#### State Management
```typescript
const [query, setQuery] = useState('');
const [language, setLanguage] = useState('tr');
const [isLoading, setIsLoading] = useState(false);
const [error, setError] = useState<string | null>(null);
const [response, setResponse] = useState<NLQueryResponse | null>(null);
const [queryHistory, setQueryHistory] = useState<NLQueryResponse[]>([]);
```

#### Key Functions
- `handleSubmit()`: Processes form submission and API calls
- `saveToHistory()`: Saves successful queries to localStorage
- `formatTimestamp()`: Formats timestamps for display
- `getConfidenceIconComponent()`: Returns appropriate confidence icons

### Types: `nlQuery.ts`

Located in `frontend/src/types/nlQuery.ts`

#### Core Interfaces
```typescript
interface NLQueryRequest {
  query: string;
  max_results?: number;
  timeout_seconds?: number;
  enable_caching?: boolean;
}

interface SearchResult {
  title: string;
  snippet: string;
  url: string;
  citation: Citation;
}

interface Citation {
  text: string;
  source: string;
  confidence: number;
}
```

#### Helper Functions
- `getConfidenceColor()`: Returns CSS class for confidence levels
- `getConfidenceIcon()`: Returns icon name for confidence levels
- `getConfidenceLevel()`: Returns confidence level category

### Service: `nlQueryService.ts`

Located in `frontend/src/services/nlQueryService.ts`

#### API Methods
```typescript
// Submit a natural language query
async submitQuery(request: NLQueryRequest): Promise<NLQueryResponse>

// Get supported scrapers information
async getSupportedScrapers(): Promise<SupportedScrapersResponse>

// Health check for the service
async healthCheck(): Promise<boolean>
```

## Usage

### Basic Implementation
```tsx
import { QueryPlayground } from '@/pages/QueryPlayground';

function App() {
  return (
    <div className="min-h-screen bg-gray-900">
      <QueryPlayground />
    </div>
  );
}
```

### With Layout
```tsx
import { Layout } from '@/components/Layout';
import { QueryPlayground } from '@/pages/QueryPlayground';

function App() {
  return (
    <Layout>
      <QueryPlayground />
    </Layout>
  );
}
```

## API Integration

### Request Format
```typescript
{
  query: "PwC hakkında bilgi ver",
  max_results: 10,
  timeout_seconds: 60,
  enable_caching: true
}
```

### Response Format
```typescript
{
  query: "PwC hakkında bilgi ver",
  results: [
    {
      title: "PwC Türkiye - Professional Services",
      snippet: "PwC Türkiye, denetim, vergi ve danışmanlık hizmetleri...",
      url: "https://www.pwc.com.tr",
      citation: {
        text: "PwC Türkiye, denetim, vergi ve danışmanlık hizmetleri sunan global bir profesyonel hizmetler şirketidir.",
        source: "pwc.com.tr",
        confidence: 0.92
      }
    }
  ],
  timestamp: "2024-01-01T12:00:00Z"
}
```

## Styling

### Tailwind Classes Used
- **Background**: `bg-gray-900`, `bg-gray-800`, `bg-gray-700`
- **Text**: `text-white`, `text-gray-300`, `text-gray-400`
- **Borders**: `border-gray-600`, `border-blue-500`
- **Interactive**: `hover:bg-blue-700`, `focus:ring-blue-500`
- **Responsive**: `grid-cols-1 lg:grid-cols-3`, `w-full lg:w-auto`

### Color Scheme
- **Primary**: Blue (`blue-600`, `blue-700`)
- **Success**: Green (`green-500`)
- **Warning**: Yellow (`yellow-500`)
- **Error**: Red (`red-500`)
- **Neutral**: Gray scale (`gray-400` to `gray-900`)

## Responsive Design

### Breakpoints
- **Mobile**: `< 1024px` - Single column layout
- **Desktop**: `≥ 1024px` - Multi-column layout

### Grid System
```tsx
<div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
  <div className="lg:col-span-2">
    {/* Query input - takes 2/3 on desktop */}
  </div>
  <div>
    {/* Language dropdown - takes 1/3 on desktop */}
  </div>
</div>
```

## Error Handling

### Error Types
1. **Network Errors**: Connection issues
2. **API Errors**: Backend service errors
3. **Validation Errors**: Invalid input
4. **Timeout Errors**: Request timeouts

### Error Display
```tsx
{error && (
  <div className="bg-red-900/20 border border-red-500 rounded-lg p-4">
    <div className="flex items-center space-x-2">
      <AlertCircle className="w-5 h-5 text-red-500" />
      <span className="text-red-400 font-medium">Error</span>
    </div>
    <p className="text-red-300 mt-2">{error}</p>
  </div>
)}
```

## Loading States

### Loading Indicators
- **Spinner**: `Loader2` icon with animation
- **Text**: "Analyzing query and scraping web content..."
- **Progress**: Shows estimated time remaining

### Loading Component
```tsx
{isLoading && (
  <div className="bg-gray-800 rounded-lg p-6">
    <div className="flex items-center justify-center space-x-3">
      <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
      <span className="text-white">Analyzing query and scraping web content...</span>
    </div>
  </div>
)}
```

## Confidence Scoring

### Visual Indicators
- **High Confidence (≥80%)**: Green checkmark
- **Medium Confidence (60-79%)**: Yellow clock
- **Low Confidence (<60%)**: Red alert

### Implementation
```tsx
const getConfidenceIconComponent = (confidence: number) => {
  if (confidence >= 0.8) return <CheckCircle className="w-4 h-4 text-green-500" />;
  if (confidence >= 0.6) return <Clock className="w-4 h-4 text-yellow-500" />;
  return <AlertCircle className="w-4 h-4 text-red-500" />;
};
```

## Query History

### Local Storage
- **Key**: `nl_query_history`
- **Format**: JSON array of `NLQueryResponse`
- **Limit**: Last 10 queries
- **Persistence**: Survives browser restarts

### History Management
```typescript
const saveToHistory = (newResponse: NLQueryResponse) => {
  const updatedHistory = [newResponse, ...queryHistory.slice(0, 9)];
  setQueryHistory(updatedHistory);
  localStorage.setItem('nl_query_history', JSON.stringify(updatedHistory));
};
```

## Accessibility

### ARIA Labels
- Form inputs have proper labels
- Buttons have descriptive text
- Loading states are announced

### Keyboard Navigation
- Tab order is logical
- Enter key submits form
- Escape key clears errors

### Screen Reader Support
- Semantic HTML structure
- Proper heading hierarchy
- Alt text for icons

## Testing

### Component Testing
```tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryPlayground } from '@/pages/QueryPlayground';

test('submits query successfully', async () => {
  render(<QueryPlayground />);
  
  const input = screen.getByPlaceholderText(/e.g., PwC hakkında bilgi ver/);
  const submitButton = screen.getByText('Search');
  
  fireEvent.change(input, { target: { value: 'Test query' } });
  fireEvent.click(submitButton);
  
  await waitFor(() => {
    expect(screen.getByText('Searching...')).toBeInTheDocument();
  });
});
```

### Service Testing
```tsx
import { nlQueryService } from '@/services/nlQueryService';

test('submitQuery returns valid response', async () => {
  const mockResponse = {
    query: 'Test query',
    results: [],
    timestamp: '2024-01-01T12:00:00Z'
  };
  
  // Mock API call
  jest.spyOn(apiClient, 'post').mockResolvedValue({
    status: 'success',
    data: mockResponse
  });
  
  const result = await nlQueryService.submitQuery({ query: 'Test query' });
  expect(result).toEqual(mockResponse);
});
```

## Performance

### Optimization Techniques
- **Debounced Input**: Prevents excessive API calls
- **Memoization**: Caches expensive calculations
- **Lazy Loading**: Loads components on demand
- **Virtual Scrolling**: For large result sets

### Bundle Size
- **Component**: ~15KB (gzipped)
- **Dependencies**: ~50KB (shared)
- **Total Impact**: Minimal

## Browser Support

### Supported Browsers
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

### Polyfills
- **Fetch API**: Included in modern browsers
- **Promise**: Included in modern browsers
- **LocalStorage**: Included in modern browsers

## Development

### Setup
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

### Environment Variables
```env
VITE_API_VERSION=v1
VITE_API_TIMEOUT=30000
VITE_API_BASE_URL=http://localhost:8000
```

### Hot Reload
- Component changes trigger automatic reload
- TypeScript errors shown in browser
- ESLint warnings in console

## Deployment

### Build Process
```bash
npm run build
```

### Output
- `dist/` directory with optimized files
- Static assets ready for deployment
- Environment-specific configurations

### Deployment Options
- **Vercel**: Automatic deployment from Git
- **Netlify**: Drag and drop deployment
- **AWS S3**: Static website hosting
- **Nginx**: Traditional web server

## Troubleshooting

### Common Issues

1. **API Connection Failed**
   - Check backend server is running
   - Verify API endpoint configuration
   - Check network connectivity

2. **CORS Errors**
   - Ensure backend allows frontend origin
   - Check proxy configuration in development

3. **TypeScript Errors**
   - Run `npm run type-check`
   - Check import paths are correct
   - Verify type definitions

4. **Styling Issues**
   - Check Tailwind CSS is compiled
   - Verify class names are correct
   - Check responsive breakpoints

### Debug Mode
```typescript
// Enable debug logging
localStorage.setItem('debug', 'true');

// Check API responses
console.log('API Response:', response);
```

## Contributing

### Code Style
- Use TypeScript for all components
- Follow ESLint configuration
- Use Prettier for formatting
- Write meaningful commit messages

### Testing
- Write unit tests for components
- Test error scenarios
- Verify responsive behavior
- Check accessibility compliance

### Documentation
- Update README for new features
- Add JSDoc comments
- Include usage examples
- Document breaking changes 