import { Product, WishlistItem, PriceAlert, SystemNotification, DashboardStats, SearchHistoryItem, User } from './types';

// Simple API client around fetch
const API_URL = ''; // local to the host

export async function apiRequest<T>(
  endpoint: string,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET',
  body?: any,
  token?: string | null
): Promise<T> {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export const api = {
  // Auth
  register: (name: string, email: string, pass: string) => 
    apiRequest<{ token: string; user: User }>('/api/auth/register', 'POST', { name, email, password: pass }),
  
  login: (email: string, pass: string) => 
    apiRequest<{ token: string; user: User }>('/api/auth/login', 'POST', { email, password: pass }),
  
  me: (token: string) => 
    apiRequest<{ user: User }>('/api/auth/me', 'GET', undefined, token),

  // Products
  search: (query: string, token?: string | null) => 
    apiRequest<{ products: Product[] }>(`/api/products/search?q=${encodeURIComponent(query)}`, 'GET', undefined, token),
  
  popular: () => 
    apiRequest<{ products: Product[] }>('/api/products/popular'),
  
  getProduct: (id: string) => 
    apiRequest<{ product: Product }>(`/api/products/${id}`),

  // Wishlist
  getWishlist: (token: string) => 
    apiRequest<{ wishlist: WishlistItem[] }>('/api/wishlist', 'GET', undefined, token),
  
  addToWishlist: (productId: string, targetPrice?: number, token?: string | null) => 
    apiRequest<{ item: WishlistItem; message: string }>('/api/wishlist/add', 'POST', { productId, targetPrice }, token),
  
  removeFromWishlist: (id: string, token: string) => 
    apiRequest<{ success: boolean; message: string }>(`/api/wishlist/remove/${id}`, 'DELETE', undefined, token),

  // Alerts
  getAlerts: (token: string) => 
    apiRequest<{ alerts: PriceAlert[] }>('/api/alerts', 'GET', undefined, token),
  
  createAlert: (productId: string, targetPrice: number, token: string) => 
    apiRequest<{ alert: PriceAlert; message: string }>('/api/alerts/create', 'POST', { productId, targetPrice }, token),
  
  deleteAlert: (id: string, token: string) => 
    apiRequest<{ success: boolean; message: string }>(`/api/alerts/delete/${id}`, 'DELETE', undefined, token),

  // History
  getHistory: (token: string) => 
    apiRequest<{ history: SearchHistoryItem[] }>('/api/history', 'GET', undefined, token),
  
  clearHistory: (token: string) => 
    apiRequest<{ success: boolean; message: string }>('/api/history/clear', 'DELETE', undefined, token),

  // Notifications
  getNotifications: (token: string) => 
    apiRequest<{ notifications: SystemNotification[] }>('/api/notifications', 'GET', undefined, token),
  
  markAsRead: (id: string, token: string) => 
    apiRequest<{ success: boolean }>(`/api/notifications/read/${id}`, 'PUT', undefined, token),
  
  markAllAsRead: (token: string) => 
    apiRequest<{ success: boolean; message: string }>('/api/notifications/read-all', 'PUT', undefined, token),

  // Dashboard Analytics
  getAnalytics: (token: string) => 
    apiRequest<{
      stats: DashboardStats;
      categoryDistribution: { category: string; count: number }[];
      monthlySavings: { month: string; savings: number }[];
    }>('/api/dashboard/analytics', 'GET', undefined, token),

  // AI recommendations (Gemini prompt on Express backend)
  getAiRecommendations: (currentProductTitle?: string, category?: string) => 
    apiRequest<{ recommendations: { title: string; reason: string; priceRange: string; badge: string }[]; isSandboxFallback?: boolean }>(
      '/api/gemini/recommendations', 
      'POST', 
      { currentProductTitle, category }
    ),
};
