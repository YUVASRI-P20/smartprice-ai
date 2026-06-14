import { useState, useEffect, useCallback, useRef, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, Shield, Bell, Star, ArrowLeft, Heart, 
  Sparkles, ShieldAlert, LineChart, Cpu, Layers, 
  ExternalLink, TrendingDown, HelpCircle, ChevronDown, CheckCircle2,
  Trash2, Mail, Lock, User as UserIcon, UserCheck, ShieldCheck, Tag, Zap, Compass, AlertCircle,
  RefreshCw
} from 'lucide-react';

import { Product, WishlistItem, PriceAlert, SystemNotification, DashboardStats, SearchHistoryItem, User } from './types';
import { api } from './api';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProductCard from './components/ProductCard';
import { SavingsLineChart, CategoryDonutChart, MonthlySavingsBarChart } from './components/SvgCharts';

export default function App() {
  // Navigation & User session states
  const [currentTab, setTab] = useState<string>('landing');
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('smartprice_token'));
  const [user, setUser] = useState<User | null>(null);

  // Core Product Lists & Active detail states
  const [products, setProducts] = useState<Product[]>([]);
  const [popularProducts, setPopularProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Wishlists / Alerts / History / Notifications states
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [alerts, setAlerts] = useState<PriceAlert[]>([]);
  const [notifications, setNotifications] = useState<SystemNotification[]>([]);
  const [history, setHistory] = useState<SearchHistoryItem[]>([]);
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
  const [donutData, setDonutData] = useState<{ category: string; count: number }[]>([]);
  const [barData, setBarData] = useState<{ month: string; savings: number }[]>([]);

  // Filtering & Sorting State on Search Page
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [maxPrice, setMaxPrice] = useState<number>(150000);
  const [activeBrand, setActiveBrand] = useState<string>('All');
  const [activeStore, setActiveStore] = useState<string>('All');
  const [sortBy, setSortBy] = useState<string>('best-deal');

  // AI Recommendations state
  const [aiRecommendations, setAiRecommendations] = useState<{ title: string; reason: string; priceRange: string; badge: string }[]>([]);
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);

  // Authentication Forms states
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');

  // UI state feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'info' | 'error'>('success');
  const [searchLoading, setSearchLoading] = useState<boolean>(false);
  const [detailsLoading, setDetailsLoading] = useState<boolean>(false);
  const [alertTargetPrice, setAlertTargetPrice] = useState<string>('');
  const [showConfigAlertModal, setShowConfigAlertModal] = useState<boolean>(false);

  // Search suggestion overlay state
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
  const [popularSuggestions] = useState(['iPhone 15 Pro Max', 'Sony Headphones', 'PlayStation 5 Slim', 'MacBook Air M3', 'Galaxy S24 Ultra']);

  // FAQ collapses
  const [faqOpened, setFaqOpened] = useState<{ [id: number]: boolean }>({ 0: true });

  // ----------------------------------------------------
  // ACTIONABLE REUSABLE TOASTS
  // ----------------------------------------------------
  const showToast = useCallback((msg: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  }, []);

  // ----------------------------------------------------
  // DATA POLLING & SYNCHRONIZATIONS
  // ----------------------------------------------------
  
  // Fetch active user profile
  useEffect(() => {
    const fetchProfile = async () => {
      if (token) {
        try {
          const res = await api.me(token);
          if (res.user) {
            setUser(res.user);
          } else {
            setToken(null);
            localStorage.removeItem('smartprice_token');
          }
        } catch (err) {
          setToken(null);
          localStorage.removeItem('smartprice_token');
        }
      }
    };
    fetchProfile();
  }, [token]);

  // Sync user databases (Wishlist, alerts, notifications, history, analytics)
  const syncUserData = useCallback(async () => {
    if (!token) return;
    try {
      const [wishRes, alertRes, notifRes, histRes, analyticRes] = await Promise.all([
        api.getWishlist(token),
        api.getAlerts(token),
        api.getNotifications(token),
        api.getHistory(token),
        api.getAnalytics(token)
      ]);

      setWishlist(wishRes.wishlist);
      setAlerts(alertRes.alerts);
      setNotifications(notifRes.notifications);
      setHistory(histRes.history);
      
      if (analyticRes.stats) {
        setDashboardStats(analyticRes.stats);
        setDonutData(analyticRes.categoryDistribution);
        setBarData(analyticRes.monthlySavings);
      }
    } catch (err: any) {
      console.error('Error syncing databases', err);
    }
  }, [token]);

  // Sync on mount & database state transitions
  useEffect(() => {
    if (token) {
      syncUserData();
    }
  }, [token, syncUserData]);

  // Load Popular Catalog
  useEffect(() => {
    const fetchPopular = async () => {
      try {
        const res = await api.popular();
        setPopularProducts(res.products);
      } catch (err) {
        console.error('Error loading catalogues', err);
      }
    };
    fetchPopular();
  }, []);

  // ----------------------------------------------------
  // AUTHENTICATION CONTROLS
  // ----------------------------------------------------
  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!emailInput || !passwordInput) {
      setAuthError('Please fill in all credentials fields');
      return;
    }

    try {
      if (authMode === 'signin') {
        const res = await api.login(emailInput, passwordInput);
        setToken(res.token);
        localStorage.setItem('smartprice_token', res.token);
        setUser(res.user);
        showToast(`Welcome back, ${res.user.name}!`, 'success');
        setTab('landing');
      } else {
        if (!nameInput) {
          setAuthError('Please provide your name');
          return;
        }
        const res = await api.register(nameInput, emailInput, passwordInput);
        setToken(res.token);
        localStorage.setItem('smartprice_token', res.token);
        setUser(res.user);
        showToast(`Registration successful! Welcome, ${res.user.name}.`, 'success');
        setTab('landing');
      }
      // Reset inputs
      setEmailInput('');
      setPasswordInput('');
      setNameInput('');
    } catch (err: any) {
      setAuthError(err.message || 'Authorization failed, please verify details');
    }
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('smartprice_token');
    setWishlist([]);
    setAlerts([]);
    setNotifications([]);
    setHistory([]);
    setDashboardStats(null);
    showToast('Signed out successfully', 'info');
    setTab('landing');
  };

  // ----------------------------------------------------
  // INTELLIGENT SEARCH CONTROLS
  // ----------------------------------------------------
  const triggerCompareSearch = async (queryToSearch: string) => {
    if (!queryToSearch.trim()) return;
    setSearchLoading(true);
    setShowSuggestions(false);
    setSearchQuery(queryToSearch);
    setTab('search');

    try {
      const res = await api.search(queryToSearch, token);
      setSearchResults(res.products);
      
      // Update history and stats dynamically
      if (token) {
        syncUserData();
      }
      
      if (res.products.length === 0) {
        showToast('No immediate products found. Fallback crawler active.', 'info');
      }
    } catch (err) {
      showToast('Crowdsourced compare index failed. Try again.', 'error');
    } finally {
      setSearchLoading(false);
    }
  };

  const handleProductSelect = async (product: Product) => {
    setSelectedProduct(product);
    setDetailsLoading(true);
    setTab('detail');
    setIsAiLoading(true);
    setAlertTargetPrice('');

    try {
      // Pull dynamic AI Recommended items from Gemini on the server side
      const recsRes = await api.getAiRecommendations(product.title, product.category);
      setAiRecommendations(recsRes.recommendations);
    } catch (e) {
      console.error('Failed to parse Gemini Recommendations', e);
    } finally {
      setIsAiLoading(false);
      setDetailsLoading(false);
    }
  };

  // ----------------------------------------------------
  // WISHLIST & ALERTS INTERACTIVE COMMANDS
  // ----------------------------------------------------
  const handleAddToWishlist = async (productId: string) => {
    if (!token) {
      showToast('Please sign in to save products to wishlist', 'info');
      setTab('auth');
      return;
    }

    try {
      const res = await api.addToWishlist(productId, undefined, token);
      showToast(res.message, 'success');
      syncUserData();
    } catch (err: any) {
      showToast(err.message || 'Action failed', 'error');
    }
  };

  const handleConfigureAlert = async () => {
    if (!token) {
      showToast('Please sign in to track price alerts', 'info');
      setTab('auth');
      return;
    }
    if (!selectedProduct) return;

    const targetNum = parseFloat(alertTargetPrice);
    if (isNaN(targetNum) || targetNum <= 0) {
      showToast('Please enter a valid target alert price', 'error');
      return;
    }

    try {
      const res = await api.addToWishlist(selectedProduct.id, targetNum, token);
      showToast(`Setalert active! We will track drops below ₹${targetNum.toLocaleString()}`, 'success');
      setShowConfigAlertModal(false);
      setAlertTargetPrice('');
      syncUserData();
    } catch (err: any) {
      showToast(err.message || 'Alert setup failed', 'error');
    }
  };

  const handleRemoveWishlist = async (id: string) => {
    if (!token) return;
    try {
      const res = await api.removeFromWishlist(id, token);
      showToast(res.message, 'info');
      syncUserData();
    } catch (err: any) {
      showToast('Failed to remove item', 'error');
    }
  };

  const handleCancelAlert = async (id: string) => {
    if (!token) return;
    try {
      const res = await api.deleteAlert(id, token);
      showToast(res.message, 'info');
      syncUserData();
    } catch (err: any) {
      showToast('Action failed', 'error');
    }
  };

  const handleNotificationRead = async (id: string) => {
    if (!token) return;
    try {
      await api.markAsRead(id, token);
      syncUserData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleNotificationReadAll = async () => {
    if (!token) return;
    try {
      await api.markAllAsRead(token);
      showToast('Cleared notifications inbox', 'success');
      syncUserData();
    } catch (err) {
      console.error(err);
    }
  };

  // ----------------------------------------------------
  // FILTERING AND SORTING EVALUATION (MEMOIZED)
  // ----------------------------------------------------
  const filteredProducts = searchResults.filter(p => {
    const cheapestPrice = Math.min(...p.stores.map(s => s.price));
    const passCategory = activeCategory === 'All' || p.category === activeCategory;
    const passPrice = cheapestPrice <= maxPrice;
    const passBrand = activeBrand === 'All' || p.brand.toLowerCase() === activeBrand.toLowerCase();
    const passStore = activeStore === 'All' || p.stores.some(s => s.storeName === activeStore);
    return passCategory && passPrice && passBrand && passStore;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    const aCheap = Math.min(...a.stores.map(s => s.price));
    const bCheap = Math.min(...b.stores.map(s => s.price));
    const aDiscount = Math.max(...a.stores.map(s => s.discount));
    const bDiscount = Math.max(...b.stores.map(s => s.discount));

    if (sortBy === 'lowest-price') {
      return aCheap - bCheap;
    } else if (sortBy === 'highest-price') {
      return bCheap - aCheap;
    } else if (sortBy === 'best-discount') {
      return bDiscount - aDiscount;
    } else if (sortBy === 'rating') {
      return b.rating - a.rating;
    }
    // Default best deal logic
    return bDiscount - aDiscount;
  });

  // Extract unique filter matrices from searched listings
  const categoriesList = ['All', ...Array.from(new Set(searchResults.map(p => p.category)))];
  const brandsList = ['All', ...Array.from(new Set(searchResults.map(p => p.brand)))];
  const storesList = ['All', 'Amazon', 'Flipkart', 'Croma', 'Reliance Digital', 'Vijay Sales'];

  return (
    <div className="min-h-screen bg-[#0F172A] text-[#F8FAFC] selection:bg-indigo-500/30 font-sans flex flex-col justify-between overflow-x-hidden">
      
      {/* Toast banner feedback popup */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className={`fixed right-6 top-6 z-50 px-5 py-3.5 rounded-2xl flex items-center gap-3 shadow-2xl border ${
              toastType === 'success' 
                ? 'bg-slate-900 border-emerald-500/30 text-emerald-300' 
                : toastType === 'error'
                ? 'bg-slate-900 border-red-500/30 text-red-300'
                : 'bg-slate-900 border-indigo-500/30 text-indigo-300'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="text-xs font-semibold">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Navbar */}
      <Navbar 
        currentTab={currentTab} 
        setTab={setTab} 
        user={user} 
        logout={handleLogout} 
        notifications={notifications}
        markNotificationRead={handleNotificationRead}
        markAllNotificationsRead={handleNotificationReadAll}
      />

      {/* Primary Application Screens Frame */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 text-left">
        <AnimatePresence mode="wait">
          
          {/* ==================================================== */}
          {/* 1. LANDING COMPONENT PAGE                           */}
          {/* ==================================================== */}
          {currentTab === 'landing' && (
            <motion.div 
              key="landing"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
              className="space-y-16 py-6"
            >
              {/* Dynamic decorative blobs in background */}
              <div className="absolute top-20 left-1/4 w-96 h-96 bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none" />
              <div className="absolute top-80 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-[120px] pointer-events-none" />

              {/* Main Hero Header */}
              <div className="text-center max-w-4xl mx-auto space-y-6 pt-10">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 font-mono text-[10px] uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" /> High-Fidelity Comparison AI Platform
                </div>
                <h1 className="font-display font-black text-4xl sm:text-6xl text-white tracking-tight leading-tight">
                  Compare Prices. <br className="hidden sm:inline" />
                  <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">Save Serious Money.</span>
                </h1>
                <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed">
                  Search across multiple shopping catalogs instantly. Compare verified live store quotes, configure price drops, and get alternative options powered by server-side Gemini intelligence.
                </p>

                {/* Animated Interactive Search Input container */}
                <div className="max-w-xl mx-auto relative pt-4" id="hero-search-area">
                  <div className="flex bg-slate-900/60 p-1.5 rounded-2xl border border-white/10 shadow-2xl focus-within:border-indigo-500/50 transition">
                    <div className="pl-3.5 flex items-center text-slate-400">
                      <Search className="w-5 h-5" />
                    </div>
                    <form 
                      onSubmit={(e) => {
                        e.preventDefault();
                        triggerCompareSearch(searchQuery);
                      }}
                      className="flex-1 flex"
                    >
                      <input 
                        type="text" 
                        value={searchQuery}
                        onChange={(e) => {
                          setSearchQuery(e.target.value);
                          setShowSuggestions(true);
                        }}
                        onFocus={() => setShowSuggestions(true)}
                        placeholder="Search products: Try 'iPhone 15 Pro Max', 'Sony XM5'..."
                        className="w-full bg-transparent px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none"
                      />
                      <button 
                        type="submit"
                        className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:opacity-90 px-5 rounded-xl text-xs font-semibold tracking-wide transition shadow-lg shadow-indigo-500/20"
                      >
                        Search Deals
                      </button>
                    </form>
                  </div>

                  {/* Smart Search autocomplete drop popup */}
                  {showSuggestions && (
                    <div className="absolute w-full mt-2 bg-[#1E293B]/95 backdrop-blur-md rounded-2xl border border-white/10 shadow-2xl z-50 text-left p-4">
                      <div>
                        <span className="text-[10px] text-slate-400 font-mono tracking-wider uppercase font-bold">Trending Queries</span>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {popularSuggestions.map((item, idx) => (
                            <button
                              key={idx}
                              onClick={() => {
                                triggerCompareSearch(item);
                              }}
                              className="px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-indigo-600 hover:text-white border border-white/5 text-xs text-slate-300 font-medium transition"
                            >
                              {item}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Verified Stores logos display row */}
              <div className="pt-2 text-center space-y-4">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Crawling prices across premium catalogs</span>
                <div className="flex flex-wrap justify-center gap-6 sm:gap-12 items-center opacity-40 text-sm font-semibold tracking-wide font-display text-slate-400">
                  <span className="hover:text-indigo-400 transition-colors cursor-default">AMAZON.IN</span>
                  <span className="hover:text-indigo-400 transition-colors cursor-default">FLIPKART</span>
                  <span className="hover:text-indigo-400 transition-colors cursor-default">CROMA RETAIL</span>
                  <span className="hover:text-indigo-400 transition-colors cursor-default">VIJAY SALES</span>
                  <span className="hover:text-indigo-400 transition-colors cursor-default">RELIANCE DIGITAL</span>
                </div>
              </div>

              {/* Startup Portfolio Statistics widget */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-5xl mx-auto pt-6 px-4">
                <div className="glass-panel p-6 rounded-2xl border border-white/5 flex gap-4 items-center">
                  <div className="p-3 bg-indigo-500/10 rounded-xl border border-indigo-500/20 text-indigo-400">
                    <TrendingDown className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-white font-mono">14.2%</h3>
                    <p className="text-xs text-slate-400 mt-0.5">Average savings checked on each buy</p>
                  </div>
                </div>
                <div className="glass-panel p-6 rounded-2xl border border-white/5 flex gap-4 items-center">
                  <div className="p-3 bg-purple-500/10 rounded-xl border border-purple-500/20 text-purple-400">
                    <Cpu className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-white font-mono">Immediate</h3>
                    <p className="text-xs text-slate-400 mt-0.5">Automated fallback crawling scraper</p>
                  </div>
                </div>
                <div className="glass-panel p-6 rounded-2xl border border-white/5 flex gap-4 items-center">
                  <div className="p-3 bg-cyan-500/10 rounded-xl border border-cyan-500/20 text-cyan-400">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-white font-mono">100% Secure</h3>
                    <p className="text-xs text-slate-400 mt-0.5">Official privacy check with zero advertisement</p>
                  </div>
                </div>
              </div>

              {/* Popular Products Horizontal Roll */}
              <div className="space-y-6 max-w-6xl mx-auto">
                <div className="flex justify-between items-end px-4">
                  <div>
                    <h2 className="font-display font-bold text-xl text-white">Popular Comparison Requests</h2>
                    <p className="text-xs text-slate-400 mt-1">Direct from our real-time tracked catalog lists</p>
                  </div>
                  <button 
                    onClick={() => {
                      setSearchQuery('');
                      triggerCompareSearch('apple');
                    }}
                    className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
                  >
                    View All Products →
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 px-4">
                  {popularProducts.map((p) => (
                    <ProductCard key={p.id} product={p} onSelect={handleProductSelect} />
                  ))}
                </div>
              </div>

              {/* Features Bento description layout */}
              <div className="space-y-8 max-w-5xl mx-auto px-4 pt-8">
                <div className="text-center space-y-2">
                  <h2 className="font-display font-medium text-2xl text-white">Why use SmartPrice AI?</h2>
                  <p className="text-xs text-slate-400">Pristine layouts driving modern product acquisition</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                  {/* Item 1 */}
                  <div className="glass-panel p-6 rounded-3xl border border-white/5 md:col-span-7 space-y-4">
                    <div className="p-2.5 bg-indigo-500/10 rounded-lg w-fit text-indigo-300">
                      <Layers className="w-4 h-4" />
                    </div>
                    <h3 className="font-display font-semibold text-base text-white">Aggregation Across Top 5 Outlets</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Instead of manual checking tabs, SmartPrice coordinates precise prices on Amazon, Flipkart, Croma, Reliance Digital and Vijay Sales instantly.
                    </p>
                  </div>
                  {/* Item 2 */}
                  <div className="glass-panel p-6 rounded-3xl border border-white/5 md:col-span-5 space-y-4">
                    <div className="p-2.5 bg-purple-500/10 rounded-lg w-fit text-purple-300">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <h3 className="font-display font-semibold text-base text-white">Gemini Integration</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Generates shopping alternatives, spec breakdowns, and identifies pricing anomalies based on structured model criteria.
                    </p>
                  </div>
                  {/* Item 3 */}
                  <div className="glass-panel p-6 rounded-3xl border border-white/5 md:col-span-5 space-y-4">
                    <div className="p-2.5 bg-cyan-500/10 rounded-lg w-fit text-cyan-300">
                      <LineChart className="w-4 h-4" />
                    </div>
                    <h3 className="font-display font-semibold text-base text-white">Chronological Price Tracking</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Track the historical highs and lows of any item over 14 days, preventing impulsive checkouts prior to sales events.
                    </p>
                  </div>
                  {/* Item 4 */}
                  <div className="glass-panel p-6 rounded-3xl border border-white/5 md:col-span-7 space-y-4">
                    <div className="p-2.5 bg-indigo-500/10 rounded-lg w-fit text-indigo-300">
                      <Bell className="w-4 h-4" />
                    </div>
                    <h3 className="font-display font-semibold text-base text-white">Precision Price Notifications</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Define a comfortable value point and receive immediate visual alerts as soon as any store drops below your threshold.
                    </p>
                  </div>
                </div>
              </div>

              {/* FAQ Section */}
              <div className="max-w-4xl mx-auto space-y-6 pt-10 px-4">
                <div className="text-center space-y-2">
                  <h2 className="font-display font-semibold text-2xl text-white">Frequently Asked Questions</h2>
                  <p className="text-xs text-slate-400">Clear insights regarding how comparison is curated</p>
                </div>
                <div className="space-y-4">
                  {[
                    { q: "Is the price comparisons verified and accurate?", a: "Yes. SmartPrice AI pulls directly from active search results and caches standard quotes from Amazon, Flipkart, Croma, Reliance Digital, and Vijay Sales dynamically on-request." },
                    { q: "How does the AI smart recommendation system work?", a: "When you view a product, we feed title and specifications into server-side Gemini intelligence models. It evaluates cheaper alternatives or better hardware value configurations automatically." },
                    { q: "How Can I save products and configure alarms?", a: "By registering a secure profile, you can add any product to your wishlist and set a target limit price. We compile hourly updates and trigger in-dashboard alarms on price drops." }
                  ].map((item, idx) => (
                    <div key={idx} className="glass-panel rounded-2xl overflow-hidden border border-white/5">
                      <button
                        onClick={() => setFaqOpened({ ...faqOpened, [idx]: !faqOpened[idx] })}
                        className="w-full text-left p-5 flex justify-between items-center text-sm font-semibold tracking-tight text-white hover:bg-white/[0.02]"
                      >
                        {item.q}
                        <ChevronDown className={`w-4 h-4 transition-transform ${faqOpened[idx] ? 'rotate-180' : ''}`} />
                      </button>
                      {faqOpened[idx] && (
                        <div className="p-5 pt-0 text-xs text-slate-400 leading-relaxed border-t border-white/5">
                          {item.a}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <Footer setTab={setTab} />
            </motion.div>
          )}

          {/* ==================================================== */}
          {/* 2. SEARCH & CRAWLER RESULTS SCREEN                   */}
          {/* ==================================================== */}
          {currentTab === 'search' && (
            <motion.div 
              key="search"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-6 py-4"
            >
              {/* Back to Home action */}
              <button 
                onClick={() => setTab('landing')}
                className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition font-mono mb-4"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Showcase
              </button>

              {/* Dynamic search bar inline info */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/60 p-4 rounded-2xl border border-white/5">
                <div>
                  <h1 className="font-display font-extrabold text-xl text-white">Compare Models Platform</h1>
                  <p className="text-xs text-slate-400 mt-1">Showing search comparison listings for "{searchQuery || 'Catalog view'}"</p>
                </div>
                <div className="flex gap-2 max-w-sm w-full">
                  <div className="bg-slate-950 px-3.5 py-1.5 rounded-xl border border-white/5 flex items-center gap-2 flex-1">
                    <Search className="w-4 h-4 text-slate-400 shrink-0" />
                    <input 
                      type="text" 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Compare another device"
                      className="w-full bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none"
                    />
                  </div>
                  <button 
                    onClick={() => triggerCompareSearch(searchQuery)}
                    className="bg-indigo-600 hover:bg-indigo-500 px-4 py-1.5 rounded-xl text-xs font-semibold text-white transition shrink-0"
                  >
                    Compare
                  </button>
                </div>
              </div>

              {/* Layout grid containing side filter and catalog card flow */}
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
                
                {/* 1. FILTER SIDEBAR PANEL */}
                <div className="glass-panel p-5 rounded-3xl space-y-6 lg:sticky lg:top-24">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">Target Filter Criteria</span>
                  
                  {/* Category select Filter */}
                  <div className="space-y-2">
                    <label className="text-[11px] font-mono text-slate-400 block">Category Select</label>
                    <select 
                      value={activeCategory} 
                      onChange={(e) => setActiveCategory(e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                    >
                      {categoriesList.map((cat, i) => (
                        <option key={i} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  {/* Brand select Filter */}
                  <div className="space-y-2">
                    <label className="text-[11px] font-mono text-slate-400 block">Brand Focus</label>
                    <select 
                      value={activeBrand} 
                      onChange={(e) => setActiveBrand(e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                    >
                      {brandsList.map((brand, i) => (
                        <option key={i} value={brand}>{brand}</option>
                      ))}
                    </select>
                  </div>

                  {/* Retailer Outlet Filter */}
                  <div className="space-y-2">
                    <label className="text-[11px] font-mono text-slate-400 block">Preferred Retailer</label>
                    <select 
                      value={activeStore} 
                      onChange={(e) => setActiveStore(e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                    >
                      {storesList.map((st, i) => (
                        <option key={i} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>

                  {/* Price sliders Filter */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-[11px] font-mono">
                      <span className="text-slate-400">Max Budget</span>
                      <span className="text-indigo-400 font-bold">₹{maxPrice.toLocaleString()}</span>
                    </div>
                    <input 
                      type="range" 
                      min="5000" 
                      max="150000" 
                      step="5000"
                      value={maxPrice} 
                      onChange={(e) => setMaxPrice(parseInt(e.target.value))}
                      className="w-full accent-indigo-500 bg-slate-800 rounded-lg cursor-pointer"
                    />
                  </div>

                  {/* Sort configurations */}
                  <div className="space-y-2 pt-2 border-t border-white/5">
                    <label className="text-[11px] font-mono text-slate-400 block">Reorder Metrics</label>
                    <select 
                      value={sortBy} 
                      onChange={(e) => setSortBy(e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="best-deal">Popular / Best Deals %</option>
                      <option value="lowest-price">Price: Low to High</option>
                      <option value="highest-price">Price: High to Low</option>
                      <option value="rating">Store Reviews Rating</option>
                    </select>
                  </div>
                </div>

                {/* 2. CATALOG COMPANION GRID */}
                <div className="lg:col-span-3 space-y-6">
                  {searchLoading ? (
                    /* Skeletons placeholder */
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {[1, 2, 3, 4].map(n => (
                        <div key={n} className="glass-panel rounded-2xl overflow-hidden p-4 space-y-4 animate-pulse">
                          <div className="aspect-square w-full bg-slate-800 rounded-lg" />
                          <div className="h-4 bg-slate-800 rounded w-1/3" />
                          <div className="h-6 bg-slate-800 rounded w-full" />
                          <div className="h-4 bg-slate-800 rounded w-1/2" />
                          <div className="h-10 bg-slate-800 rounded-xl w-full" />
                        </div>
                      ))}
                    </div>
                  ) : sortedProducts.length === 0 ? (
                    <div className="glass-panel p-16 rounded-3xl text-center space-y-4">
                      <AlertCircle className="w-12 h-12 text-slate-500 mx-auto" />
                      <h3 className="font-display font-semibold text-lg text-white">No Matching Products Selected</h3>
                      <p className="text-xs text-slate-400 max-w-sm mx-auto">
                        Verify filter sliders or input query constraints to fetch immediate crawler quotes.
                      </p>
                      <button 
                        onClick={() => {
                          setActiveCategory('All');
                          setMaxPrice(150000);
                          setActiveBrand('All');
                          setActiveStore('All');
                          setSearchResults(products.length > 0 ? products : popularProducts);
                        }}
                        className="bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-xl text-xs text-slate-300 transition"
                      >
                        Reset Search Filters
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="flex justify-between items-center text-xs text-slate-400 px-2">
                        <span>Found <span className="font-semibold text-white">{sortedProducts.length}</span> comparison listing model(s)</span>
                        <span>Cached 2026 Price Index</span>
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                        {sortedProducts.map((p) => (
                          <ProductCard key={p.id} product={p} onSelect={handleProductSelect} />
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* ==================================================== */}
          {/* 3. DETAILED COMPARISON MODEL PAGE                    */}
          {/* ==================================================== */}
          {currentTab === 'detail' && selectedProduct && (
            <motion.div 
              key="detail"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-8 py-4 text-left"
            >
              {/* Back actions */}
              <button 
                onClick={() => setTab('search')}
                className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition font-mono mb-4"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Listings
              </button>

              {/* Main Showcase block layout */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Product Media Display (Col Span 5) */}
                <div className="lg:col-span-5 glass-panel p-6 rounded-3xl space-y-4 flex flex-col items-center">
                  <div className="aspect-square bg-slate-950 p-6 rounded-2xl flex items-center justify-center relative w-full overflow-hidden">
                    <img 
                      src={selectedProduct.image} 
                      alt={selectedProduct.title} 
                      referrerPolicy="no-referrer"
                      className="max-h-64 sm:max-h-72 object-contain"
                    />
                    <div className="absolute top-3 left-3 bg-indigo-600 px-2 py-0.5 rounded-md text-[9px] font-mono uppercase text-white font-bold">
                      {selectedProduct.brand}
                    </div>
                  </div>

                  <div className="w-full flex gap-3 h-12 shrink-0">
                    <button 
                      onClick={() => handleAddToWishlist(selectedProduct.id)}
                      className="flex-1 flex items-center justify-center gap-2 bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/20 rounded-xl text-xs font-semibold text-indigo-300 transition"
                    >
                      <Heart className="w-4 h-4 fill-indigo-300" />
                      Add to Wishlist
                    </button>
                    <button 
                      onClick={() => setShowConfigAlertModal(true)}
                      className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500/20 to-teal-500/10 hover:from-emerald-500/30 border border-emerald-500/20 rounded-xl text-xs font-semibold text-emerald-300 transition"
                      id="set-alert-modal-trigger"
                    >
                      <Bell className="w-4 h-4" />
                      Configure Drop Alert
                    </button>
                  </div>
                </div>

                {/* Specs and Store prices table (Col Span 7) */}
                <div className="lg:col-span-7 space-y-6">
                  {/* Title heading */}
                  <div className="space-y-2">
                    <span className="text-xs uppercase font-mono text-indigo-400 font-bold tracking-wider">{selectedProduct.category} Catalog</span>
                    <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white leading-tight">
                      {selectedProduct.title}
                    </h1>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1 text-amber-400 font-semibold text-xs bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {selectedProduct.rating}
                      </div>
                      <span className="text-xs text-slate-400">Checked across 5 verified websites</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed">{selectedProduct.description}</p>

                  {/* ACTIVE VERIFIED COMPETE OFFERS PANEL */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center px-1">
                      <h3 className="font-display font-semibold text-xs uppercase text-slate-300 tracking-wider">Live Store Comparison</h3>
                      <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full font-mono border border-emerald-500/20"> Cheaper highlight active </span>
                    </div>

                    <div className="space-y-2">
                      {selectedProduct.stores.map((store, i) => {
                        const maxPriceInStores = Math.max(...selectedProduct.stores.map(s => s.price));
                        const savings = maxPriceInStores - store.price;

                        return (
                          <div 
                            key={i} 
                            className={`p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
                              store.isBestDeal 
                                ? 'bg-indigo-950/20 border-indigo-500/30 border-2 glowing-best-deal' 
                                : 'bg-slate-900 border border-white/5 hover:border-white/10'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-2.5 h-2.5 rounded-full bg-slate-700 select-none"></div>
                              <div>
                                <span className="font-display font-bold text-xs text-slate-200">{store.storeName}</span>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <span className="text-[10px] text-amber-400 font-mono">Store Rating: {store.rating}⭐</span>
                                  {savings > 0 && (
                                    <span className="text-[9px] text-emerald-400 uppercase font-mono font-bold">Save ₹{savings.toLocaleString()}</span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center justify-between sm:justify-end gap-6 border-t sm:border-t-0 border-white/5 pt-2.5 sm:pt-0">
                              <div className="text-left sm:text-right">
                                <span className="text-[10px] text-slate-400 line-through">₹{store.originalPrice.toLocaleString()}</span>
                                <p className="text-base font-extrabold text-white font-mono leading-none">
                                  ₹{store.price.toLocaleString()}
                                </p>
                              </div>
                              <a 
                                href={store.productUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`px-4 py-2 font-semibold text-xs rounded-xl flex items-center gap-1.5 transition ${
                                  store.isBestDeal 
                                    ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400' 
                                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                                }`}
                              >
                                Buy Deal
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Price Trends vector Visual charts block & Specifications */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-4">
                
                {/* Trend Chart (Col Span 7) */}
                <div className="lg:col-span-7 glass-panel p-5 rounded-3xl space-y-4">
                  <div>
                    <h3 className="font-display font-semibold text-xs uppercase text-slate-300 tracking-wider">Historical Trend Index (14 Days)</h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">Chronological tracking metrics across all checking retail cycles</p>
                  </div>
                  <div className="w-full bg-slate-950/40 p-4 rounded-xl border border-white/5" id="trend-chart-card">
                    <SavingsLineChart data={selectedProduct.priceTrend || []} />
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div className="p-3.5 bg-slate-900 rounded-xl border border-white/5">
                      <span className="text-[10px] font-mono text-slate-400 uppercase block">Lowest Price</span>
                      <p className="text-sm font-bold text-emerald-400 font-mono mt-0.5">₹{selectedProduct.lowestPrice.toLocaleString()}</p>
                    </div>
                    <div className="p-3.5 bg-slate-900 rounded-xl border border-white/5">
                      <span className="text-[10px] font-mono text-slate-400 uppercase block">Average Price</span>
                      <p className="text-sm font-bold text-indigo-400 font-mono mt-0.5">₹{selectedProduct.averagePrice.toLocaleString()}</p>
                    </div>
                    <div className="p-3.5 bg-slate-900 rounded-xl border border-white/5">
                      <span className="text-[10px] font-mono text-slate-400 uppercase block">Highest Price</span>
                      <p className="text-sm font-bold text-red-400 font-mono mt-0.5">₹{selectedProduct.highestPrice.toLocaleString()}</p>
                    </div>
                  </div>
                </div>

                {/* specifications panel (Col Span 5) */}
                <div className="lg:col-span-5 glass-panel p-5 rounded-3xl space-y-4">
                  <div>
                    <h3 className="font-display font-semibold text-xs uppercase text-slate-300 tracking-wider">Specifications Checklist</h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">Detailed raw configurations parsed on-scraped</p>
                  </div>
                  <div className="space-y-2 max-h-[290px] overflow-y-auto no-scrollbar">
                    {Object.entries(selectedProduct.specifications).map(([key, value]) => (
                      <div key={key} className="flex justify-between items-center text-xs border-b border-white/5 pb-2">
                        <span className="text-slate-400 truncate pr-4">{key}</span>
                        <span className="text-slate-200 font-medium text-right max-w-[200px] truncate">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Server-Side Gemini AI Recommendations block card */}
              <div className="glass-panel p-6 rounded-3xl space-y-6">
                <div className="flex items-center gap-2 text-indigo-400 font-display">
                  <Sparkles className="w-5 h-5 fill-indigo-400/20" />
                  <div>
                    <h3 className="font-semibold text-sm uppercase text-white tracking-wider">Gemini Recommendations</h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">Generates specifications-comparisons on server-side intelligence model</p>
                  </div>
                </div>

                {isAiLoading ? (
                  <div className="flex flex-col items-center py-8 space-y-2 text-center">
                    <RefreshCw className="w-6 h-6 text-indigo-400 animate-spin" />
                    <p className="text-xs font-mono text-slate-400 animate-pulse">Running server-side Gemini semantic analyzer...</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {aiRecommendations.map((rec, i) => (
                      <div 
                        key={i} 
                        className="bg-slate-900 border border-white/5 rounded-2xl p-4 flex flex-col justify-between space-y-3 hover:border-indigo-500/20 transition"
                      >
                        <div className="space-y-2">
                          <div className="flex justify-between items-start gap-2">
                            <span className="bg-indigo-600/10 px-2 py-0.5 rounded-md border border-indigo-500/20 text-[9px] font-mono uppercase text-indigo-300 font-bold">
                              {rec.badge || 'Better Specs'}
                            </span>
                            <span className="text-slate-300 font-semibold font-mono text-xs">{rec.priceRange}</span>
                          </div>
                          <h4 className="font-display font-bold text-xs text-white line-clamp-1">{rec.title}</h4>
                          <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-3">{rec.reason}</p>
                        </div>
                        <button 
                          onClick={() => {
                            setTab('search');
                            triggerCompareSearch(rec.title);
                          }}
                          className="w-full bg-slate-800 hover:bg-slate-700 py-1.5 rounded-lg text-[10px] font-semibold text-slate-300 transition"
                        >
                          Find Deals on SmartPrice
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Price Alerts settings configuration Modal */}
              {showConfigAlertModal && (
                <div className="fixed inset-0 bg-slate-950/80 backdrop-filter z-50 flex items-center justify-center p-4">
                  <div className="glass-panel w-full max-w-sm rounded-3xl p-6 space-y-4 border border-white/15 shadow-2xl relative text-left">
                    <h3 className="font-display font-bold text-base text-white">Configure Price Alert</h3>
                    <p className="text-xs text-slate-400">
                      Specify your target alert point. You'll receive dashboard prompts the moment our scraper captures drops.
                    </p>
                    <div className="space-y-3">
                      <div className="bg-slate-950 border border-white/5 p-3 rounded-xl">
                        <span className="text-[10px] text-slate-500 uppercase font-mono block">Cheapest store price today</span>
                        <p className="text-sm font-bold text-emerald-400 font-mono mt-0.5">₹{Math.min(...selectedProduct.stores.map(s => s.price)).toLocaleString()}</p>
                      </div>
                      
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-slate-400 block">My target alerts price (₹)</label>
                        <input 
                          type="number" 
                          placeholder="e.g. 125000"
                          value={alertTargetPrice}
                          onChange={(e) => setAlertTargetPrice(e.target.value)}
                          className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                        />
                      </div>
                    </div>
                    
                    <div className="flex gap-2 pt-2 text-xs shrink-0">
                      <button 
                        onClick={() => setShowConfigAlertModal(false)}
                        className="flex-1 bg-slate-850 hover:bg-slate-800 text-slate-400 font-semibold py-2 rounded-xl transition"
                      >
                        Cancel
                      </button>
                      <button 
                        onClick={handleConfigureAlert}
                        className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2 rounded-xl transition"
                        id="save-alert-config-btn"
                      >
                        Set Track Alarm
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* ==================================================== */}
          {/* 4. PREMIUM ANALYTICS DASHBOARD SCREEN                */}
          {/* ==================================================== */}
          {currentTab === 'dashboard' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-6 py-4"
            >
              {!token ? (
                <div className="glass-panel p-16 rounded-3xl text-center space-y-4 max-w-xl mx-auto">
                  <UserIcon className="w-12 h-12 text-slate-500 mx-auto" />
                  <h3 className="font-display font-semibold text-lg text-white">Unlock Analytics Dashboard</h3>
                  <p className="text-xs text-slate-400 leading-relaxed max-w-xs mx-auto">
                    Sign in to track savings trends, receive in-app drop notifications, and inspect automated monthly metrics diagrams.
                  </p>
                  <button 
                    onClick={() => setTab('auth')}
                    className="bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 rounded-xl text-xs font-semibold text-white transition shadow-lg shadow-indigo-500/20"
                  >
                    Register / Sign In
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
                    <div>
                      <h1 className="font-display font-extrabold text-2xl text-white">Account Savings Dashboard</h1>
                      <p className="text-xs text-slate-400 mt-1">Automatic retail price intelligence insights for {user?.name}</p>
                    </div>
                    <button 
                      onClick={syncUserData}
                      className="text-xs text-slate-400 hover:text-white font-mono flex items-center gap-1.5 self-start"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Reload Stats
                    </button>
                  </div>

                  {/* SAVINGS STATS CARDS */}
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <div className="glass-panel p-4 rounded-2xl border border-white/5">
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Total Searches</span>
                      <h3 className="text-xl font-black text-white font-mono mt-1">{dashboardStats?.totalSearches || 0}</h3>
                      <p className="text-[9px] text-slate-500 mt-1 uppercase font-mono">Quotes queried</p>
                    </div>
                    <div className="glass-panel p-4 rounded-2xl border border-white/5">
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Active Alerts</span>
                      <h3 className="text-xl font-black text-emerald-400 font-mono mt-1">{dashboardStats?.productsTracked || 0}</h3>
                      <p className="text-[9px] text-emerald-500/80 mt-1 uppercase font-mono">Live tracking</p>
                    </div>
                    <div className="glass-panel p-4 rounded-2xl border border-white/5">
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Wishlist Items</span>
                      <h3 className="text-xl font-black text-indigo-400 font-mono mt-1">{dashboardStats?.wishlistCount || 0}</h3>
                      <p className="text-[9px] text-indigo-500/80 mt-1 uppercase font-mono">Folders saved</p>
                    </div>
                    <div className="glass-panel p-4 rounded-2xl border border-white/5">
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Est. Savings</span>
                      <h3 className="text-xl font-black text-white font-mono mt-1">₹{(dashboardStats?.estimatedSavings || 0).toLocaleString()}</h3>
                      <p className="text-[9px] text-cyan-400 mt-1 uppercase font-mono">Aggregate Saved</p>
                    </div>
                    <div className="glass-panel p-4 rounded-2xl border border-white/5 col-span-2 md:col-span-1">
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Price Drops</span>
                      <h3 className="text-xl font-black text-pink-400 font-mono mt-1">{dashboardStats?.priceDropsDetected || 0}</h3>
                      <p className="text-[9px] text-pink-500 mt-1 uppercase font-mono">Alert triggers</p>
                    </div>
                  </div>

                  {/* VISUAL ANALYTICAL DIGRAMS WIDGETS */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4">
                    
                    {/* Month Savings Growth Chart (Span 7) */}
                    <div className="lg:col-span-7 glass-panel p-5 rounded-3xl space-y-4">
                      <div>
                        <h4 className="font-display font-semibold text-xs text-white uppercase tracking-wider">Savings Growth Accumulation</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">Chronolog of estimated savings checked by user tracking sessions</p>
                      </div>
                      <div className="bg-slate-950/20 p-4 rounded-xl border border-white/5">
                        <MonthlySavingsBarChart data={barData} />
                      </div>
                    </div>

                    {/* Category Distribution Donut Widget (Span 5) */}
                    <div className="lg:col-span-5 glass-panel p-5 rounded-3xl space-y-4">
                      <div>
                        <h4 className="font-display font-semibold text-xs text-white uppercase tracking-wider">Wishlist Category Distribution</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">Segment divisions of tracked hardware assets</p>
                      </div>
                      <div className="bg-slate-950/20 p-4 rounded-xl border border-white/5 flex items-center justify-center min-h-[160px]">
                        <CategoryDonutChart data={donutData} />
                      </div>
                    </div>
                  </div>

                  {/* LISTING OF ACTIVE TRACK CONTROLS */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4">
                    
                    {/* ACTIVE PRICE DROPS MONITOR */}
                    <div className="glass-panel p-5 rounded-3xl space-y-4">
                      <h3 className="font-display font-bold text-sm text-white">Active Set-Point Price Alarms</h3>
                      <div className="space-y-2.5 max-h-[300px] overflow-y-auto no-scrollbar">
                        {alerts.length === 0 ? (
                          <p className="text-xs text-slate-400 py-10 text-center">No active tracked pricing alerts</p>
                        ) : (
                          alerts.map(a => (
                            <div key={a.id} className="bg-slate-900 border border-white/5 p-3.5 rounded-2xl flex justify-between items-center gap-4 hover:border-indigo-500/10 transition">
                              <div>
                                <h4 className="text-xs font-semibold text-white line-clamp-1">{a.productTitle}</h4>
                                <div className="flex items-center gap-2 mt-1">
                                  <span className="text-[10px] text-slate-400">Target setting: <span className="text-white font-mono">₹{a.targetPrice.toLocaleString()}</span></span>
                                  <span className="text-[10px] text-slate-400">•</span>
                                  <span className="text-[10px] text-emerald-400 font-mono">Current best: ₹{a.currentPrice.toLocaleString()}</span>
                                </div>
                              </div>
                              <button 
                                onClick={() => handleCancelAlert(a.id)}
                                className="text-red-400 hover:text-red-300 p-2 hover:bg-white/5 rounded-xl transition"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* RECENT SEARCH QUERIES HISTORIES */}
                    <div className="glass-panel p-5 rounded-3xl space-y-4">
                      <div className="flex justify-between items-center">
                        <h3 className="font-display font-bold text-sm text-white">Recent Searched Queries</h3>
                        {history.length > 0 && (
                          <button 
                            onClick={async () => {
                              if (!token) return;
                              await api.clearHistory(token);
                              setHistory([]);
                              showToast('History cleared', 'info');
                            }}
                            className="text-[10px] font-mono text-red-400 hover:text-red-300"
                          >
                            Clear Queries
                          </button>
                        )}
                      </div>
                      <div className="space-y-2 max-h-[300px] overflow-y-auto no-scrollbar">
                        {history.length === 0 ? (
                          <p className="text-xs text-slate-400 py-10 text-center">Search history is currently empty</p>
                        ) : (
                          history.map((h, i) => (
                            <div 
                              key={i} 
                              onClick={() => triggerCompareSearch(h.query)}
                              className="bg-slate-900 border border-white/5 p-3 rounded-xl flex items-center justify-between hover:border-indigo-500/10 cursor-pointer transition"
                            >
                              <div className="flex items-center gap-2 truncate">
                                <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span className="text-xs text-slate-200 font-medium truncate">{h.query}</span>
                              </div>
                              <span className="text-[10px] font-mono text-slate-500 shrink-0">
                                {new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          )}

          {/* ==================================================== */}
          {/* 5. USER PROFILE & WISHLIST SCREEN                    */}
          {/* ==================================================== */}
          {currentTab === 'profile' && (
            <motion.div 
              key="profile"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-6 py-4"
            >
              {!token ? (
                <div className="glass-panel p-16 rounded-3xl text-center space-y-4 max-w-xl mx-auto">
                  <Heart className="w-12 h-12 text-slate-500 mx-auto" />
                  <h3 className="font-display font-semibold text-lg text-white">Unlock Wishlist Track</h3>
                  <p className="text-xs text-slate-400 leading-relaxed max-w-xs mx-auto">
                    Manage tracked folders, set price drop triggers, and check catalog metrics seamlessly inside one profile.
                  </p>
                  <button 
                    onClick={() => setTab('auth')}
                    className="bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 rounded-xl text-xs font-semibold text-white transition shadow-lg shadow-indigo-500/20"
                  >
                    Sign In to Profile
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  
                  {/* USER META CARD (Col span 4) */}
                  <div className="lg:col-span-4 glass-panel p-6 rounded-3xl space-y-6">
                    <div className="text-center space-y-3">
                      <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center text-white font-bold text-2xl mx-auto border border-indigo-400/30 shadow-xl shadow-indigo-600/20">
                        {user?.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h2 className="font-display font-extrabold text-base text-white">{user?.name}</h2>
                        <span className="text-[10px] font-mono uppercase bg-indigo-500/10 text-indigo-300 px-2 py-0.5 rounded border border-indigo-500/20"> Verified Shopper </span>
                      </div>
                    </div>

                    <div className="border-t border-white/5 pt-4 space-y-3 font-mono text-[11px] text-slate-400">
                      <div className="flex justify-between">
                        <span>Account ID</span>
                        <span className="text-slate-200">{user?.id}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Registered Email</span>
                        <span className="text-slate-200 truncate max-w-[150px]">{user?.email}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Registered At</span>
                        <span className="text-slate-200">
                          {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '03 Jun 2026'}
                        </span>
                      </div>
                    </div>

                    <button 
                      onClick={handleLogout}
                      className="w-full bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 py-2.5 rounded-xl text-xs font-semibold text-red-400 transition"
                    >
                      Sign Out Account
                    </button>
                  </div>

                  {/* SAVED WISHLIST GRID (Col span 8) */}
                  <div className="lg:col-span-8 space-y-4">
                    <div>
                      <h1 className="font-display font-extrabold text-xl text-white">My Saved Comparative Wishlist</h1>
                      <p className="text-xs text-slate-400 mt-1">Direct access list of monitored items and alarms</p>
                    </div>

                    {wishlist.length === 0 ? (
                      <div className="glass-panel p-16 rounded-3xl text-center space-y-4">
                        <Compass className="w-10 h-10 text-slate-500 mx-auto" />
                        <h3 className="font-display font-semibold text-sm text-white">Your Wishlist is Empty</h3>
                        <p className="text-xs text-slate-400 max-w-xs mx-auto">
                          Search models or products on the compare screen and touch 'Add to Wishlist' to track them here.
                        </p>
                        <button 
                          onClick={() => {
                            setSearchQuery('');
                            setSearchResults([]);
                            setTab('search');
                          }}
                          className="bg-indigo-600 hover:bg-indigo-500 px-4 py-2 rounded-xl text-xs text-white transition"
                        >
                          Find Deals Now
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {wishlist.map(item => (
                          <div 
                            key={item.id} 
                            className="bg-slate-900 border border-white/5 p-4 rounded-2xl flex gap-3 hover:border-indigo-500/10 transition items-center text-left"
                          >
                            <img 
                              src={item.productImage} 
                              alt={item.productTitle} 
                              referrerPolicy="no-referrer"
                              className="w-16 h-16 object-contain rounded-lg shrink-0 bg-slate-950 p-1"
                            />
                            <div className="flex-1 min-w-0">
                              <span className="text-[9px] font-mono uppercase text-indigo-400 block">{item.category}</span>
                              <h4 
                                onClick={async () => {
                                  try {
                                    const res = await api.getProduct(item.productId);
                                    if (res.product) {
                                      handleProductSelect(res.product);
                                    }
                                  } catch (err) {
                                    showToast('Could not load product details', 'error');
                                  }
                                }}
                                className="text-xs font-bold text-slate-100 truncate hover:text-indigo-400 transition cursor-pointer"
                              >
                                {item.productTitle}
                              </h4>
                              {item.targetPrice && (
                                <p className="text-[10px] text-slate-400 mt-0.5">Tracking drop below: <span className="font-mono text-emerald-400 font-bold">₹{item.targetPrice.toLocaleString()}</span></p>
                              )}
                              <span className="text-[9px] text-slate-500 mt-1 block">Saved {new Date(item.addedAt).toLocaleDateString()}</span>
                            </div>
                            <button 
                              onClick={() => handleRemoveWishlist(item.id)}
                              className="text-red-400 hover:text-red-300 p-1.5 hover:bg-white/5 rounded-lg shrink-0 transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* ==================================================== */}
          {/* 6. GLASSMORPHIC AUTHENTICATION SCREEN                 */}
          {/* ==================================================== */}
          {currentTab === 'auth' && (
            <motion.div 
              key="auth"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="py-12 flex justify-center text-left"
            >
              <div className="glass-panel w-full max-w-md rounded-3xl p-8 space-y-6 border border-white/10 shadow-2xl relative">
                <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-indigo-600 p-4 rounded-2xl border border-indigo-400/20 text-white shadow-xl shadow-indigo-600/30">
                  <Tag className="w-6 h-6" />
                </div>

                <div className="text-center pt-4">
                  <h1 className="font-display font-black text-xl text-white">
                    {authMode === 'signin' ? 'Verify Active Shopper Account' : 'Configure New Comparative Profile'}
                  </h1>
                  <p className="text-xs text-slate-400 mt-1.5">
                    {authMode === 'signin' 
                      ? 'Welcome back to clean price history diagnostics' 
                      : 'Join SmartPrice and configure alarm drop tracking thresholds'}
                  </p>
                </div>

                {authError && (
                  <div className="p-3.5 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-2.5 text-xs text-red-400">
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    <span>{authError}</span>
                  </div>
                )}

                <form onSubmit={handleAuthSubmit} className="space-y-4">
                  {authMode === 'signup' && (
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">Full Name</label>
                      <div className="bg-slate-950 border border-white/10 rounded-xl px-3 py-2 flex items-center gap-2">
                        <UserIcon className="w-4 h-4 text-slate-500 shrink-0" />
                        <input 
                          type="text" 
                          placeholder="e.g. Yuvasri"
                          value={nameInput}
                          onChange={(e) => setNameInput(e.target.value)}
                          className="w-full bg-transparent text-xs text-white focus:outline-none placeholder-slate-500"
                        />
                      </div>
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">Ident Email Address</label>
                    <div className="bg-slate-950 border border-white/10 rounded-xl px-3 py-2 flex items-center gap-2">
                      <Mail className="w-4 h-4 text-slate-500 shrink-0" />
                      <input 
                        type="email" 
                        placeholder="yourname@gmail.com"
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        className="w-full bg-transparent text-xs text-white focus:outline-none placeholder-slate-500 font-mono"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">Secure Password</label>
                      {authMode === 'signin' && (
                        <button 
                          type="button" 
                          onClick={() => showToast('Demo credentials bypass active: Enter any credentials to authenticate.', 'info')}
                          className="text-[10px] font-mono text-indigo-400 hover:text-indigo-300"
                        >
                          Forgot?
                        </button>
                      )}
                    </div>
                    <div className="bg-slate-950 border border-white/10 rounded-xl px-3 py-2 flex items-center gap-2">
                      <Lock className="w-4 h-4 text-slate-500 shrink-0" />
                      <input 
                        type="password" 
                        placeholder="••••••••"
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        className="w-full bg-transparent text-xs text-white focus:outline-none placeholder-slate-500"
                      />
                    </div>
                  </div>

                  <button 
                    type="submit"
                    className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:opacity-90 py-3 rounded-xl text-xs font-semibold tracking-wide text-white transition shadow-lg shadow-indigo-500/25 shrink-0"
                    id="auth-submit-btn"
                  >
                    {authMode === 'signin' ? 'Verify Shopper Account' : 'Compile Active Portfolio'}
                  </button>
                </form>

                <div className="flex flex-col items-center gap-3 text-xs pt-2">
                  <div className="text-center font-mono text-[10px] text-slate-500 bg-slate-950 px-2 py-1 rounded">
                    <span>DEMO FEED: Bypasses secure encryption natively and stores session details locally.</span>
                  </div>
                  <button 
                    onClick={() => {
                      setAuthMode(authMode === 'signin' ? 'signup' : 'signin');
                      setAuthError('');
                    }}
                    className="text-indigo-400 hover:text-indigo-300 font-semibold"
                  >
                    {authMode === 'signin' ? "Don't have an profile? Create Account" : 'Already tracked details? Sign In'}
                  </button>
                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </main>
    </div>
  );
}
