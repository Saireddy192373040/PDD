import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { LANGUAGE_OPTIONS } from '../data/i18n';
import { NAV_CONFIG } from '../data/seeds';
import { isNativeMobile } from '../lib/capacitor';
import { capitalize, getUserInitials } from '../lib/format';
import type { LanguageCode, PageId } from '../types';
import { BrandLogo } from './BrandLogo';

interface AppShellProps {
  pageTitle: string;
  pageSubtitle: string;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ pageTitle, pageSubtitle, children }) => {
  const {
    currentUser,
    currentPage,
    navigateTo,
    colorMode,
    toggleColorMode,
    language,
    setLanguage,
    t,
    location,
    refreshLocation,
    openGoogleSearch,
    unreadNotifsCount,
    supabaseConnected,
    cart,
    setCartOpen,
    mobileInterface,
    setMobileInterface,
    logout,
  } = useApp();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreSheetOpen, setMoreSheetOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');

  useEffect(() => {
    setMoreSheetOpen(false);
    setMobileOpen(false);
  }, [currentPage]);

  if (!currentUser) return null;

  const navSections = NAV_CONFIG[currentUser.role] || NAV_CONFIG.farmer;
  const allNavItems = navSections.flatMap((s) => s.items);

  const handleGlobalSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return;
    const q = globalSearch.trim();
    if (!q) return;
    openGoogleSearch(q);
  };

  const mobileBottomTabs: { id: PageId; icon: string; label: string }[] =
    currentUser.role === 'buyer'
      ? [
          { id: 'dashboard', icon: '🏠', label: 'Home' },
          { id: 'marketplace', icon: '🛒', label: 'Market' },
          { id: 'orders', icon: '📦', label: 'Orders' },
          { id: 'supply-chain', icon: '🗺️', label: 'Demand' },
        ]
      : currentUser.role === 'admin'
        ? [
            { id: 'dashboard', icon: '🏠', label: 'Home' },
            { id: 'manage-farmers', icon: '🧑‍🌾', label: 'Farmers' },
            { id: 'supply-chain', icon: '🗺️', label: 'Map/Stock' },
            { id: 'analytics', icon: '📊', label: 'Tally' },
          ]
        : [
            { id: 'dashboard', icon: '🏠', label: 'Home' },
            { id: 'market-prices', icon: '📈', label: 'e-NAM/ML' },
            { id: 'supply-chain', icon: '🗺️', label: 'Demand' },
            { id: 'orders', icon: '📦', label: 'Orders' },
          ];

  const handleSelectNav = (id: PageId) => {
    navigateTo(id);
    setMobileOpen(false);
    setMoreSheetOpen(false);
  };

  // ── DEDICATED MOBILE APP INTERFACE (for Farm2Fork_Mobile_App.html & Capacitor Android/iOS) ──
  if (mobileInterface) {
    const native = isNativeMobile();
    return (
      <div className={native ? 'min-h-screen w-full' : 'flex min-h-screen w-full items-center justify-center sm:p-4'}>
        {!native && (
          <button
            onClick={() => setMobileInterface(false)}
            className="no-print fixed right-4 top-4 z-50 hidden rounded-full border border-indigo-400/35 bg-[var(--surface-1)]/90 px-3.5 py-1.5 text-xs font-bold text-[var(--text-primary)] shadow-lg backdrop-blur-md md:flex"
          >
            💻 Switch to Web Desktop View
          </button>
        )}

        <div
          className={
            native
              ? 'relative flex h-screen w-full flex-col overflow-hidden bg-[var(--bg-app)]'
              : 'relative flex h-screen w-full flex-col overflow-hidden bg-[var(--bg-app)] sm:h-[844px] sm:max-h-[94vh] sm:max-w-[430px] sm:rounded-[34px] sm:border-[3px] sm:border-indigo-400/45 sm:shadow-[0_25px_70px_rgba(4,6,20,0.85)]'
          }
        >
          {/* Compact Mobile App Topbar */}
          <header className="safe-top shrink-0 border-b border-[var(--border-subtle)] bg-[var(--surface-1)]/95 px-4 py-3 backdrop-blur-xl">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <BrandLogo size={30} />
                <div className="min-w-0">
                  <div className="truncate bg-gradient-to-r from-indigo-300 via-white to-amber-400 bg-clip-text text-sm font-black text-transparent">
                    Farm2Fork 🇮🇳
                  </div>
                  <div className="truncate text-[10px] font-semibold text-[var(--text-muted)]">
                    {t(currentPage, pageTitle)} · {location.city}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={refreshLocation}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-indigo-500/10 text-xs"
                  title="Detect GPS"
                >
                  📍
                </button>
                <button
                  onClick={() => openGoogleSearch('')}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-indigo-500/10 text-xs"
                  title="Agri Search"
                >
                  🔍
                </button>
                <button
                  onClick={() => setCartOpen(true)}
                  className="relative flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-indigo-500/10 text-xs"
                  title="Cart"
                >
                  🛒
                  {cart.length > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-400 text-[9px] font-black text-slate-950">
                      {cart.length}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => handleSelectNav('notifications')}
                  className="relative flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-indigo-500/10 text-xs"
                  title="Notifications"
                >
                  🔔
                  {unreadNotifsCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-500 text-[9px] font-black text-white">
                      {unreadNotifsCount}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => handleSelectNav('profile')}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-black text-white"
                  style={{ background: currentUser.avatarColor || '#6366f1' }}
                  title="Profile"
                >
                  {getUserInitials(currentUser.name)}
                </button>
              </div>
            </div>
          </header>

          {/* Scrollable Mobile Content */}
          <main className="flex-1 overflow-y-auto px-3.5 pb-6 pt-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h1 className="text-base font-black text-[var(--text-primary)]">{t(currentPage, pageTitle)}</h1>
                {pageSubtitle && <p className="text-[11px] text-[var(--text-muted)]">{pageSubtitle}</p>}
              </div>
              <span
                className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                  supabaseConnected ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                }`}
              >
                {supabaseConnected ? '🟢 Cloud DB' : '🟡 Offline'}
              </span>
            </div>
            {children}
          </main>

          {/* More App Launcher Sheet */}
          {moreSheetOpen && (
            <div className="absolute inset-0 z-50 flex flex-col justify-end bg-black/70 backdrop-blur-sm">
              <div className="max-h-[82%] overflow-y-auto rounded-t-3xl border-t border-indigo-400/35 bg-[var(--surface-1)] p-5 shadow-2xl">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-black">All Farm2Fork Tools</div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Signed in as {currentUser.name} ({capitalize(currentUser.role)})
                    </div>
                  </div>
                  <button
                    onClick={() => setMoreSheetOpen(false)}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500/15 text-xs font-bold"
                  >
                    ✕
                  </button>
                </div>

                {/* Big Touch Tiles */}
                <div className="grid grid-cols-3 gap-2.5">
                  {allNavItems.map((item) => {
                    const active = currentPage === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleSelectNav(item.id as PageId)}
                        className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl border p-3 text-center transition ${
                          active
                            ? 'border-amber-400 bg-indigo-600/30 text-white'
                            : 'border-[var(--border-subtle)] bg-indigo-500/5 text-[var(--text-primary)] hover:bg-indigo-500/15'
                        }`}
                      >
                        <span className="text-2xl">{item.icon}</span>
                        <span className="line-clamp-1 text-[11px] font-bold">{t(item.id, item.label)}</span>
                      </button>
                    );
                  })}
                  <button
                    onClick={() => handleSelectNav('profile')}
                    className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-indigo-500/5 p-3 text-center"
                  >
                    <span className="text-2xl">👤</span>
                    <span className="text-[11px] font-bold">Profile</span>
                  </button>
                </div>

                {/* Quick Settings Row */}
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-4">
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                    className="ash-select flex-1 px-2.5 py-2 text-xs font-semibold"
                  >
                    {LANGUAGE_OPTIONS.map((opt) => (
                      <option key={opt.code} value={opt.code}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <button onClick={toggleColorMode} className="ash-btn-ghost px-3 py-2 text-xs">
                    {colorMode === 'dark' ? '☀️ Light' : '🌙 Dark'}
                  </button>
                  <button
                    onClick={() => {
                      setMoreSheetOpen(false);
                      void logout();
                    }}
                    className="rounded-xl border border-rose-400/30 bg-rose-500/15 px-3 py-2 text-xs font-bold text-rose-300"
                  >
                    🚪 Out
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Mobile Bottom Navigation Bar */}
          <nav className="safe-bottom shrink-0 border-t border-[var(--border-subtle)] bg-[var(--surface-1)]/95 px-2 py-2 backdrop-blur-xl">
            <div className="grid grid-cols-5 items-center">
              {mobileBottomTabs.map((tab) => {
                const active = currentPage === tab.id && !moreSheetOpen;
                return (
                  <button
                    key={tab.id}
                    onClick={() => handleSelectNav(tab.id)}
                    className={`flex flex-col items-center gap-0.5 rounded-xl py-1 text-[10px] font-bold transition ${
                      active ? 'text-[var(--accent-saffron-light)]' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    <span className="text-xl">{tab.icon}</span>
                    <span>{tab.label}</span>
                  </button>
                );
              })}
              <button
                onClick={() => setMoreSheetOpen((v) => !v)}
                className={`flex flex-col items-center gap-0.5 rounded-xl py-1 text-[10px] font-bold transition ${
                  moreSheetOpen ? 'text-[var(--accent-saffron-light)]' : 'text-[var(--text-muted)]'
                }`}
              >
                <span className="text-xl">☰</span>
                <span>More</span>
              </button>
            </div>
          </nav>
        </div>
      </div>
    );
  }

  // ── WEB DESKTOP INTERFACE (with mobile responsive fallback) ──
  return (
    <div className="flex min-h-screen w-full">
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`safe-top fixed inset-y-0 left-0 z-50 flex flex-col border-r border-[var(--border-subtle)] bg-[var(--surface-1)]/95 backdrop-blur-xl transition-all duration-200 lg:static ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${collapsed ? 'w-20' : 'w-64'}`}
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-4">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <BrandLogo size={32} />
            {!collapsed && (
              <span className="truncate bg-gradient-to-r from-indigo-300 via-white to-amber-400 bg-clip-text text-sm font-black tracking-tight text-transparent">
                Farm2Fork 🇮🇳
              </span>
            )}
          </div>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden h-7 w-7 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-indigo-500/10 text-xs text-[var(--text-primary)] lg:flex"
            title="Collapse sidebar"
          >
            {collapsed ? '▶' : '◀'}
          </button>
        </div>

        <button
          onClick={() => handleSelectNav('profile')}
          className="mx-3 mt-3 flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-indigo-500/10 p-2.5 text-left transition hover:border-amber-400/40"
        >
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-black text-white"
            style={{ background: currentUser.avatarColor || '#6366f1' }}
          >
            {getUserInitials(currentUser.name)}
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-extrabold text-[var(--text-primary)]">{currentUser.name}</div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent-saffron-light)]">
                {capitalize(currentUser.role)}
              </div>
            </div>
          )}
        </button>

        <nav className="mt-3 flex-1 overflow-y-auto px-3 pb-4">
          {navSections.map((sec) => (
            <div key={sec.section} className="mb-4">
              {!collapsed && (
                <div className="mb-1.5 px-2 text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)]">
                  {sec.section}
                </div>
              )}
              <div className="flex flex-col gap-1">
                {sec.items.map((item) => {
                  const active = currentPage === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleSelectNav(item.id as PageId)}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-bold transition ${
                        active
                          ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md'
                          : 'text-[var(--text-muted)] hover:bg-indigo-500/10 hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span className="text-base">{item.icon}</span>
                      {!collapsed && (
                        <>
                          <span className="flex-1 truncate">{t(item.id, item.label)}</span>
                          {item.badge && (
                            <span
                              className={`rounded-full px-1.5 py-0.5 text-[9px] font-extrabold ${
                                active
                                  ? 'bg-amber-400 text-slate-950'
                                  : 'bg-indigo-500/20 text-[var(--accent-saffron-light)]'
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-[var(--border-subtle)] p-3">
          {!collapsed && (
            <div className="mb-2 flex items-center gap-2 px-1 text-[10px] font-semibold text-[var(--text-muted)]">
              <span className={`h-2 w-2 rounded-full ${supabaseConnected ? 'bg-emerald-400' : 'bg-amber-400'}`} />
              {supabaseConnected ? 'Supabase Live Connected' : 'Local Cache Mode (Configure DB)'}
            </div>
          )}
          <button
            onClick={logout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-400/25 bg-rose-500/10 py-2 text-xs font-bold text-rose-400 hover:bg-rose-500/20"
          >
            <span>🚪</span>
            {!collapsed && <span>{t('signOut', 'Sign Out')}</span>}
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="safe-top sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--surface-1)]/85 px-4 py-3 backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-indigo-500/10 text-base lg:hidden"
              aria-label="Open menu"
            >
              ☰
            </button>
            <div>
              <h1 className="text-base font-black tracking-tight text-[var(--text-primary)] sm:text-lg">
                {t(currentPage, pageTitle)}
              </h1>
              {pageSubtitle && <p className="text-[11px] font-medium text-[var(--text-muted)]">{pageSubtitle}</p>}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setMobileInterface(true)}
              className="hidden items-center gap-1.5 rounded-xl border border-indigo-400/35 bg-indigo-500/10 px-3 py-1.5 text-xs font-bold text-indigo-200 hover:bg-indigo-500/20 md:flex"
            >
              📱 Mobile UI
            </button>

            <button
              onClick={refreshLocation}
              className="hidden items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1.5 text-[11px] font-semibold text-[var(--text-secondary)] hover:bg-indigo-500/20 xl:flex"
            >
              <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse-glow" />
              <span>
                📍 {location.city}, {location.state} ({location.mandiDistance} km)
              </span>
            </button>

            <button
              onClick={() => openGoogleSearch(globalSearch)}
              className="hidden items-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-[var(--accent-saffron-light)] hover:bg-amber-500/25 sm:flex"
            >
              🔍 Search
            </button>

            <div className="relative hidden md:block">
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                onKeyDown={handleGlobalSearch}
                placeholder={t('searchPlaceholder', 'Search crops, farmers, buyers…')}
                className="ash-input w-48 py-1.5 pl-3 pr-3 text-xs"
              />
            </div>

            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              className="ash-select px-2 py-1.5 text-xs font-semibold"
              aria-label="Select Language"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.label}
                </option>
              ))}
            </select>

            <button
              onClick={toggleColorMode}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-indigo-500/10 text-sm"
              title="Toggle Dark / Light Mode"
            >
              {colorMode === 'dark' ? '☀️' : '🌙'}
            </button>

            <button
              onClick={() => setCartOpen(true)}
              className="relative flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-indigo-500/10 text-sm"
              title="Open Shopping Cart"
            >
              🛒
              {cart.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-400 text-[9px] font-black text-slate-950">
                  {cart.length}
                </span>
              )}
            </button>

            <button
              onClick={() => navigateTo('notifications')}
              className="relative flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-indigo-500/10 text-sm"
              title="Notifications"
            >
              🔔
              {unreadNotifsCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-500 text-[9px] font-black text-white">
                  {unreadNotifsCount}
                </span>
              )}
            </button>

            <button
              onClick={() => navigateTo('profile')}
              className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-black text-white shadow"
              style={{ background: currentUser.avatarColor || '#6366f1' }}
              title="Profile"
            >
              {getUserInitials(currentUser.name)}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 pb-24 sm:p-6 lg:pb-8">{children}</main>

        <button
          onClick={() => openGoogleSearch(globalSearch)}
          className="no-print ash-btn-saffron fixed bottom-6 right-6 z-30 hidden items-center gap-2 rounded-full px-4 py-2.5 text-xs shadow-2xl lg:flex"
        >
          <span>🔍</span>
          <span>Smart Search</span>
        </button>

        <nav className="safe-bottom no-print fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-[var(--border-subtle)] bg-[var(--surface-1)]/95 px-2 py-2 backdrop-blur-xl lg:hidden">
          {mobileBottomTabs.map((tab) => {
            const active = currentPage === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => navigateTo(tab.id)}
                className={`flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1 text-[10px] font-bold transition ${
                  active ? 'text-[var(--accent-saffron-light)]' : 'text-[var(--text-muted)]'
                }`}
              >
                <span className="text-lg">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};
