/**
 * Types for SmartPrice AI Comparison Platform
 */

export interface ProductPrice {
  storeName: string;
  price: number;
  originalPrice: number;
  discount: number;
  rating: number;
  productUrl: string;
  isBestDeal?: boolean;
}

export interface Product {
  id: string;
  title: string;
  description: string;
  image: string;
  category: string;
  rating: number;
  reviewCount: number;
  brand: string;
  specifications: { [key: string]: string };
  stores: ProductPrice[];
  priceTrend: { date: string; avgPrice: number; lowestPrice: number }[];
  lowestPrice: number;
  highestPrice: number;
  averagePrice: number;
}

export interface WishlistItem {
  id: string;
  productId: string;
  productTitle: string;
  productImage: string;
  category: string;
  addedAt: string;
  targetPrice?: number;
  isAlertActive: boolean;
}

export interface PriceAlert {
  id: string;
  productId: string;
  productTitle: string;
  targetPrice: number;
  currentPrice: number;
  triggered: boolean;
  createdAt: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  createdAt: string;
}

export interface SearchHistoryItem {
  query: string;
  timestamp: string;
  resultsCount: number;
}

export interface DashboardStats {
  totalSearches: number;
  productsTracked: number;
  wishlistCount: number;
  priceDropsDetected: number;
  estimatedSavings: number;
}

export interface SystemNotification {
  id: string;
  title: string;
  message: string;
  type: 'price_drop' | 'deal_alert' | 'system';
  userId: string;
  read: boolean;
  createdAt: string;
}
