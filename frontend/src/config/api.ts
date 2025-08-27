// API Configuration
// IMPORTANT: Change this IP address to your computer's IP address
// To find your IP address:
// - Windows: Run 'ipconfig' in Command Prompt
// - Mac/Linux: Run 'ifconfig' in Terminal
// Look for your local IP (usually starts with 192.168.x.x or 10.0.x.x)

export const API_CONFIG = {
  // Development - Change this to your computer's IP address
  BASE_URL: 'http://192.168.1.11:4000',
  
  // Production (when you deploy)
  // BASE_URL: 'https://your-production-domain.com',
  
  // Local development (if using Android emulator)
  // BASE_URL: 'http://10.0.2.2:4000',
  
  // Local development (if using iOS simulator)
  // BASE_URL: 'http://localhost:4000',
  
  TIMEOUT: 10000, // 10 seconds
  RETRY_ATTEMPTS: 3,
};

// API Endpoints
export const API_ENDPOINTS = {
  // Auth
  LOGIN: '/api/v1/auth/login',
  REGISTER: '/api/v1/auth/register',
  LOGOUT: '/api/v1/auth/logout',
  REFRESH_TOKEN: '/api/v1/auth/refresh',
  
  // Restaurants
  RESTAURANTS: '/api/v1/restaurants',
  RESTAURANT_DETAILS: (id: string) => `/api/v1/restaurants/${id}`,
  RESTAURANT_MENU: (id: string) => `/api/v1/restaurants/${id}/menu`,
  
  // Reservations
  RESERVATIONS: '/api/v1/reservations',
  CREATE_RESERVATION: '/api/v1/reservations',
  UPDATE_RESERVATION: (id: string) => `/api/v1/reservations/${id}`,
  CANCEL_RESERVATION: (id: string) => `/api/v1/reservations/${id}`,
  
  // Orders
  ORDERS: '/api/v1/orders',
  CREATE_ORDER: '/api/v1/orders',
  ORDER_DETAILS: (id: string) => `/api/v1/orders/${id}`,
  TRACK_ORDER: (id: string) => `/api/v1/orders/${id}/track`,
  
  // User
  USER_PROFILE: '/api/v1/users/profile',
  UPDATE_PROFILE: '/api/v1/users/profile',
  
  // Search
  SEARCH_RESTAURANTS: '/api/v1/search/restaurants',
  SEARCH_MENU: '/api/v1/search/menu',
  
  // Menu
  MENU_ITEMS: '/api/v1/menu',
  
  // Reviews
  REVIEWS: '/api/v1/reviews',
  
  // Health check
  HEALTH: '/health',
  DB_TEST: '/api/db-test',
};

// Helper function to get full API URL
export const getApiUrl = (endpoint: string): string => {
  return `${API_CONFIG.BASE_URL}${endpoint}`;
};

// Helper function to check if API is reachable
export const checkApiConnection = async (): Promise<boolean> => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    const response = await fetch(getApiUrl(API_ENDPOINTS.HEALTH), {
      method: 'GET',
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    return response.ok;
  } catch (error) {
    console.error('API connection check failed:', error);
    return false;
  }
};

// Error messages for common API issues
export const API_ERROR_MESSAGES = {
  CONNECTION_FAILED: 'Unable to connect to the server. Please check your internet connection and try again.',
  INVALID_IP: 'Invalid IP address configuration. Please update the API_CONFIG.BASE_URL in src/config/api.ts',
  SERVER_DOWN: 'The server is currently unavailable. Please try again later.',
  TIMEOUT: 'Request timed out. Please check your connection and try again.',
  UNAUTHORIZED: 'You are not authorized to perform this action. Please log in again.',
  NOT_FOUND: 'The requested resource was not found.',
  SERVER_ERROR: 'An error occurred on the server. Please try again later.',
};

// Network status helper
export const getNetworkErrorMessage = (error: any): string => {
  if (error.code === 'NETWORK_ERROR') {
    return API_ERROR_MESSAGES.CONNECTION_FAILED;
  }
  if (error.code === 'TIMEOUT') {
    return API_ERROR_MESSAGES.TIMEOUT;
  }
  if (error.response?.status === 401) {
    return API_ERROR_MESSAGES.UNAUTHORIZED;
  }
  if (error.response?.status === 404) {
    return API_ERROR_MESSAGES.NOT_FOUND;
  }
  if (error.response?.status >= 500) {
    return API_ERROR_MESSAGES.SERVER_ERROR;
  }
  return error.message || API_ERROR_MESSAGES.SERVER_ERROR;
};
