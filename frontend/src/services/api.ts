import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        try {
          const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refreshToken,
          });
          
          const { token } = response.data.data;
          localStorage.setItem('token', token);
          
          // Retry the original request
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        } catch (refreshError) {
          // Refresh failed, redirect to login
          localStorage.removeItem('token');
          localStorage.removeItem('refreshToken');
          window.location.href = '/login';
        }
      }
    }
    
    return Promise.reject(error);
  }
);

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  restaurant: {
    name: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    latitude?: number;
    longitude?: number;
  };
  user: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  };
  brandProfile?: {
    cuisineTypes: string[];
    dietaryRestrictions: string[];
    priceRangeMin?: number;
    priceRangeMax?: number;
    priceRangeCurrency?: string;
  };
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  restaurant?: {
    id: string;
    name: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    brandProfile?: any;
  };
}

export const authAPI = {
  login: async (data: LoginData) => {
    const response = await api.post('/auth/login', data);
    return response.data;
  },
  
  register: async (data: RegisterData) => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },
  
  getCurrentUser: async (): Promise<{ data: User }> => {
    const response = await api.get('/auth/me');
    return response.data;
  },
  
  refreshToken: async (refreshToken: string) => {
    const response = await api.post('/auth/refresh', { refreshToken });
    return response.data;
  },
};

export const restaurantAPI = {
  getRestaurant: async () => {
    const response = await api.get('/restaurants');
    return response.data;
  },
  
  updateRestaurant: async (data: any) => {
    const response = await api.put('/restaurants', data);
    return response.data;
  },
  
  getBrandProfile: async () => {
    const response = await api.get('/restaurants/brand-profile');
    return response.data;
  },
  
  updateBrandProfile: async (data: any) => {
    const response = await api.put('/restaurants/brand-profile', data);
    return response.data;
  },
};

export const forecastAPI = {
  generateForecast: async (date: string) => {
    const response = await api.post('/forecasts/generate', { date });
    return response.data;
  },
  
  getForecast: async (date: string) => {
    const response = await api.get(`/forecasts/${date}`);
    return response.data;
  },
  
  getForecasts: async (startDate?: string, endDate?: string) => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    const response = await api.get(`/forecasts?${params.toString()}`);
    return response.data;
  },
  
  getForecastAccuracy: async (days?: number) => {
    const params = days ? `?days=${days}` : '';
    const response = await api.get(`/forecasts/analytics/accuracy${params}`);
    return response.data;
  },
};

export const posAPI = {
  uploadData: async (file: File, provider: string) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('provider', provider);
    
    const response = await api.post('/pos/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  
  getStats: async () => {
    const response = await api.get('/pos/stats');
    return response.data;
  },
  
  getData: async (startDate?: string, endDate?: string, limit?: number) => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    if (limit) params.append('limit', limit.toString());
    
    const response = await api.get(`/pos/data?${params.toString()}`);
    return response.data;
  },
  
  validateData: async (file: File, provider: string) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('provider', provider);
    
    const response = await api.post('/pos/validate', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  
  getProviders: async () => {
    const response = await api.get('/pos/providers');
    return response.data;
  },
};

export const vendorAPI = {
  getOffers: async () => {
    // This would be implemented when we have vendor offer endpoints
    const response = await api.get('/vendor/offers');
    return response.data;
  },
  
  parseEmail: async (emailContent: any) => {
    const response = await api.post('/vendor/parse-email', emailContent);
    return response.data;
  },
};

export const jobAPI = {
  getStatus: async () => {
    const response = await api.get('/jobs/status');
    return response.data;
  },
  
  cleanup: async () => {
    const response = await api.post('/jobs/cleanup');
    return response.data;
  },
};

export default api;