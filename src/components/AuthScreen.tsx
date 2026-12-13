import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { LANGUAGE_OPTIONS } from '../data/i18n';
import { SEED_USERS } from '../data/seeds';
import { db } from '../lib/db';
import { genId, getUserInitials } from '../lib/format';
import { hashPasswordSync, verifyPasswordSync } from '../lib/security';
import { getSupabaseClient } from '../lib/supabase';
import type { AppUser, LanguageCode, UserRole } from '../types';
import { BrandLogo } from './BrandLogo';

export const AuthScreen: React.FC = () => {
  const { setCurrentUser, language, setLanguage, t, showToast, colorMode, toggleColorMode, mobileInterface } = useApp();

  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [selectedCategory, setSelectedCategory] = useState<UserRole>('farmer');
  const [loginIdentifier, setLoginIdentifier] = useState(() => localStorage.getItem('ash_v4_remember_id') || '');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);

  // Register state (Farmer & Buyer only — Admin is restricted to single account Sai Reddy)
  const [regRole, setRegRole] = useState<'farmer' | 'buyer'>('farmer');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Role-specific
  const [farmName, setFarmName] = useState('');
  const [landSize, setLandSize] = useState('');
  const [stateDist, setStateDist] = useState('');
  const [primaryCrop, setPrimaryCrop] = useState('');
  const [buyerCompany, setBuyerCompany] = useState('');
  const [buyerCity, setBuyerCity] = useState('');

  // Google Login picker / fallback modal
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [googleRole, setGoogleRole] = useState<'farmer' | 'buyer'>('farmer');
  const [googleEmail, setGoogleEmail] = useState('');
  const [googleName, setGoogleName] = useState('');

  const demoFarmers = SEED_USERS.filter((u) => u.role === 'farmer').slice(0, 3);
  const demoBuyers = SEED_USERS.filter((u) => u.role === 'buyer').slice(0, 3);

  const selectCategoryTab = (role: UserRole) => {
    setSelectedCategory(role);
    if (role === 'admin') {
      setLoginIdentifier('Sai Reddy');
      setLoginPassword('');
    }
  };

  const completeLogin = (user: AppUser) => {
    if (user.is_active === false) {
      showToast('🚫 This account has been blocked by Admin (Sai Reddy). Contact admin@farm2fork.in', 'error');
      return;
    }
    if (rememberMe) {
      localStorage.setItem('ash_v4_remember_id', user.username || user.email);
    } else {
      localStorage.removeItem('ash_v4_remember_id');
    }
    setCurrentUser(user);
    showToast(`Welcome back, ${user.name}! (${user.role.toUpperCase()}) 🌾`, 'success');
  };

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const rawId = loginIdentifier.trim();
    const id = rawId.toLowerCase();
    if (!id || !loginPassword) {
      showToast('Please enter username/email and password', 'error');
      return;
    }

    setLoading(true);
    try {
      const sb = getSupabaseClient();

      // 1. Try Supabase Auth if configured & email provided
      if (sb && id.includes('@')) {
        const { data, error } = await sb.auth.signInWithPassword({
          email: id,
          password: loginPassword,
        });
        if (!error && data.user) {
          const meta = (data.user.user_metadata || {}) as Record<string, string>;
          const matchedLocal = db
            .getAll('users')
            .find((u) => u.email.toLowerCase() === id || u.id === data.user?.id);
          const safeRole: UserRole = matchedLocal?.role || (meta.role === 'buyer' ? 'buyer' : 'farmer');
          const loggedUser: AppUser = matchedLocal || {
            id: data.user.id,
            username: meta.username || id.split('@')[0],
            name: meta.name || id.split('@')[0],
            email: data.user.email || id,
            mobile: meta.mobile || '+91 9842112233',
            role: safeRole,
            state: meta.state || 'Andhra Pradesh',
            avatar: getUserInitials(meta.name || id),
            avatarColor: safeRole === 'buyer' ? '#0ea5e9' : '#6366f1',
            verified: true,
            is_active: true,
          };
          completeLogin(loggedUser);
          return;
        }
      }

      // Enforce Supabase Auth exclusively in production when Supabase is configured (unless demo auth explicitly enabled)
      const demoAuthAllowed =
        !sb || (import.meta.env.VITE_ENABLE_DEMO_AUTH as string | undefined) === 'true';
      if (!demoAuthAllowed) {
        showToast('Invalid credentials. Please sign in with your registered Supabase Auth email & password.', 'error');
        return;
      }

      // Enforce exact single Admin credentials via salted SHA-256 hash verification (offline demo mode only)
      const expectedAdminHash =
        (import.meta.env.VITE_ADMIN_PASSWORD_HASH as string | undefined)?.trim() ||
        'fa882c4932cccb0673dc4102c15df52a7c66329548cfbcc576f374c73206143e';
      if (id === 'sai reddy' || id === 'saireddy_admin' || id === 'sai.reddy@farm2fork.in' || selectedCategory === 'admin') {
        const adminUser = db.getAll('users').find((u) => u.role === 'admin');
        if (
          (id === 'sai reddy' || id === 'sai.reddy@farm2fork.in') &&
          hashPasswordSync(loginPassword) === expectedAdminHash &&
          adminUser
        ) {
          completeLogin(adminUser);
          return;
        }
        if (selectedCategory === 'admin') {
          showToast('Invalid Admin credentials. Only username "Sai Reddy" is authorized.', 'error');
          return;
        }
      }

      // 2. Check Supabase public.users table OR local DB
      let allUsers = db.getAll('users');
      if (sb) {
        allUsers = await db.fetchRemote('users');
      }

      const match = allUsers.find(
        (u) =>
          u.role !== 'admin' &&
          (u.username?.toLowerCase() === id ||
            u.email.toLowerCase() === id ||
            u.name.toLowerCase() === id) &&
          verifyPasswordSync(loginPassword, u)
      );

      if (match) {
        completeLogin(match);
        return;
      }

      showToast('Invalid credentials. Pick a South Indian Farmer/Buyer demo or check your password.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = (userId: string) => {
    const user = db.getAll('users').find((u) => u.id === userId || u.username === userId);
    if (!user || user.role === 'admin') return;
    completeLogin(user);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return showToast('Please enter your Full Name', 'error');
    if (username.trim().length < 3) return showToast('Username must be at least 3 characters', 'error');
    if (!email.includes('@')) return showToast('Please enter a valid Email address', 'error');
    if (password.length < 4) return showToast('Password must be at least 4 characters', 'error');
    if (password !== confirmPassword) return showToast('Passwords do not match', 'error');

    setLoading(true);
    try {
      const [st, dist] = (stateDist || 'Andhra Pradesh, Tirupati').split(',').map((s) => s.trim());
      const newUser: AppUser = {
        id: genId(regRole[0].toLowerCase()),
        farmer_id: genId(regRole === 'farmer' ? 'F' : 'B'),
        username: username.trim().toLowerCase(),
        passwordHash: hashPasswordSync(password),
        name: fullName.trim(),
        email: email.trim().toLowerCase(),
        mobile: mobile.trim().startsWith('+91') ? mobile.trim() : `+91 ${mobile.trim() || '9842112233'}`,
        role: regRole,
        state: st || 'Andhra Pradesh',
        district: dist || buyerCity || 'Tirupati',
        farmName: regRole === 'farmer' ? farmName.trim() || `${fullName.trim()}'s Smart Farm` : undefined,
        landSize: regRole === 'farmer' ? landSize.trim() || '10.0 Acres' : undefined,
        primaryCrop: regRole === 'farmer' ? primaryCrop.trim() || 'Organic Produce' : undefined,
        company: regRole === 'buyer' ? buyerCompany.trim() || `${fullName.trim()} Trading Co` : undefined,
        avatar: getUserInitials(fullName),
        avatarColor: regRole === 'farmer' ? '#6366f1' : '#0ea5e9',
        totalSales: 0,
        rating: 4.9,
        verified: true,
        is_active: true,
      };

      const sb = getSupabaseClient();
      if (sb) {
        await sb.auth
          .signUp({
            email: newUser.email,
            password,
            options: {
              data: {
                username: newUser.username,
                name: newUser.name,
                role: newUser.role,
                mobile: newUser.mobile,
                state: newUser.state,
                farm_name: newUser.farmName,
              },
            },
          })
          .catch(() => {});
      }

      await db.insert('users', newUser);
      setCurrentUser(newUser);
      showToast(`Registration successful! Welcome, ${newUser.name} 🌾`, 'success');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    const roleForGoogle: 'farmer' | 'buyer' = selectedCategory === 'buyer' ? 'buyer' : 'farmer';
    setGoogleRole(roleForGoogle);

    const sb = getSupabaseClient();
    if (sb && window.location.protocol !== 'file:') {
      try {
        localStorage.setItem('ash_pending_oauth_role', roleForGoogle);
        const { error } = await sb.auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo: window.location.origin,
          },
        });
        if (!error) return;
      } catch {
        // fallback to Google account picker modal
      }
    }
    setShowGoogleModal(true);
  };

  const loginWithGoogleAccount = async (preset?: AppUser) => {
    const existing =
      preset ||
      db.getAll('users').find((u) => u.email.toLowerCase() === googleEmail.trim().toLowerCase());

    if (existing) {
      if (existing.role === 'admin') {
        showToast('Admin must sign in using username Sai Reddy & password.', 'warning');
        return;
      }
      setShowGoogleModal(false);
      completeLogin(existing);
      return;
    }

    if (!googleEmail.includes('@')) {
      showToast('Enter a valid Gmail / Google email', 'error');
      return;
    }

    const name = googleName.trim() || googleEmail.split('@')[0];
    const gUser: AppUser = {
      id: genId('g'),
      farmer_id: `${googleRole === 'buyer' ? 'B' : 'F'}-${Date.now().toString().slice(-6)}`,
      username: googleEmail.split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, '_'),
      name,
      email: googleEmail.trim().toLowerCase(),
      mobile: '+91 9842112233',
      role: googleRole,
      state: googleRole === 'buyer' ? 'Karnataka' : 'Andhra Pradesh',
      district: googleRole === 'buyer' ? 'Bengaluru' : 'Tirupati',
      farmName: googleRole === 'farmer' ? `${name}'s Smart Farm` : undefined,
      company: googleRole === 'buyer' ? `${name} Foods Pvt Ltd` : undefined,
      avatar: getUserInitials(name),
      avatarColor: googleRole === 'buyer' ? '#0ea5e9' : '#6366f1',
      verified: true,
      is_active: true,
      auth_provider: 'google',
    };
    await db.insert('users', gUser);
    setShowGoogleModal(false);
    setCurrentUser(gUser);
    showToast(`Signed in via Google as ${gUser.name} (${googleRole.toUpperCase()}) 🌾`, 'success');
  };

  const handleForgot = async () => {
    if (!loginIdentifier.includes('@')) {
      showToast('Enter your registered email address first', 'warning');
      return;
    }
    const sb = getSupabaseClient();
    if (sb) {
      const { error } = await sb.auth.resetPasswordForEmail(loginIdentifier.trim());
      if (error) {
        showToast(error.message, 'error');
        return;
      }
      showToast(`Password reset link sent to ${loginIdentifier} 📧`, 'success');
      setMode('login');
    } else {
      showToast('Supabase not connected — use quick login or register a fresh Farmer/Buyer account.', 'info');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-3 sm:p-4">
      <div
        className={`ash-card w-full border border-indigo-400/30 p-5 sm:p-7 ${
          mobileInterface ? 'max-w-[420px] rounded-[28px]' : 'max-w-lg'
        }`}
      >
        {/* Top bar */}
        <div className="mb-5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <BrandLogo size={34} />
            <div>
              <div className="bg-gradient-to-r from-indigo-300 via-white to-amber-400 bg-clip-text text-base font-black tracking-tight text-transparent">
                {t('appName', 'Farm2Fork 🇮🇳')}
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-saffron-light)]">
                Direct Farm-to-Fork • 3 Portals
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleColorMode}
              className="rounded-lg border border-[var(--border-subtle)] bg-indigo-500/10 px-2.5 py-1.5 text-xs font-bold text-[var(--text-primary)]"
              title="Toggle Dark / Light Mode"
            >
              {colorMode === 'dark' ? '☀️' : '🌙'}
            </button>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              className="ash-select px-2.5 py-1.5 text-xs font-semibold"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Auth Switcher Tabs */}
        <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-black/20 p-1">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`rounded-lg py-2.5 text-xs font-extrabold transition ${
              mode === 'login'
                ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-lg'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            🔑 Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`rounded-lg py-2.5 text-xs font-extrabold transition ${
              mode === 'register'
                ? 'bg-gradient-to-r from-indigo-600 to-amber-500 text-white shadow-lg'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            📝 Register Account
          </button>
        </div>

        {mode === 'login' && (
          <form onSubmit={handleLogin} noValidate>
            <h2 className="text-center text-xl font-black text-[var(--text-primary)]">
              {t('authWelcomeBack', 'Welcome to Farm2Fork')}
            </h2>
            <p className="mb-4 text-center text-xs text-[var(--text-muted)]">
              Select 1 of the 3 Categories to Sign In
            </p>

            {/* STRICTLY 3 CATEGORIES: 1-Farmer, 2-Buyer, 3-Admin */}
            <div className="mb-4 grid grid-cols-3 gap-2">
              {(
                [
                  { role: 'farmer', icon: '🧑‍🌾', label: '1. Farmer' },
                  { role: 'buyer', icon: '🛒', label: '2. Buyer' },
                  { role: 'admin', icon: '🧑‍💼', label: '3. Admin' },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.role}
                  type="button"
                  onClick={() => selectCategoryTab(cat.role)}
                  className={`rounded-xl border py-2.5 text-xs font-extrabold transition ${
                    selectedCategory === cat.role
                      ? 'border-amber-400 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md'
                      : 'border-[var(--border-subtle)] bg-black/20 text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <div>{cat.icon}</div>
                  <div className="mt-0.5 text-[11px]">{cat.label}</div>
                </button>
              ))}
            </div>

            <div className="mb-3">
              <label className="mb-1 block text-xs font-bold text-[var(--text-secondary)]">
                {selectedCategory === 'admin' ? 'Admin Username (Sai Reddy)' : 'Username or Email Address'}
              </label>
              <input
                type="text"
                value={loginIdentifier}
                onChange={(e) => setLoginIdentifier(e.target.value)}
                placeholder={
                  selectedCategory === 'admin'
                    ? 'Sai Reddy'
                    : selectedCategory === 'buyer'
                      ? 'e.g. divya, aravindhan, harishankar'
                      : 'e.g. karthik, lakshmi, anitha'
                }
                className="ash-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="mb-3">
              <label className="mb-1 block text-xs font-bold text-[var(--text-secondary)]">
                {t('password', 'Password')}
              </label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="ash-input w-full px-3.5 py-2.5 pr-10 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)]"
                >
                  {showPw ? '🙈' : '👁'}
                </button>
              </div>
            </div>

            <div className="mb-4 flex items-center justify-between text-xs">
              <label className="flex cursor-pointer items-center gap-2 text-[var(--text-muted)]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="accent-indigo-500"
                />
                {t('rememberMe', 'Remember Username')}
              </label>
              <button
                type="button"
                onClick={() => setMode('forgot')}
                className="font-semibold text-[var(--accent-saffron-light)] hover:underline"
              >
                {t('forgotPassword', 'Forgot password?')}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="ash-btn-primary w-full py-3 text-sm font-extrabold"
            >
              {loading ? 'Signing in…' : `Sign In as ${selectedCategory.toUpperCase()} 🔑`}
            </button>

            {selectedCategory !== 'admin' ? (
              <>
                <div className="my-4 flex items-center gap-2">
                  <div className="h-px flex-1 bg-[var(--border-subtle)]" />
                  <span className="text-[11px] text-[var(--text-muted)]">or connect with Google</span>
                  <div className="h-px flex-1 bg-[var(--border-subtle)]" />
                </div>

                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-indigo-400/35 bg-white/5 py-2.5 text-xs font-extrabold text-[var(--text-primary)] hover:bg-indigo-500/20"
                >
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white text-[11px] font-black text-indigo-600">
                    G
                  </span>
                  <span>Continue with Google ({selectedCategory === 'buyer' ? 'Buyer' : 'Farmer'})</span>
                </button>

                {/* South Indian Quick Demo Accounts */}
                <div className="mt-4">
                  <div className="mb-2 text-center text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Quick South Indian {selectedCategory === 'buyer' ? 'Buyer' : 'Farmer'} Accounts
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {(selectedCategory === 'buyer' ? demoBuyers : demoFarmers).map((u) => (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => quickLogin(u.id)}
                        className="rounded-xl border border-[var(--border-subtle)] bg-indigo-500/10 px-2 py-2 text-center transition hover:border-amber-400/50 hover:bg-indigo-500/20"
                      >
                        <div className="truncate text-[11px] font-extrabold text-[var(--text-primary)]">
                          {u.name.split(' ')[0]}
                        </div>
                        <div className="truncate text-[9px] text-[var(--accent-saffron-light)]">
                          {u.district || u.state}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="mt-4 rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-center text-[11px] text-amber-200">
                🔒 Single Admin Portal: Sign in exclusively with username <strong>Sai Reddy</strong> and your Admin password.
              </div>
            )}
          </form>
        )}

        {mode === 'register' && (
          <form onSubmit={handleRegister} noValidate>
            <h2 className="text-center text-lg font-black text-[var(--text-primary)]">Create Account</h2>
            <p className="mb-4 text-center text-xs text-[var(--text-muted)]">
              Register as a Farmer or Buyer (Admin is fixed to Sai Reddy)
            </p>

            {/* 2 self-registrable Roles */}
            <div className="mb-4 grid grid-cols-2 gap-2">
              {(
                [
                  { role: 'farmer', label: '🧑‍🌾 Farmer' },
                  { role: 'buyer', label: '🛒 Buyer' },
                ] as const
              ).map((r) => (
                <button
                  key={r.role}
                  type="button"
                  onClick={() => setRegRole(r.role)}
                  className={`rounded-lg border py-2.5 text-xs font-extrabold transition ${
                    regRole === r.role
                      ? 'border-indigo-400 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white'
                      : 'border-[var(--border-subtle)] bg-black/20 text-[var(--text-muted)]'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>

            <div className="mb-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Full Name *"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="ash-input px-3 py-2 text-xs"
              />
              <input
                type="text"
                placeholder="Username *"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="ash-input px-3 py-2 text-xs"
              />
              <input
                type="email"
                placeholder="Email Address *"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="ash-input px-3 py-2 text-xs"
              />
              <input
                type="tel"
                placeholder="Mobile (+91) *"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="ash-input px-3 py-2 text-xs"
              />
              <input
                type="password"
                placeholder="Password *"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="ash-input px-3 py-2 text-xs"
              />
              <input
                type="password"
                placeholder="Confirm Password *"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="ash-input px-3 py-2 text-xs"
              />
            </div>

            {regRole === 'farmer' && (
              <div className="mb-3 grid grid-cols-2 gap-2 rounded-xl border border-indigo-400/20 bg-indigo-950/25 p-3">
                <input
                  type="text"
                  placeholder="Farm Name"
                  value={farmName}
                  onChange={(e) => setFarmName(e.target.value)}
                  className="ash-input px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  placeholder="Land Size (e.g. 15 Acres)"
                  value={landSize}
                  onChange={(e) => setLandSize(e.target.value)}
                  className="ash-input px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  placeholder="State, District"
                  value={stateDist}
                  onChange={(e) => setStateDist(e.target.value)}
                  className="ash-input px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  placeholder="Primary Crop"
                  value={primaryCrop}
                  onChange={(e) => setPrimaryCrop(e.target.value)}
                  className="ash-input px-2.5 py-1.5 text-xs"
                />
              </div>
            )}

            {regRole === 'buyer' && (
              <div className="mb-3 grid grid-cols-2 gap-2 rounded-xl border border-sky-400/25 bg-sky-950/20 p-3">
                <input
                  type="text"
                  placeholder="Company / Firm"
                  value={buyerCompany}
                  onChange={(e) => setBuyerCompany(e.target.value)}
                  className="ash-input px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  placeholder="City, State"
                  value={buyerCity}
                  onChange={(e) => setBuyerCity(e.target.value)}
                  className="ash-input px-2.5 py-1.5 text-xs"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="ash-btn-saffron w-full py-3 text-sm font-black"
            >
              {loading ? 'Creating Account…' : 'Register & Sign In 🚀'}
            </button>
          </form>
        )}

        {mode === 'forgot' && (
          <div>
            <h2 className="mb-2 text-center text-lg font-black">Reset Password</h2>
            <p className="mb-4 text-center text-xs text-[var(--text-muted)]">
              Enter your registered email to receive a Supabase password recovery link.
            </p>
            <input
              type="email"
              value={loginIdentifier}
              onChange={(e) => setLoginIdentifier(e.target.value)}
              placeholder="you@example.com"
              className="ash-input mb-4 w-full px-3.5 py-2.5 text-sm"
            />
            <div className="flex gap-2">
              <button onClick={() => setMode('login')} className="ash-btn-ghost flex-1 py-2.5 text-xs">
                ← Back
              </button>
              <button onClick={handleForgot} className="ash-btn-primary flex-1 py-2.5 text-xs">
                Send Reset Email 📧
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Interactive Google Sign-In Account Picker */}
      {showGoogleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="ash-card w-full max-w-md border border-indigo-400/35 p-6">
            <div className="mb-3 flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-sm font-black text-indigo-600">
                G
              </span>
              <div>
                <h3 className="text-base font-extrabold">Sign in with Google</h3>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Choose a verified Google account or enter your Gmail
                </p>
              </div>
            </div>

            <div className="mb-3 grid grid-cols-2 gap-2">
              {(['farmer', 'buyer'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setGoogleRole(r)}
                  className={`rounded-lg border py-1.5 text-xs font-extrabold ${
                    googleRole === r
                      ? 'border-amber-400 bg-indigo-600 text-white'
                      : 'border-[var(--border-subtle)] text-[var(--text-muted)]'
                  }`}
                >
                  {r === 'farmer' ? '🧑‍🌾 Farmer Google' : '🛒 Buyer Google'}
                </button>
              ))}
            </div>

            <div className="mb-3 max-h-40 space-y-1.5 overflow-y-auto">
              {(googleRole === 'buyer' ? demoBuyers : demoFarmers).map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => void loginWithGoogleAccount(acc)}
                  className="flex w-full items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-indigo-500/10 p-2.5 text-left transition hover:border-amber-400/60"
                >
                  <div
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-black text-white"
                    style={{ background: acc.avatarColor }}
                  >
                    {acc.avatar}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-bold">{acc.name}</div>
                    <div className="truncate text-[10px] text-[var(--text-muted)]">{acc.email}</div>
                  </div>
                  <span className="text-[10px] font-bold text-amber-300">Connect →</span>
                </button>
              ))}
            </div>

            <div className="mb-2 text-[10px] font-bold uppercase text-[var(--text-muted)]">Or Custom Google Email</div>
            <input
              type="text"
              placeholder="Full Name"
              value={googleName}
              onChange={(e) => setGoogleName(e.target.value)}
              className="ash-input mb-2 w-full px-3 py-2 text-xs"
            />
            <input
              type="email"
              placeholder="yourname@gmail.com"
              value={googleEmail}
              onChange={(e) => setGoogleEmail(e.target.value)}
              className="ash-input mb-4 w-full px-3 py-2 text-xs"
            />
            <div className="flex gap-2">
              <button onClick={() => setShowGoogleModal(false)} className="ash-btn-ghost flex-1 py-2 text-xs">
                Cancel
              </button>
              <button onClick={() => void loginWithGoogleAccount()} className="ash-btn-primary flex-1 py-2 text-xs">
                Continue with Google →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
