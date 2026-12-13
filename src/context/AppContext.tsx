import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { translate } from '../data/i18n';
import { DEFAULT_LOCATION, detectCurrentLocation, isNativeMobile, syncNativeStatusBar } from '../lib/capacitor';
import { db, initLocalDatabase } from '../lib/db';
import { sanitizeUserForSession } from '../lib/security';
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase';
import type {
  AppUser,
  CartItem,
  ColorMode,
  LanguageCode,
  LiveLocationState,
  PageId,
  ToastMessage,
} from '../types';

interface AppContextValue {
  currentUser: AppUser | null;
  setCurrentUser: (user: AppUser | null) => void;
  currentPage: PageId;
  navigateTo: (page: PageId) => void;
  colorMode: ColorMode;
  toggleColorMode: () => void;
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string, fallback?: string) => string;
  toasts: ToastMessage[];
  showToast: (msg: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  updateCartQty: (id: string, delta: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  isGoogleSearchOpen: boolean;
  openGoogleSearch: (initialQuery?: string) => void;
  closeGoogleSearch: () => void;
  googleSearchQuery: string;
  location: LiveLocationState;
  refreshLocation: () => Promise<void>;
  supabaseConnected: boolean;
  refreshSupabaseStatus: () => void;
  unreadNotifsCount: number;
  setUnreadNotifsCount: React.Dispatch<React.SetStateAction<number>>;
  mobileInterface: boolean;
  setMobileInterface: (val: boolean) => void;
  logout: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Always start on the Login page first when opening web or mobile app
  const [currentUser, setCurrentUserState] = useState<AppUser | null>(() => {
    initLocalDatabase();
    localStorage.removeItem('ash_v4_user');
    return null;
  });

  const [currentPage, setCurrentPage] = useState<PageId>('dashboard');
  const [colorMode, setColorMode] = useState<ColorMode>(() => {
    const saved = localStorage.getItem('ash_v4_mode');
    return saved === 'light' ? 'light' : 'dark';
  });
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem('ash_v4_lang') as LanguageCode | null;
    return saved || 'en';
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('ash_v4_cart');
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [isCartOpen, setCartOpen] = useState(false);
  const [isGoogleSearchOpen, setGoogleSearchOpen] = useState(false);
  const [googleSearchQuery, setGoogleSearchQuery] = useState('');
  const [location, setLocation] = useState<LiveLocationState>(DEFAULT_LOCATION);
  const [supabaseConnected, setSupabaseConnected] = useState<boolean>(() => isSupabaseConfigured());
  const [unreadNotifsCount, setUnreadNotifsCount] = useState<number>(() => {
    return db.getAll('notifications').filter((n) => n.unread).length;
  });
  const [mobileInterface, setMobileInterface] = useState<boolean>(() => {
    const winFlag = (window as unknown as { __FARM2FORK_MOBILE_SHELL__?: boolean }).__FARM2FORK_MOBILE_SHELL__;
    return Boolean(winFlag) || isNativeMobile();
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'royal-indigo');
    document.documentElement.setAttribute('data-mode', colorMode);
    localStorage.setItem('ash_v4_mode', colorMode);
    void syncNativeStatusBar(colorMode);
  }, [colorMode]);

  useEffect(() => {
    localStorage.setItem('ash_v4_cart', JSON.stringify(cart));
  }, [cart]);

  const showToast = useCallback((msg: string, type: ToastMessage['type'] = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, msg, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const setCurrentUser = useCallback((user: AppUser | null) => {
    const safeUser = user ? sanitizeUserForSession(user) : null;
    setCurrentUserState(safeUser);
    if (safeUser) {
      sessionStorage.setItem('ash_v4_session_user', JSON.stringify(safeUser));
      const defaultPage: PageId =
        safeUser.role === 'buyer' ? 'marketplace' : safeUser.role === 'admin' ? 'dashboard' : 'dashboard';
      setCurrentPage(defaultPage);
    } else {
      sessionStorage.removeItem('ash_v4_session_user');
      localStorage.removeItem('ash_v4_user');
    }
  }, []);

  const navigateTo = useCallback(
    (page: PageId) => {
      if (page === 'database' && currentUser?.role !== 'admin') {
        setCurrentPage('dashboard');
        return;
      }
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [currentUser?.role]
  );

  const toggleColorMode = useCallback(() => {
    setColorMode((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      showToast(next === 'light' ? '☀️ Ivory Indigo Light Mode' : '🌙 Royal Indigo Dark Mode', 'info');
      return next;
    });
  }, [showToast]);

  const setLanguage = useCallback(
    (lang: LanguageCode) => {
      setLanguageState(lang);
      localStorage.setItem('ash_v4_lang', lang);
      showToast(`🌐 Language switched (${lang.toUpperCase()})`, 'info');
    },
    [showToast]
  );

  const t = useCallback(
    (key: string, fallback = '') => translate(language, key, fallback),
    [language]
  );

  const addToCart = useCallback(
    (item: CartItem) => {
      setCart((prev) => {
        const existing = prev.find((c) => c.id === item.id);
        if (existing) {
          return prev.map((c) => (c.id === item.id ? { ...c, qty: c.qty + item.qty } : c));
        }
        return [...prev, item];
      });
      showToast(`Added ${item.qty} ${item.unit} of ${item.name} to cart 🛒`, 'success');
    },
    [showToast]
  );

  const updateCartQty = useCallback((id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  }, []);

  const removeFromCart = useCallback(
    (id: string) => {
      setCart((prev) => prev.filter((item) => item.id !== id));
      showToast('Item removed from cart', 'info');
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const openGoogleSearch = useCallback((initialQuery = '') => {
    setGoogleSearchQuery(initialQuery);
    setGoogleSearchOpen(true);
  }, []);

  const closeGoogleSearch = useCallback(() => {
    setGoogleSearchOpen(false);
  }, []);

  const refreshLocation = useCallback(async () => {
    const loc = await detectCurrentLocation();
    setLocation(loc);
    showToast(`📍 GPS: ${loc.city}, ${loc.state} • Nearest Mandi: ${loc.nearestMandi} (${loc.mandiDistance} km)`, 'success');
  }, [showToast]);

  const refreshSupabaseStatus = useCallback(() => {
    setSupabaseConnected(isSupabaseConfigured());
  }, []);

  const logout = useCallback(async () => {
    const sb = getSupabaseClient();
    if (sb) {
      try {
        await sb.auth.signOut();
      } catch {
        // ignore
      }
    }
    setCurrentUser(null);
    showToast('Signed out. See you soon! 👋', 'info');
  }, [setCurrentUser, showToast]);

  // Global Ctrl+K shortcut for Google Agri Search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openGoogleSearch('');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openGoogleSearch]);

  // Listen to Supabase Auth OAuth redirects + Realtime table updates when configured
  useEffect(() => {
    const sb = getSupabaseClient();
    if (!sb) return;

    const { data: authSub } = sb.auth.onAuthStateChange((event, session) => {
      if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') && session?.user) {
        const u = session.user;
        const meta = (u.user_metadata || {}) as Record<string, string>;
        const name = meta.full_name || meta.name || (u.email ? u.email.split('@')[0] : 'Agri User');
        const pendingRole = (localStorage.getItem('ash_pending_oauth_role') as AppUser['role']) || 'farmer';
        const role = ((meta.role as string) === 'buyer' ? 'buyer' : pendingRole === 'buyer' ? 'buyer' : 'farmer') as AppUser['role'];
        // Prevent blocked user or non-Sai-Reddy admin elevation via OAuth
        const existingLocal = db.getAll('users').find((loc) => loc.email.toLowerCase() === (u.email || '').toLowerCase());
        if (existingLocal && existingLocal.is_active === false) {
          void sb.auth.signOut();
          showToast('🚫 Your account is blocked by Administrator (Sai Reddy).', 'error');
          return;
        }
        const formatted: AppUser = existingLocal || {
          id: u.id,
          farmer_id: role === 'buyer' ? `B-${Date.now().toString().slice(-6)}` : `F-${Date.now().toString().slice(-6)}`,
          username: (u.email ? u.email.split('@')[0] : 'user').toLowerCase(),
          name,
          email: u.email || '',
          mobile: meta.mobile || '+91 9842112233',
          role,
          state: meta.state || 'Andhra Pradesh',
          district: meta.district || 'Tirupati',
          farmName: role === 'farmer' ? `${name}'s Smart Farm` : undefined,
          company: role === 'buyer' ? `${name} Trading Co` : undefined,
          avatar: meta.avatar_url || name.substring(0, 2).toUpperCase(),
          avatarColor: role === 'buyer' ? '#0ea5e9' : '#6366f1',
          verified: true,
          is_active: true,
          auth_provider: 'google',
        };
        setCurrentUser(formatted);
        if (!existingLocal) {
          void db.insert('users', formatted);
        }
      }
    });

    // Hydrate remote tables in background
    void Promise.all([
      db.fetchRemote('products'),
      db.fetchRemote('orders'),
      db.fetchRemote('market_prices'),
      db.fetchRemote('community_posts'),
      db.fetchRemote('notifications'),
    ]);

    const channel = sb
      .channel('ash-v4-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'products' }, (payload) => {
        const prod = payload.new as { name?: string };
        showToast(`New produce listed: ${prod?.name || 'Harvest Lot'}`, 'info');
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, (payload) => {
        const ord = payload.new as { order_id?: string };
        showToast(`New order received: ${ord?.order_id || 'Order'}`, 'success');
      })
      .subscribe();

    return () => {
      authSub.subscription.unsubscribe();
      void sb.removeChannel(channel);
    };
  }, [supabaseConnected, setCurrentUser, showToast]);

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        currentPage,
        navigateTo,
        colorMode,
        toggleColorMode,
        language,
        setLanguage,
        t,
        toasts,
        showToast,
        dismissToast,
        cart,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        isCartOpen,
        setCartOpen,
        isGoogleSearchOpen,
        openGoogleSearch,
        closeGoogleSearch,
        googleSearchQuery,
        location,
        refreshLocation,
        supabaseConnected,
        refreshSupabaseStatus,
        unreadNotifsCount,
        setUnreadNotifsCount,
        mobileInterface,
        setMobileInterface,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
