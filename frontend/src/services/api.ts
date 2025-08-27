import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_CONFIG, API_ENDPOINTS, getApiUrl, getNetworkErrorMessage } from '../config/api';

// Enhanced TypeScript interfaces
export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string;
  address?: string;
  role: 'user' | 'admin' | 'restaurant_owner';
  is_active: boolean;
  created_at: string;
  avatar?: string;
  preferences?: {
    notifications: boolean;
    emailUpdates: boolean;
    darkMode: boolean;
    language: string;
  };
}

export interface Restaurant {
  id: string;
  name: string;
  description: string;
  cuisine_type: string;
  city: string;
  average_rating: number;
  total_reviews: number;
  price_range: '$' | '$$' | '$$$' | '$$$$';
  is_active: boolean;
  image?: string;
  operating_hours?: OperatingHours[];
  address?: string;
  phone?: string;
  website?: string;
  latitude?: number;
  longitude?: number;
  amenities?: string[];
  accepts_reservations?: boolean;
  accepts_orders?: boolean;
  has_delivery?: boolean;
  has_takeaway?: boolean;
}

export interface OperatingHours {
  day_of_week: number;
  open_time: string;
  close_time: string;
  is_open: boolean;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  category_name: string;
  is_vegetarian: boolean;
  is_available: boolean;
  image?: string;
  preparation_time?: number;
  calories?: number;
  allergens?: string[];
  ingredients?: string[];
  spice_level?: number;
  is_featured?: boolean;
  is_popular?: boolean;
}

export interface Reservation {
  id: string;
  restaurantName: string;
  restaurantImage?: string;
  date: string;
  time: string;
  partySize: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  specialRequests?: string;
  createdAt: string;
  restaurantId?: string;
  tableNumber?: string;
  contactName?: string;
  contactPhone?: string;
  contactEmail?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  restaurantName: string;
  restaurantImage?: string;
  totalAmount: number;
  currency: string;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
  deliveryAddress: string;
  deliveryInstructions?: string;
  estimatedDeliveryTime: string;
  createdAt: string;
  items: OrderItem[];
  subtotal?: number;
  tax?: number;
  deliveryFee?: number;
  tip?: number;
  paymentMethod?: string;
  paymentStatus?: 'pending' | 'paid' | 'failed';
}

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  customization?: any;
  specialInstructions?: string[];
}

export interface Review {
  id: string;
  rating: number;
  comment: string;
  created_at: string;
  user: {
    id: string;
    first_name: string;
    last_name: string;
    avatar?: string;
  };
  restaurant_id?: string;
  menu_item_id?: string;
  images?: string[];
  helpful_count?: number;
  is_verified?: boolean;
}

// Request/Response interfaces
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  phone?: string;
  address?: string;
}

export interface CreateReservationRequest {
  restaurant_id: string;
  reservation_date: string;
  reservation_time: string;
  party_size: number;
  special_requests?: string;
  contact_name?: string;
  contact_phone?: string;
  contact_email?: string;
}

export interface CreateOrderRequest {
  restaurant_id: string;
  items: Array<{
    menu_item_id: string;
    quantity: number;
    customization?: any;
    special_instructions?: string[];
  }>;
  delivery_address: string;
  delivery_instructions?: string;
  payment_method?: string;
  tip_amount?: number;
}

export interface ApiResponse<T> {
  status: 'success' | 'error';
  data?: T;
  message?: string;
  errors?: any[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface SearchParams extends PaginationParams {
  query?: string;
  city?: string;
  cuisine_type?: string;
  price_range?: string;
  rating?: number;
  is_open?: boolean;
  has_delivery?: boolean;
  has_takeaway?: boolean;
  accepts_reservations?: boolean;
}

// Enhanced API Service with advanced features
class ApiService {
  private api: AxiosInstance;
  private token: string | null = null;
  private refreshTokenTimeout: NodeJS.Timeout | null = null;
  private isRefreshing = false;
  private failedQueue: Array<{
    resolve: (value?: any) => void;
    reject: (error?: any) => void;
  }> = [];
  private retryAttempts = 3; // Number of retry attempts for 5xx errors

  constructor() {
    this.api = axios.create({
      baseURL: API_CONFIG.BASE_URL,
      timeout: API_CONFIG.TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    this.setupInterceptors();
    this.loadToken();
  }

  private setupInterceptors() {
    // Request interceptor
    this.api.interceptors.request.use(
      async (config) => {
        // Add auth token if available
        if (this.token) {
          config.headers.Authorization = `Bearer ${this.token}`;
        }
        
        // Add retry metadata
        (config as any).metadata = { retryCount: 0 };
        
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.api.interceptors.response.use(
      (response) => {
        return response;
      },
      async (error) => {
        const originalRequest = error.config;
        
        // Check if we should retry the request
        if (error.response?.status >= 500 && originalRequest && (originalRequest as any).metadata?.retryCount < this.retryAttempts) {
          (originalRequest as any).metadata.retryCount++;
          
          // Exponential backoff
          const delay = Math.pow(2, (originalRequest as any).metadata.retryCount) * 1000;
          await new Promise(resolve => setTimeout(resolve, delay));
          
          return this.api.request(originalRequest);
        }
        
        // Handle token refresh
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;
          
          try {
            const newToken = await this.refreshToken();
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return this.api.request(originalRequest);
          } catch (refreshError) {
            await this.logout();
            return Promise.reject(refreshError);
          }
        }
        
        return Promise.reject(error);
      }
    );
  }

  private async loadToken(): Promise<void> {
    try {
      this.token = await AsyncStorage.getItem('auth_token');
      if (this.token) {
        this.setupTokenRefresh();
      }
    } catch (error) {
      console.error('Error loading token:', error);
    }
  }

  private async saveToken(token: string): Promise<void> {
    try {
      this.token = token;
      await AsyncStorage.setItem('auth_token', token);
      this.setupTokenRefresh();
    } catch (error) {
      console.error('Error saving token:', error);
    }
  }

  private async removeToken(): Promise<void> {
    try {
      this.token = null;
      await AsyncStorage.removeItem('auth_token');
      await AsyncStorage.removeItem('refresh_token');
      await AsyncStorage.removeItem('user_data');
      
      if (this.refreshTokenTimeout) {
        clearTimeout(this.refreshTokenTimeout);
        this.refreshTokenTimeout = null;
      }
    } catch (error) {
      console.error('Error removing token:', error);
    }
  }

  private async refreshToken(): Promise<string> {
    try {
      const refreshToken = await AsyncStorage.getItem('refresh_token');
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      const response = await axios.post(getApiUrl(API_ENDPOINTS.REFRESH_TOKEN), {
        refresh_token: refreshToken,
      });

      const { token, refresh_token } = response.data.data;
      await this.saveToken(token);
      await AsyncStorage.setItem('refresh_token', refresh_token);

      return token;
    } catch (error) {
      console.error('Token refresh failed:', error);
      throw error;
    }
  }

  private setupTokenRefresh() {
    // Refresh token 5 minutes before expiry
    const tokenExpiry = 24 * 60 * 60 * 1000; // 24 hours
    const refreshTime = tokenExpiry - (5 * 60 * 1000); // 5 minutes before expiry

    if (this.refreshTokenTimeout) {
      clearTimeout(this.refreshTokenTimeout);
    }

    this.refreshTokenTimeout = setTimeout(async () => {
      try {
        await this.refreshToken();
      } catch (error) {
        console.error('Automatic token refresh failed:', error);
        await this.logout();
      }
    }, refreshTime);
  }

  // Enhanced authentication methods
  async login(credentials: LoginRequest): Promise<ApiResponse<{ user: User; token: string; refresh_token: string }>> {
    try {
      const response = await this.api.post(API_ENDPOINTS.LOGIN, credentials);
      const { user, token, refresh_token } = response.data.data;
      
      await this.saveToken(token);
      await AsyncStorage.setItem('refresh_token', refresh_token);
      await AsyncStorage.setItem('user_data', JSON.stringify(user));

      return response.data;
    } catch (error: any) {
      throw new Error(getNetworkErrorMessage(error));
    }
  }

  async register(userData: RegisterRequest): Promise<ApiResponse<{ user: User; token: string; refresh_token: string }>> {
    try {
      const response = await this.api.post(API_ENDPOINTS.REGISTER, userData);
      const { user, token, refresh_token } = response.data.data;
      
      await this.saveToken(token);
      await AsyncStorage.setItem('refresh_token', refresh_token);
      await AsyncStorage.setItem('user_data', JSON.stringify(user));

      return response.data;
    } catch (error: any) {
      throw new Error(getNetworkErrorMessage(error));
    }
  }

  async logout(): Promise<void> {
    try {
      if (this.token) {
        await this.api.post(API_ENDPOINTS.LOGOUT);
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      await this.removeToken();
    }
  }

  // Enhanced restaurant methods
  async getRestaurants(params?: SearchParams): Promise<ApiResponse<Restaurant[]>> {
    try {
      const response = await this.api.get(API_ENDPOINTS.RESTAURANTS, { params });
      return response.data;
    } catch (error: any) {
      throw new Error(getNetworkErrorMessage(error));
    }
  }

  async getRestaurantDetails(id: string): Promise<ApiResponse<Restaurant & { reviews: Review[]; menu_categories: string[] }>> {
    try {
      const response = await this.api.get(API_ENDPOINTS.RESTAURANT_DETAILS(id));
      return response.data;
    } catch (error: any) {
      throw new Error(getNetworkErrorMessage(error));
    }
  }

  async getRestaurantMenu(id: string, category?: string): Promise<ApiResponse<MenuItem[]>> {
    try {
      const params = category ? { category } : {};
      const response = await this.api.get(API_ENDPOINTS.RESTAURANT_MENU(id), { params });
      return response.data;
    } catch (error: any) {
      throw new Error(getNetworkErrorMessage(error));
    }
  }

  // Enhanced reservation methods
  async getReservations(params?: PaginationParams & { status?: string; date?: string }): Promise<ApiResponse<Reservation[]>> {
    try {
      const response = await this.api.get(API_ENDPOINTS.RESERVATIONS, { params });
      return response.data;
    } catch (error: any) {
      throw new Error(getNetworkErrorMessage(error));
    }
  }

  async getReservationDetails(id: string): Promise<ApiResponse<Reservation>> {
    try {
      const response = await this.api.get(`${API_ENDPOINTS.RESERVATIONS}/${id}`);
      return response.data;
    } catch (error: any) {
      throw new Error(getNetworkErrorMessage(error));
    }
  }

  async createReservation(data: CreateReservationRequest): Promise<ApiResponse<Reservation>> {
    try {
      const response = await this.api.post(API_ENDPOINTS.CREATE_RESERVATION, data);
      return response.data;
    } catch (error: any) {
      throw new Error(getNetworkErrorMessage(error));
    }
  }

  async updateReservation(id: string, data: Partial<CreateReservationRequest>): Promise<ApiResponse<Reservation>> {
    try {
      const response = await this.api.put(API_ENDPOINTS.UPDATE_RESERVATION(id), data);
      return response.data;
    } catch (error: any) {
      throw new Error(getNetworkErrorMessage(error));
    }
  }

  async cancelReservation(id: string): Promise<ApiResponse<{ message: string }>> {
    try {
      const response = await this.api.delete(API_ENDPOINTS.CANCEL_RESERVATION(id));
      return response.data;
    } catch (error: any) {
      throw new Error(getNetworkErrorMessage(error));
    }
  }

  // Enhanced order methods
  async getOrders(params?: PaginationParams & { status?: string; restaurant_id?: string }): Promise<ApiResponse<Order[]>> {
    try {
      const response = await this.api.get(API_ENDPOINTS.ORDERS, { params });
      return response.data;
    } catch (error: any) {
      throw new Error(getNetworkErrorMessage(error));
    }
  }

  async getOrderDetails(id: string): Promise<ApiResponse<Order>> {
    try {
      const response = await this.api.get(API_ENDPOINTS.ORDER_DETAILS(id));
      return response.data;
    } catch (error: any) {
      throw new Error(getNetworkErrorMessage(error));
    }
  }

  async createOrder(data: CreateOrderRequest): Promise<ApiResponse<Order>> {
    try {
      const response = await this.api.post(API_ENDPOINTS.CREATE_ORDER, data);
      return response.data;
    } catch (error: any) {
      throw new Error(getNetworkErrorMessage(error));
    }
  }

  async trackOrder(id: string): Promise<ApiResponse<any>> {
    try {
      const response = await this.api.get(API_ENDPOINTS.TRACK_ORDER(id));
      return response.data;
    } catch (error: any) {
      throw new Error(getNetworkErrorMessage(error));
    }
  }

  async cancelOrder(id: string): Promise<ApiResponse<{ message: string }>> {
    try {
      const response = await this.api.delete(`${API_ENDPOINTS.ORDERS}/${id}`);
      return response.data;
    } catch (error: any) {
      throw new Error(getNetworkErrorMessage(error));
    }
  }

  // Enhanced user methods
  async getUserProfile(): Promise<ApiResponse<User>> {
    try {
      const response = await this.api.get(API_ENDPOINTS.USER_PROFILE);
      return response.data;
    } catch (error: any) {
      throw new Error(getNetworkErrorMessage(error));
    }
  }

  async updateUserProfile(data: Partial<User>): Promise<ApiResponse<User>> {
    try {
      const response = await this.api.put(API_ENDPOINTS.UPDATE_PROFILE, data);
      return response.data;
    } catch (error: any) {
      throw new Error(getNetworkErrorMessage(error));
    }
  }

  // Enhanced search methods
  async searchRestaurants(query: string, filters?: SearchParams): Promise<ApiResponse<Restaurant[]>> {
    try {
      const params = { query, ...filters };
      const response = await this.api.get(API_ENDPOINTS.SEARCH_RESTAURANTS, { params });
      return response.data;
    } catch (error: any) {
      throw new Error(getNetworkErrorMessage(error));
    }
  }

  async searchMenuItems(query: string, restaurant_id?: string): Promise<ApiResponse<MenuItem[]>> {
    try {
      const params = { query, restaurant_id };
      const response = await this.api.get(API_ENDPOINTS.SEARCH_MENU, { params });
      return response.data;
    } catch (error: any) {
      throw new Error(getNetworkErrorMessage(error));
    }
  }

  // Enhanced review methods
  async getRestaurantReviews(restaurantId: string, params?: PaginationParams): Promise<ApiResponse<Review[]>> {
    try {
      const response = await this.api.get(`${API_ENDPOINTS.REVIEWS}?restaurant_id=${restaurantId}`, { params });
      return response.data;
    } catch (error: any) {
      throw new Error(getNetworkErrorMessage(error));
    }
  }

  async createReview(data: {
    restaurant_id?: string;
    menu_item_id?: string;
    rating: number;
    comment: string;
    images?: string[];
  }): Promise<ApiResponse<Review>> {
    try {
      const response = await this.api.post(API_ENDPOINTS.REVIEWS, data);
      return response.data;
    } catch (error: any) {
      throw new Error(getNetworkErrorMessage(error));
    }
  }

  // Utility methods
  async healthCheck(): Promise<boolean> {
    try {
      const response = await this.api.get(API_ENDPOINTS.HEALTH);
      return response.status === 200;
    } catch (error) {
      console.error('Health check failed:', error);
      return false;
    }
  }

  isAuthenticated(): boolean {
    return !!this.token;
  }

  getToken(): string | null {
    return this.token;
  }

  // Real-time methods (for future WebSocket implementation)
  async subscribeToOrderUpdates(orderId: string, callback: (update: any) => void): Promise<void> {
    // This would be implemented with WebSocket or Server-Sent Events
    console.log(`Subscribing to order updates for order ${orderId}`);
  }

  async subscribeToReservationUpdates(reservationId: string, callback: (update: any) => void): Promise<void> {
    // This would be implemented with WebSocket or Server-Sent Events
    console.log(`Subscribing to reservation updates for reservation ${reservationId}`);
  }

  // Cache management
  async clearCache(): Promise<void> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter(key => key.startsWith('cache_'));
      await AsyncStorage.multiRemove(cacheKeys);
      console.log('Cache cleared successfully');
    } catch (error) {
      console.error('Error clearing cache:', error);
    }
  }

  // Offline support
  async saveForOffline(key: string, data: any): Promise<void> {
    try {
      await AsyncStorage.setItem(`offline_${key}`, JSON.stringify(data));
    } catch (error) {
      console.error('Error saving offline data:', error);
    }
  }

  async getOfflineData(key: string): Promise<any | null> {
    try {
      const data = await AsyncStorage.getItem(`offline_${key}`);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error getting offline data:', error);
      return null;
    }
  }
}

// Export singleton instance
export const apiService = new ApiService();
export default apiService;
