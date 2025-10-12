import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Important for cookies/sessions
});

// Request interceptor to add auth token (skip for auth endpoints)
api.interceptors.request.use(
  (config) => {
    // Skip adding auth token for login and register endpoints only
    if (config.url?.includes('/auth/login') ||
        config.url?.includes('/auth/register')) {
      return config;
    }

    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    // Return the full response for better error handling
    return response.data || response;
  },
  (error) => {
    // Handle 401 Unauthorized
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      if (!window.location.pathname.includes('login') && !window.location.pathname.includes('register')) {
        window.location.href = '/login';
      }
    }

    // Handle connection refused errors
    if (error.code === 'ERR_NETWORK' || error.message?.includes('Network Error')) {
      console.error('API Connection Error:', {
        url: error.config?.url,
        baseURL: error.config?.baseURL,
        message: 'Unable to connect to server. Please check if the server is running.',
        suggestion: 'Make sure the backend server is running on http://localhost:5000'
      });
    }

    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (userData) => api.post('/auth/register', userData),
  getProfile: () => api.get('/auth/me'),
  updateProfile: (userData) => api.put('/auth/me', userData),
  changePassword: (currentPassword, newPassword) => 
    api.put('/auth/change-password', { currentPassword, newPassword }),
  refreshToken: () => api.post('/auth/refresh-token'),
};

// OTP API removed

// Products API
export const productsAPI = {
  getProducts: (params = {}) => {
    const { category, search, sortBy, sortOrder, page = 1, limit = 10, minPrice, maxPrice, organic, seasonal, bestSeller, inStock } = params;
    return api.get('/products', {
      params: {
        ...(category && { category }),
        ...(search && { search }),
        ...(sortBy && { sortBy }),
        ...(sortOrder && { sortOrder }),
        ...(minPrice && { minPrice }),
        ...(maxPrice && { maxPrice }),
        ...(organic !== undefined && { organic }),
        ...(seasonal !== undefined && { seasonal }),
        ...(bestSeller !== undefined && { bestSeller }),
        ...(inStock !== undefined && { inStock }),
        page,
        limit
      }
    }).catch(error => {
      console.error('Products API Error:', error);
      throw error;
    });
  },
  getProduct: (id) => api.get(`/products/${id}`),
  getFeaturedProducts: () => api.get('/products/featured').catch(error => {
    console.error('Featured products fetch failed:', error);
    return { success: false, data: [], message: 'Unable to load featured products' };
  }),
  getCategories: () => api.get('/products/categories'),
  searchProducts: (query, filters = {}) =>
    api.get('/products/search', { params: { q: query, ...filters } }),
  // Smart search with suggestions
  getSearchSuggestions: (query) => api.get('/products/search/suggestions', { params: { q: query } }),
  // Fuzzy search
  fuzzySearch: (query) => api.get('/products/search/fuzzy', { params: { q: query } }),
  
  // Admin only
  createProduct: (productData) => {
    const formData = new FormData();
    Object.entries(productData).forEach(([key, value]) => {
      if (key === 'images' && Array.isArray(value)) {
        value.forEach((file) => {
          formData.append('images', file);
        });
      } else if (typeof value === 'object' && value !== null) {
        formData.append(key, JSON.stringify(value));
      } else {
        formData.append(key, value);
      }
    });
    
    return api.post('/products', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  updateProduct: (id, productData) => api.put(`/products/${id}`, productData),
  deleteProduct: (id) => api.delete(`/products/${id}`),
};

// Cart API
export const cartAPI = {
  getCart: () => api.get('/cart'),
  addToCart: (productId, quantity = 1) => 
    api.post('/cart/add', { productId, quantity }),
  updateQuantity: (productId, quantity) => 
    api.put('/cart/update', { productId, quantity }),
  removeFromCart: (productId) => api.delete(`/cart/remove/${productId}`),
  clearCart: () => api.delete('/cart/clear'),
  getCartCount: () => api.get('/cart/count'),
  applyCoupon: (code) => api.post('/cart/coupon', { code }),
  removeCoupon: () => api.delete('/cart/coupon'),
};

// Wishlist API
export const wishlistAPI = {
  getWishlist: () => api.get('/wishlist'),
  addToWishlist: (productId) => api.post('/wishlist/add', { productId }),
  removeFromWishlist: (productId) => api.delete(`/wishlist/remove/${productId}`),
  clearWishlist: () => api.delete('/wishlist/clear'),
};

// Orders API
export const ordersAPI = {
  createOrder: (orderData) => api.post('/orders', orderData),
  getOrders: (params = {}) => {
    const { status, page = 1, limit = 10 } = params;
    return api.get('/orders', {
      params: {
        ...(status && { status }),
        page,
        limit
      }
    });
  },
  getOrder: (id) => api.get(`/orders/${id}`),
  updateOrderStatus: (id, status) => api.put(`/orders/${id}/status`, { status }),
  cancelOrder: (id) => api.put(`/orders/${id}/cancel`),
  trackOrder: (id) => api.get(`/orders/${id}/tracking`),
  
  // Admin endpoints
  getAllOrders: (params = {}) => {
    const { status, startDate, endDate, page = 1, limit = 20 } = params;
    return api.get('/admin/orders', {
      params: {
        ...(status && { status }),
        ...(startDate && { startDate }),
        ...(endDate && { endDate }),
        page,
        limit
      }
    });
  },
  updateOrderStatus: (id, status, note = '') => 
    api.put(`/admin/orders/${id}/status`, { status, note }),
};

// Users API
export const usersAPI = {
  getProfile: () => api.get('/users/me'),
  updateProfile: (userData) => {
    const formData = new FormData();
    Object.entries(userData).forEach(([key, value]) => {
      if (key === 'avatar' && value instanceof File) {
        formData.append('avatar', value);
      } else if (value !== undefined && value !== null) {
        formData.append(key, value);
      }
    });
    
    return api.put('/users/me', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  
  // Admin endpoints
  getAllUsers: (params = {}) => {
    const { role, search, page = 1, limit = 20 } = params;
    return api.get('/admin/users', {
      params: {
        ...(role && { role }),
        ...(search && { search }),
        page,
        limit
      }
    });
  },
  updateUserRole: (id, role) => api.put(`/admin/users/${id}/role`, { role }),
  getUserStats: () => api.get('/admin/users/stats'),
};

// Upload utilities
export const uploadService = {
  // Single file upload
  uploadFile: async (file, folder = 'uploads') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);

    try {
      const response = await api.post('/upload', formData);
      return response.data;
    } catch (error) {
      console.error('Upload error details:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      });
      if (error.response?.status === 404) {
        console.error('Upload endpoint not found:', error.config.url);
      }
      throw error;
    }
  },
  
  // Multiple files upload
  uploadFiles: async (files, folder = 'uploads') => {
    const formData = new FormData();
    files.forEach(file => {
      formData.append('files', file);
    });
    formData.append('folder', folder);

    try {
      const response = await api.post('/upload/multiple', formData);
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        console.error('Route not found:', error.config.url);
      }
      throw error;
    }
  },
  
  // Delete file
  deleteFile: (url) => api.delete('/upload', { data: { url } }),
};

// System status
export const systemAPI = {
  healthCheck: () => api.get('/health'),
  getSystemStats: () => api.get('/admin/system/stats'),
  getServerLogs: () => api.get('/admin/system/logs'),
  clearCache: () => api.delete('/admin/system/cache'),
};

// Banner API for dynamic hero banners
export const bannerAPI = {
  getAllBanners: () => api.get('/banners'),
  getActiveBanners: () => api.get('/banners/active').catch(error => {
    console.error('Active banners fetch failed:', error);
    return { success: false, data: [], message: 'Unable to load banners' };
  }),
  createBanner: (bannerData) => {
    if (bannerData.image instanceof File) {
      const formData = new FormData();
      Object.entries(bannerData).forEach(([key, value]) => {
        formData.append(key, value);
      });
      return api.post('/banners', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    }
    return api.post('/banners', bannerData);
  },
  updateBanner: ({ id, ...bannerData }) => api.put(`/banners/${id}`, bannerData),
  deleteBanner: (id) => api.delete(`/banners/${id}`),
  toggleBannerStatus: (id) => api.patch(`/banners/${id}/toggle`),
};

// Content API for static pages
export const contentAPI = {
  getPage: (slug) => api.get(`/content/${slug}`),
  updatePage: (slug, content) => api.put(`/content/${slug}`, content),
  getFAQs: () => api.get('/content/faqs'),
  createFAQ: (faqData) => api.post('/content/faqs', faqData),
  updateFAQ: (id, faqData) => api.put(`/content/faqs/${id}`, faqData),
  deleteFAQ: (id) => api.delete(`/content/faqs/${id}`),
};

// Utility functions for API management
export const apiUtils = {
  // Check if server is running
  checkServerConnection: async () => {
    try {
      const response = await axios.get('http://localhost:5000/health', { timeout: 5000 });
      return { connected: true, status: response.status };
    } catch (error) {
      return {
        connected: false,
        error: error.code || error.message,
        suggestion: 'Make sure the backend server is running on http://localhost:5000'
      };
    }
  },

  // Get current API configuration
  getApiConfig: () => ({
    baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
    timeout: 10000,
    headers: {
      'Content-Type': 'application/json',
    }
  }),

  // Validate API endpoints (useful for debugging)
  validateEndpoints: async () => {
    const endpoints = [
      '/products/featured',
      '/banners/active',
      '/health'
    ];

    const results = {};

    for (const endpoint of endpoints) {
      try {
        await axios.get(`http://localhost:5000/api${endpoint}`, { timeout: 3000 });
        results[endpoint] = { status: 'ok' };
      } catch (error) {
        results[endpoint] = {
          status: 'error',
          error: error.code || error.message
        };
      }
    }

    return results;
  }
};

// Offers API
export const offersAPI = {
  getOffers: () => api.get('/offers').catch(error => {
    console.error('Offers API fetch failed:', error);
    return { success: false, data: [], message: 'Unable to load offers' };
  }),
  getOffer: (id) => api.get(`/offers/${id}`),
  createOffer: (offerData) => api.post('/offers', offerData),
  updateOffer: (id, offerData) => api.put(`/offers/${id}`, offerData),
  deleteOffer: (id) => api.delete(`/offers/${id}`),
  toggleOfferStatus: (id, isActive) => api.patch(`/offers/${id}/status`, { isActive }),
};

// Combos API
export const combosAPI = {
  getCombos: () => api.get('/combos'),
  getCombo: (id) => api.get(`/combos/${id}`),
  createCombo: (comboData) => api.post('/combos', comboData),
  updateCombo: (id, comboData) => api.put(`/combos/${id}`, comboData),
  deleteCombo: (id) => api.delete(`/combos/${id}`),
  toggleComboStatus: (id, isActive) => api.patch(`/combos/${id}/status`, { isActive }),
};

// Export all API modules
export default {
  auth: authAPI,
  products: productsAPI,
  cart: cartAPI,
  wishlist: wishlistAPI,
  orders: ordersAPI,
  users: usersAPI,
  upload: uploadService,
  system: systemAPI,
  banners: bannerAPI,
  content: contentAPI,
  offers: offersAPI,
  combos: combosAPI,

  // Direct API instance for custom requests
  request: api,

  // Utility functions
  utils: apiUtils,
};
