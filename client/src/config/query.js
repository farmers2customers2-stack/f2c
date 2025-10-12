import { QueryClient } from '@tanstack/react-query';

// Create a query client with optimized configuration
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Stale time - how long data is considered fresh
      staleTime: 5 * 60 * 1000, // 5 minutes
      
      // Cache time - how long data stays in cache after component unmounts
      cacheTime: 10 * 60 * 1000, // 10 minutes
      
      // Retry configuration
      retry: (failureCount, error) => {
        // Don't retry on 4xx errors (client errors)
        if (error?.response?.status >= 400 && error?.response?.status < 500) {
          return false;
        }
        // Retry up to 3 times for other errors
        return failureCount < 3;
      },
      
      // Retry delay with exponential backoff
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      
      // Refetch on window focus (useful for real-time data)
      refetchOnWindowFocus: false,
      
      // Refetch on reconnect
      refetchOnReconnect: true,
      
      // Background refetch interval (disabled by default)
      refetchInterval: false,
      
      // Error handling
      onError: (error) => {
        console.error('Query error:', error);
        
        // Handle authentication errors globally
        if (error?.response?.status === 401) {
          // Token expired or invalid
          localStorage.removeItem('token');
          window.location.href = '/login';
        }
      },
    },
    mutations: {
      // Retry mutations once on failure
      retry: 1,
      
      // Error handling for mutations
      onError: (error) => {
        console.error('Mutation error:', error);
        
        // Handle specific error cases
        if (error?.response?.status === 401) {
          localStorage.removeItem('token');
          window.location.href = '/login';
        }
      },
    },
  },
});

// Query keys for consistent caching
export const queryKeys = {
  // Auth queries
  auth: {
    profile: ['auth', 'profile'],
  },
  
  // Product queries
  products: {
    all: ['products'],
    list: (filters) => ['products', 'list', filters],
    detail: (id) => ['products', 'detail', id],
    featured: ['products', 'featured'],
    categories: ['products', 'categories'],
    search: (query, filters) => ['products', 'search', query, filters],
  },
  
  // Cart queries
  cart: {
    all: ['cart'],
    items: ['cart', 'items'],
    count: ['cart', 'count'],
  },
  
  // Wishlist queries
  wishlist: {
    all: ['wishlist'],
    items: ['wishlist', 'items'],
    count: ['wishlist', 'count'],
  },
  
  // Order queries
  orders: {
    all: ['orders'],
    list: (filters) => ['orders', 'list', filters],
    detail: (id) => ['orders', 'detail', id],
    tracking: (id) => ['orders', 'tracking', id],
  },
  
  // Banner queries
  banners: {
    all: ['banners'],
    active: ['banners', 'active'],
  },
  
  // Content queries
  content: {
    page: (slug) => ['content', 'page', slug],
    faqs: ['content', 'faqs'],
  },
  
  // System queries
  system: {
    health: ['system', 'health'],
    stats: ['system', 'stats'],
  },
};

// Utility functions for query management
export const queryUtils = {
  // Invalidate all queries for a specific key
  invalidateQueries: (key) => {
    queryClient.invalidateQueries({ queryKey: key });
  },
  
  // Remove specific query from cache
  removeQueries: (key) => {
    queryClient.removeQueries({ queryKey: key });
  },
  
  // Set query data manually
  setQueryData: (key, data) => {
    queryClient.setQueryData(key, data);
  },
  
  // Get cached query data
  getQueryData: (key) => {
    return queryClient.getQueryData(key);
  },
  
  // Prefetch query
  prefetchQuery: (key, queryFn, options = {}) => {
    return queryClient.prefetchQuery({
      queryKey: key,
      queryFn,
      ...options,
    });
  },
  
  // Clear all cache
  clearCache: () => {
    queryClient.clear();
  },
  
  // Reset queries (useful for logout)
  resetQueries: () => {
    queryClient.resetQueries();
  },
};

// Error boundary for React Query
export const queryErrorHandler = (error, errorInfo) => {
  console.error('React Query Error Boundary:', error, errorInfo);
  
  // Log to external service in production
  if (process.env.NODE_ENV === 'production') {
    // Example: Sentry.captureException(error);
  }
};

export default queryClient;
