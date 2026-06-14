import { useState } from 'react';
import { Tag, TrendingUp, Heart, Bell, User as UserIcon, LogOut, Grid, Sparkles, Search } from 'lucide-react';
import { User, SystemNotification } from '../types';

interface NavbarProps {
  currentTab: string;
  setTab: (tab: string) => void;
  user: User | null;
  logout: () => void;
  notifications: SystemNotification[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
}

export default function Navbar({
  currentTab,
  setTab,
  user,
  logout,
  notifications,
  markNotificationRead,
  markAllNotificationsRead
}: NavbarProps) {
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <nav className="glass-panel sticky top-0 z-50 px-6 py-4 border-b border-white/10 flex items-center justify-between">
      {/* Brand Logo */}
      <div 
        onClick={() => setTab('landing')} 
        className="flex items-center gap-2 cursor-pointer group"
        id="nav-logo"
      >
        <div className="bg-gradient-to-tr from-indigo-500 to-purple-600 p-2.5 rounded-xl text-white transform group-hover:scale-105 transition-transform">
          <Tag className="w-5 h-5" />
        </div>
        <div>
          <span className="font-display font-bold text-lg text-white tracking-tight">SmartPrice<span className="text-indigo-400">AI</span></span>
          <p className="text-[10px] text-slate-400 font-mono tracking-wider uppercase -mt-1">Intelligent Compare</p>
        </div>
      </div>

      {/* Nav Actions / Tab Controls */}
      <div className="hidden md:flex items-center gap-1 bg-slate-900/40 p-1 rounded-xl border border-white/5">
        <button
          id="tab-btn-landing"
          onClick={() => setTab('landing')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg font-medium text-sm transition-all ${
            currentTab === 'landing' 
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' 
              : 'text-slate-300 hover:text-white hover:bg-white/5'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          Home
        </button>
        <button
          id="tab-btn-search"
          onClick={() => setTab('search')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg font-medium text-sm transition-all ${
            currentTab === 'search' 
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' 
              : 'text-slate-300 hover:text-white hover:bg-white/5'
          }`}
        >
          <Search className="w-4 h-4" />
          Compare Prices
        </button>
        <button
          id="tab-btn-dashboard"
          onClick={() => setTab('dashboard')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg font-medium text-sm transition-all ${
            currentTab === 'dashboard' 
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' 
              : 'text-slate-300 hover:text-white hover:bg-white/5'
          }`}
        >
          <Grid className="w-4 h-4" />
          Dashboard
        </button>
        <button
          id="tab-btn-profile"
          onClick={() => setTab('profile')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg font-medium text-sm transition-all ${
            currentTab === 'profile' 
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' 
              : 'text-slate-300 hover:text-white hover:bg-white/5'
          }`}
        >
          <Heart className="w-4 h-4" />
          Wishlist
        </button>
      </div>

      {/* Right User Interactions */}
      <div className="flex items-center gap-3">
        {/* Alerts / Notifications */}
        <div className="relative">
          <button
            id="notif-dropdown-trigger"
            onClick={() => {
              setShowNotifDropdown(!showNotifDropdown);
              setShowUserDropdown(false);
            }}
            className="p-2 rounded-xl bg-slate-800/60 border border-white/5 text-slate-300 hover:text-white hover:bg-slate-800 transition"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white font-bold leading-none text-[10px] w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifDropdown && (
            <div className="absolute right-0 mt-3 w-80 rounded-2xl glass-panel border border-white/10 shadow-2xl p-4 overflow-hidden z-50">
              <div className="flex justify-between items-center pb-2 border-b border-white/5 mb-2">
                <span className="font-display font-semibold text-sm text-white">Notifications</span>
                {unreadCount > 0 && (
                  <button 
                    onClick={markAllNotificationsRead}
                    className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-60 overflow-y-auto no-scrollbar space-y-2">
                {notifications.length === 0 ? (
                  <p className="text-xs text-slate-400 py-6 text-center">No alerts configured yet</p>
                ) : (
                  notifications.map(n => (
                    <div 
                      key={n.id} 
                      onClick={() => markNotificationRead(n.id)}
                      className={`p-2.5 rounded-xl border transition cursor-pointer text-left ${
                        n.read 
                          ? 'bg-slate-900/20 border-white/5 hover:bg-slate-900/40' 
                          : 'bg-indigo-950/20 border-indigo-500/20 hover:bg-indigo-950/40'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <p className={`text-xs font-semibold ${n.read ? 'text-slate-300' : 'text-indigo-300'}`}>
                          {n.title}
                        </p>
                        {!n.read && (
                          <span className="w-2 h-2 rounded-full bg-indigo-500 mt-1"></span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">{n.message}</p>
                      <span className="text-[9px] text-slate-500 mt-1 block">
                        {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Session */}
        {user ? (
          <div className="relative">
            <button
              id="user-dropdown-trigger"
              onClick={() => {
                setShowUserDropdown(!showUserDropdown);
                setShowNotifDropdown(false);
              }}
              className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/20 transition text-left"
            >
              <div className="w-7 h-7 bg-indigo-500 rounded-lg flex items-center justify-center text-white font-bold text-sm">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="hidden sm:block">
                <p className="text-xs text-white font-medium leading-none">{user.name}</p>
                <p className="text-[9px] text-indigo-300/80 mt-0.5 max-w-[100px] truncate">{user.email}</p>
              </div>
            </button>

            {showUserDropdown && (
              <div className="absolute right-0 mt-3 w-48 rounded-xl glass-panel border border-white/10 shadow-2xl overflow-hidden z-50">
                <div className="p-3 border-b border-white/5">
                  <p className="text-xs font-semibold text-white">{user.name}</p>
                  <p className="text-[10px] text-slate-400 truncate">{user.email}</p>
                </div>
                <button
                  onClick={() => {
                    setTab('profile');
                    setShowUserDropdown(false);
                  }}
                  className="flex items-center w-full text-left gap-2 px-3 py-2.5 text-xs text-slate-300 hover:text-white hover:bg-white/5 transition"
                >
                  <Heart className="w-3.5 h-3.5" />
                  Wishlist & Profile
                </button>
                <button
                  onClick={() => {
                    setTab('dashboard');
                    setShowUserDropdown(false);
                  }}
                  className="flex items-center w-full text-left gap-2 px-3 py-2.5 text-xs text-slate-300 hover:text-white hover:bg-white/5 transition"
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  Savings Analytics
                </button>
                <hr className="border-white/5" />
                <button
                  onClick={() => {
                    logout();
                    setShowUserDropdown(false);
                  }}
                  className="flex items-center w-full text-left gap-2 px-3 py-2.5 text-xs text-red-400 hover:text-red-300 hover:bg-white/5 transition"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        ) : (
          <button
            id="nav-sign-in-btn"
            onClick={() => setTab('auth')}
            className="flex items-center gap-1.5 px-4  py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white text-xs font-semibold tracking-wide transition shadow-lg shadow-indigo-500/20"
          >
            <UserIcon className="w-3.5 h-3.5" />
            Sign In
          </button>
        )}
      </div>
    </nav>
  );
}
