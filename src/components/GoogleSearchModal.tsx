import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { ADVISOR_RECS, QUICK_AGRI_SEARCHES, SEASONAL_DEMAND_DATA } from '../data/seeds';
import { db } from '../lib/db';

export const GoogleSearchModal: React.FC = () => {
  const { isGoogleSearchOpen, closeGoogleSearch, googleSearchQuery, currentUser, navigateTo } = useApp();
  const [query, setQuery] = useState(googleSearchQuery);
  const [submittedQuery, setSubmittedQuery] = useState('');

  useEffect(() => {
    setQuery(googleSearchQuery);
    setSubmittedQuery(googleSearchQuery);
  }, [googleSearchQuery, isGoogleSearchOpen]);

  const activeTerm = (query || submittedQuery).trim();

  // FIRST: Search ALL local Farm2Fork data across Products, Farmers/Buyers, Orders, e-NAM Mandis & Demand Zones
  const inAppResults = useMemo(() => {
    const q = activeTerm.toLowerCase();
    if (!q) return null;

    const products = db
      .getAll('products')
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.farmer.toLowerCase().includes(q) ||
          p.location.toLowerCase().includes(q) ||
          (p.category || '').toLowerCase().includes(q) ||
          (p.variety || '').toLowerCase().includes(q)
      );

    const allUsers = db.getAll('users').filter((u) => u.role !== 'admin');
    const matchedUsers = allUsers.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.state.toLowerCase().includes(q) ||
        (u.district || '').toLowerCase().includes(q) ||
        (u.primaryCrop || '').toLowerCase().includes(q) ||
        (u.company || '').toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
    );

    const orders = db
      .getAll('orders')
      .filter(
        (o) =>
          o.order_id.toLowerCase().includes(q) ||
          o.product_name.toLowerCase().includes(q) ||
          o.farmer.toLowerCase().includes(q) ||
          o.buyer.toLowerCase().includes(q) ||
          o.status.toLowerCase().includes(q)
      );

    const mandis = db
      .getAll('market_prices')
      .filter(
        (m) =>
          m.crop.toLowerCase().includes(q) ||
          m.market.toLowerCase().includes(q) ||
          m.state.toLowerCase().includes(q)
      );

    const demandZones = Object.entries(SEASONAL_DEMAND_DATA).flatMap(([season, spots]) =>
      spots
        .filter(
          (s) =>
            s.topCrop.toLowerCase().includes(q) ||
            s.state.toLowerCase().includes(q) ||
            s.region.toLowerCase().includes(q) ||
            s.mandi.toLowerCase().includes(q) ||
            s.zoneType.replace('_', ' ').includes(q)
        )
        .map((s) => ({ ...s, season }))
    );

    const advice = ADVISOR_RECS.filter(
      (a) => a.category.toLowerCase().includes(q) || a.rec.toLowerCase().includes(q)
    );

    return { products, matchedUsers, orders, mandis, demandZones, advice };
  }, [activeTerm]);

  if (!isGoogleSearchOpen) return null;

  const handleSearch = (q?: string) => {
    const target = (q ?? query).trim();
    if (!target) return;
    setQuery(target);
    setSubmittedQuery(target);
  };

  const totalMatches = inAppResults
    ? inAppResults.products.length +
      inAppResults.matchedUsers.length +
      inAppResults.orders.length +
      inAppResults.mandis.length +
      inAppResults.demandZones.length +
      inAppResults.advice.length
    : 0;

  return (
    <div className="fixed inset-0 z-[99990] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <div className="ash-card flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden border border-indigo-400/40">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-indigo-950/30 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-amber-500 text-lg text-white">
              🔍
            </span>
            <div>
              <h3 className="text-sm font-extrabold text-[var(--text-primary)]">
                Smart Search — In-App Details First, Google Second
              </h3>
              <p className="text-xs text-[var(--accent-saffron-light)]">
                Searches Crops, Farmers, Buyers, Orders, e-NAM Rates & Demand Zones first
              </p>
            </div>
          </div>
          <button
            onClick={closeGoogleSearch}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-indigo-500/10 text-[var(--text-primary)] hover:bg-indigo-500/25"
          >
            ✕
          </button>
        </div>

        {/* Input */}
        <div className="border-b border-[var(--border-subtle)] px-5 py-3.5">
          <div className="relative flex items-center gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Search Turmeric, Anitha Reddy, Divya, ORD-2026, Guntur, High Loot..."
              className="ash-input w-full py-2.5 pl-4 pr-28 text-sm"
              autoFocus
            />
            <button
              onClick={() => handleSearch()}
              className="ash-btn-primary absolute right-1.5 px-4 py-1.5 text-xs"
            >
              Search 🚀
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* STEP 1: ALWAYS SHOW DETAILED IN-APP MATCHES FIRST */}
          {activeTerm && inAppResults && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="text-xs font-black uppercase tracking-wider text-emerald-300">
                  ✅ Step 1: Farm2Fork Database Matches ({totalMatches})
                </div>
                <span className="text-[11px] text-[var(--text-muted)]">Query: “{activeTerm}”</span>
              </div>

              {totalMatches === 0 ? (
                <div className="rounded-xl border border-[var(--border-subtle)] bg-indigo-500/5 p-4 text-xs text-[var(--text-muted)]">
                  No direct internal Farm2Fork record found for “<strong>{activeTerm}</strong>”. Use the Google button below!
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Matched Products */}
                  {inAppResults.products.length > 0 && (
                    <div className="rounded-xl border border-indigo-400/25 bg-indigo-500/5 p-3">
                      <div className="mb-2 text-[11px] font-extrabold text-indigo-300">
                        🌾 Produce & Stock Details ({inAppResults.products.length})
                      </div>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {inAppResults.products.map((p) => (
                          <button
                            key={p.id}
                            onClick={() => {
                              navigateTo(currentUser?.role === 'farmer' ? 'my-products' : 'marketplace');
                              closeGoogleSearch();
                            }}
                            className="rounded-lg border border-[var(--border-subtle)] bg-black/25 p-2.5 text-left text-xs hover:border-amber-400/60"
                          >
                            <div className="font-extrabold">
                              {p.emoji} {p.name}
                            </div>
                            <div className="text-[11px] text-[var(--text-muted)]">
                              🧑‍🌾 {p.farmer} · 📍 {p.location}
                            </div>
                            <div className="mt-1 flex justify-between text-[11px] font-bold">
                              <span className="text-amber-300">
                                ₹{p.price}/{p.unit}
                              </span>
                              <span className="text-emerald-300">
                                Stock: {p.quantity} {p.unit}
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Matched Farmers & Buyers */}
                  {inAppResults.matchedUsers.length > 0 && (
                    <div className="rounded-xl border border-indigo-400/25 bg-indigo-500/5 p-3">
                      <div className="mb-2 text-[11px] font-extrabold text-indigo-300">
                        👥 Registered Farmers & Buyers ({inAppResults.matchedUsers.length})
                      </div>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {inAppResults.matchedUsers.map((u) => (
                          <button
                            key={u.id}
                            onClick={() => {
                              if (currentUser?.role === 'admin') {
                                navigateTo(u.role === 'buyer' ? 'manage-buyers' : 'manage-farmers');
                              } else {
                                navigateTo('marketplace');
                              }
                              closeGoogleSearch();
                            }}
                            className="rounded-lg border border-[var(--border-subtle)] bg-black/25 p-2.5 text-left text-xs hover:border-amber-400/60"
                          >
                            <div className="flex items-center justify-between font-extrabold">
                              <span>
                                {u.role === 'farmer' ? '🧑‍🌾' : '🛒'} {u.name}
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[9px] ${
                                  u.is_active === false
                                    ? 'bg-rose-500/20 text-rose-300'
                                    : 'bg-emerald-500/20 text-emerald-300'
                                }`}
                              >
                                {u.is_active === false ? 'Blocked' : u.role.toUpperCase()}
                              </span>
                            </div>
                            <div className="text-[11px] text-[var(--text-muted)]">
                              📍 {u.district}, {u.state} · {u.farmName || u.company || u.email}
                            </div>
                            <div className="mt-1 text-[10px] text-amber-300">
                              📞 {u.mobile} · {u.primaryCrop || u.company || 'Verified'}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Matched Orders */}
                  {inAppResults.orders.length > 0 && (
                    <div className="rounded-xl border border-indigo-400/25 bg-indigo-500/5 p-3">
                      <div className="mb-2 text-[11px] font-extrabold text-indigo-300">
                        📦 Matching Orders ({inAppResults.orders.length})
                      </div>
                      <div className="space-y-1.5">
                        {inAppResults.orders.map((o) => (
                          <button
                            key={o.order_id}
                            onClick={() => {
                              navigateTo(currentUser?.role === 'admin' ? 'manage-orders' : 'orders');
                              closeGoogleSearch();
                            }}
                            className="flex w-full items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-left text-xs hover:border-amber-400/60"
                          >
                            <div>
                              <span className="font-mono-code font-bold text-amber-300">{o.order_id}</span> ·{' '}
                              <strong>{o.product_name}</strong> ({o.quantity})
                              <div className="text-[10px] text-[var(--text-muted)]">
                                {o.farmer} → {o.buyer} · {o.date}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-black text-emerald-300">
                                ₹{Number(o.total_amount).toLocaleString('en-IN')}
                              </div>
                              <div className="text-[10px] text-indigo-300">{o.status_label || o.status}</div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Matched Seasonal Demand Zones & Mandis */}
                  {(inAppResults.demandZones.length > 0 || inAppResults.mandis.length > 0) && (
                    <div className="rounded-xl border border-indigo-400/25 bg-indigo-500/5 p-3">
                      <div className="mb-2 text-[11px] font-extrabold text-indigo-300">
                        🗺️ Demand Zones & e-NAM Mandi Matches (
                        {inAppResults.demandZones.length + inAppResults.mandis.length})
                      </div>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {inAppResults.demandZones.map((z) => (
                          <button
                            key={`${z.season}-${z.id}`}
                            onClick={() => {
                              navigateTo('supply-chain');
                              closeGoogleSearch();
                            }}
                            className="rounded-lg border border-[var(--border-subtle)] bg-black/25 p-2.5 text-left text-xs hover:border-amber-400/60"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-extrabold">
                                {z.cropEmoji} {z.topCrop}
                              </span>
                              <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-bold text-amber-300">
                                {z.zoneType === 'high_loot'
                                  ? '🔥 High Loot'
                                  : z.zoneType === 'high_price'
                                    ? '📈 High Price'
                                    : '💚 Low Price'}
                              </span>
                            </div>
                            <div className="text-[10px] text-[var(--text-muted)]">
                              {z.season.toUpperCase()} · {z.region}, {z.state} · {z.expectedPrice}
                            </div>
                          </button>
                        ))}
                        {inAppResults.mandis.map((m) => (
                          <button
                            key={m.id || m.market}
                            onClick={() => {
                              navigateTo('market-prices');
                              closeGoogleSearch();
                            }}
                            className="rounded-lg border border-[var(--border-subtle)] bg-black/25 p-2.5 text-left text-xs hover:border-amber-400/60"
                          >
                            <div className="font-extrabold">
                              {m.emoji} {m.crop} — ₹{m.price.toLocaleString('en-IN')}
                            </div>
                            <div className="text-[10px] text-[var(--text-muted)]">
                              e-NAM APMC: {m.market}, {m.state} ({m.change >= 0 ? `+${m.change}%` : `${m.change}%`})
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Matched Advisor Guidelines */}
                  {inAppResults.advice.length > 0 && (
                    <div className="rounded-xl border border-indigo-400/25 bg-indigo-500/5 p-3">
                      <div className="mb-1.5 text-[11px] font-extrabold text-indigo-300">🤖 Advisor Guidance</div>
                      {inAppResults.advice.map((a) => (
                        <div key={a.category} className="mb-1.5 text-xs text-[var(--text-secondary)]">
                          <strong>{a.category}:</strong> {a.rec}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* STEP 2: GO TO GOOGLE AFTER IN-APP RESULTS */}
              <div className="rounded-xl border border-amber-400/35 bg-gradient-to-r from-indigo-950/60 to-amber-950/30 p-4">
                <div className="mb-1 text-xs font-black text-amber-300">
                  🌐 Step 2: Search Externally on Google
                </div>
                <p className="mb-3 text-[11px] text-[var(--text-secondary)]">
                  Shown all matching Farm2Fork details first. Click below to open full web search on Google or e-NAM:
                </p>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={`https://www.google.com/search?q=${encodeURIComponent(activeTerm)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ash-btn-primary inline-flex items-center gap-2 px-4 py-2 text-xs no-underline"
                  >
                    🌐 Go to Google Search: “{activeTerm}”
                  </a>
                  <a
                    href="https://enam.gov.in/web/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ash-btn-ghost inline-flex items-center gap-2 px-4 py-2 text-xs no-underline"
                  >
                    🏛️ Open e-NAM Portal
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* Quick Suggestions */}
          <div>
            <div className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-[var(--accent-saffron-light)]">
              ⚡ Quick Farm2Fork & Agri Searches
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {[
                { label: 'Organic Turmeric & Karthik', icon: '🌿', query: 'Turmeric' },
                { label: 'Guntur Teja Chilli (Anitha)', icon: '🌶️', query: 'Teja' },
                { label: 'Divya Krishnan Orders', icon: '🛒', query: 'Divya' },
                ...QUICK_AGRI_SEARCHES.slice(0, 5),
              ].map((item) => (
                <button
                  key={item.label}
                  onClick={() => handleSearch(item.query)}
                  className="flex items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-indigo-500/5 px-3 py-2 text-left transition hover:border-indigo-400/50 hover:bg-indigo-500/15"
                >
                  <span className="text-base">{item.icon}</span>
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-5 py-3 text-[11px] text-[var(--text-muted)]">
          <span>Tip: Press Ctrl + K anywhere to open Smart Search</span>
          <span className="font-semibold text-[var(--accent-saffron-light)]">Farm2Fork • Digital India 🇮🇳</span>
        </div>
      </div>
    </div>
  );
};
