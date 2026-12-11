import React, { useMemo } from 'react';
import { ChartCanvas } from '../components/ChartCanvas';
import { useApp } from '../context/AppContext';
import { computePlatformAnalytics } from '../lib/analytics';
import { db } from '../lib/db';
import { fmtCurrency } from '../lib/format';

export const DashboardPage: React.FC = () => {
  const { currentUser, navigateTo, addToCart, setCartOpen } = useApp();

  const users = useMemo(() => db.getAll('users'), []);
  const products = useMemo(() => db.getAll('products'), []);
  const orders = useMemo(() => db.getAll('orders'), []);
  const notifications = useMemo(() => db.getAll('notifications'), []);
  const marketPrices = useMemo(() => db.getAll('market_prices'), []);
  const aiScans = useMemo(() => db.getAll('ai_scans'), []);

  const analytics = useMemo(() => computePlatformAnalytics(users, products, orders), [users, products, orders]);

  const adminBarCfg = useMemo(
    () => ({
      type: 'bar' as const,
      data: {
        labels: analytics.farmers.map((f) => f.user.name.split(' ')[0]),
        datasets: [
          {
            label: 'Farmer Real Revenue (₹)',
            data: analytics.farmers.map((f) => f.totalRevenue),
            backgroundColor: '#6366f1',
            borderRadius: 6,
          },
        ],
      },
    }),
    [analytics.farmers]
  );

  const adminBuyerBarCfg = useMemo(
    () => ({
      type: 'bar' as const,
      data: {
        labels: analytics.buyers.map((b) => b.user.name.split(' ')[0]),
        datasets: [
          {
            label: 'Buyer Real Spending (₹)',
            data: analytics.buyers.map((b) => b.totalSpent),
            backgroundColor: '#f59e0b',
            borderRadius: 6,
          },
        ],
      },
    }),
    [analytics.buyers]
  );

  if (!currentUser) return null;

  // ── 3. ADMIN DASHBOARD (100% REAL + SEPARATED FARMER vs BUYER TALLY) ──
  if (currentUser.role === 'admin') {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            {
              icon: '🧑‍🌾',
              label: 'Registered Farmers',
              value: String(analytics.totalFarmersCount),
              change: `${analytics.activeFarmersCount} Active · ${analytics.blockedFarmersCount} Blocked`,
            },
            {
              icon: '🛒',
              label: 'Registered Buyers',
              value: String(analytics.totalBuyersCount),
              change: `${analytics.activeBuyersCount} Active · ${analytics.blockedBuyersCount} Blocked`,
            },
            {
              icon: '📦',
              label: 'Real Orders',
              value: String(analytics.totalOrdersCount),
              change: `${analytics.deliveredOrdersCount} Delivered`,
            },
            {
              icon: '🌾',
              label: 'Farmers Total Revenue',
              value: fmtCurrency(analytics.farmersTotalRevenue),
              change: 'Direct Payout Sum',
            },
            {
              icon: '💳',
              label: 'Buyers Total Spending',
              value: fmtCurrency(analytics.buyersTotalSpent),
              change: analytics.isTallied ? '✓ TALLIED 100%' : `Diff ₹${analytics.tallyDifference}`,
            },
          ].map((m) => (
            <div key={m.label} className="ash-card relative overflow-hidden p-4">
              <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-indigo-500 to-amber-400" />
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xl">{m.icon}</span>
                <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-[10px] font-bold text-[var(--accent-saffron-light)]">
                  {m.change}
                </span>
              </div>
              <div className="text-xl font-black text-[var(--text-primary)]">{m.value}</div>
              <div className="text-xs font-semibold text-[var(--text-muted)]">{m.label}</div>
            </div>
          ))}
        </div>

        <div className="ash-card-accent flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="text-xs">
            <strong>Master Ledger Reconciliation:</strong> Total Farmers Earned ={' '}
            <strong className="text-emerald-300">₹{analytics.farmersTotalRevenue.toLocaleString('en-IN')}</strong> | Total Buyers Spent ={' '}
            <strong className="text-amber-300">₹{analytics.buyersTotalSpent.toLocaleString('en-IN')}</strong> | Tally Difference ={' '}
            <strong className="text-white">₹{analytics.tallyDifference}</strong>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => navigateTo('manage-farmers')} className="ash-btn-ghost px-3 py-1.5 text-xs">
              🧑‍🌾 Manage & Block Farmers
            </button>
            <button onClick={() => navigateTo('manage-buyers')} className="ash-btn-ghost px-3 py-1.5 text-xs">
              🛒 Manage & Block Buyers
            </button>
            <button onClick={() => navigateTo('supply-chain')} className="ash-btn-saffron px-3 py-1.5 text-xs">
              🗺️ Demand & State Stocks
            </button>
            <button onClick={() => navigateTo('analytics')} className="ash-btn-primary px-3 py-1.5 text-xs">
              📊 Open Full Tally
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="ash-card p-5">
            <h3 className="mb-3 text-sm font-extrabold">🧑‍🌾 Real Farmer Earnings Breakdown</h3>
            <ChartCanvas config={adminBarCfg} height={220} />
          </div>
          <div className="ash-card p-5">
            <h3 className="mb-3 text-sm font-extrabold">🛒 Real Buyer Spending Breakdown</h3>
            <ChartCanvas config={adminBuyerBarCfg} height={220} />
          </div>
        </div>
      </div>
    );
  }

  // ── 2. BUYER DASHBOARD (100% REAL SPENDING & ACTIVE FARMERS) ──
  if (currentUser.role === 'buyer') {
    const myBuyer = analytics.buyerStatsMap[currentUser.id];
    const mySpent = myBuyer?.totalSpent ?? 0;
    const blockedNames = new Set(users.filter((u) => u.is_active === false).map((u) => u.name.toLowerCase()));
    const availableProducts = products.filter((p) => !blockedNames.has(p.farmer.toLowerCase()));

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: '💰', label: 'My Total Spent', value: fmtCurrency(mySpent), change: `${myBuyer?.orders.length || 0} Orders` },
            { icon: '📦', label: 'Active In-Progress', value: String(myBuyer?.activeOrderCount ?? 0), change: 'In Transit / Confirmed' },
            { icon: '✅', label: 'Completed Orders', value: String(myBuyer?.completedCount ?? 0), change: 'Delivered Lots' },
            { icon: '🧑‍🌾', label: 'Verified Active Farmers', value: String(analytics.activeFarmersCount), change: `${analytics.stateStocks.length} States Active` },
          ].map((m) => (
            <div key={m.label} className="ash-card relative overflow-hidden p-4">
              <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-indigo-500 to-amber-400" />
              <div className="mb-2 flex items-center justify-between">
                <span className="text-2xl">{m.icon}</span>
                <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-[10px] font-bold text-[var(--accent-saffron-light)]">
                  {m.change}
                </span>
              </div>
              <div className="text-2xl font-black">{m.value}</div>
              <div className="text-xs font-semibold text-[var(--text-muted)]">{m.label}</div>
            </div>
          ))}
        </div>

        <div className="ash-card-accent flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="text-xs">
            <strong>Find High Loot, High Price & Low Price Bargain Areas:</strong> Check Seasonal Demand Map before ordering!
          </div>
          <div className="flex gap-2">
            <button onClick={() => navigateTo('supply-chain')} className="ash-btn-saffron px-3.5 py-1.5 text-xs">
              🗺️ Seasonal Demand Map
            </button>
            <button onClick={() => navigateTo('orders')} className="ash-btn-primary px-3.5 py-1.5 text-xs">
              📜 My Spend History
            </button>
          </div>
        </div>

        <div className="ash-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-extrabold">🛒 Fresh Produce from South Indian Farms</h3>
            <button onClick={() => navigateTo('marketplace')} className="text-xs font-bold text-[var(--accent-saffron-light)]">
              Browse All Marketplace →
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {availableProducts.slice(0, 6).map((p) => (
              <div key={p.id} className="ash-card overflow-hidden transition hover:-translate-y-1">
                <div className="relative h-36 bg-black/40">
                  {p.image && <img src={p.image} alt={p.name} className="h-full w-full object-cover" />}
                  <span className="absolute left-2.5 top-2.5 rounded-full bg-slate-950/85 px-2.5 py-0.5 text-[10px] font-bold text-amber-300">
                    🏅 Grade {p.grade} · Stock: {p.quantity} {p.unit}
                  </span>
                </div>
                <div className="p-4">
                  <div className="text-sm font-extrabold">{p.name}</div>
                  <div className="mt-1 text-xs text-[var(--text-muted)]">👨‍🌾 {p.farmer} · 📍 {p.location}</div>
                  <div className="mt-3 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
                    <div className="text-base font-black text-[var(--accent-saffron-light)]">
                      ₹{p.price}
                      <span className="text-xs font-normal text-[var(--text-muted)]">/{p.unit}</span>
                    </div>
                    <button
                      onClick={() => {
                        addToCart({
                          id: p.id,
                          name: p.name,
                          price: p.price,
                          unit: p.unit,
                          emoji: p.emoji,
                          image: p.image,
                          farmer: p.farmer,
                          location: p.location,
                          qty: 10,
                        });
                        setCartOpen(true);
                      }}
                      className="ash-btn-primary px-3 py-1.5 text-xs"
                    >
                      🛒 Add 10 {p.unit}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ── 1. FARMER DASHBOARD (100% REAL ORDERS, STOCK & EARNINGS) ──
  const myFarmer = analytics.farmerStatsMap[currentUser.id];
  const myRev = myFarmer?.totalRevenue ?? 0;
  const myOrderCount = myFarmer?.orders.length ?? 0;
  const myStock = myFarmer?.totalStockUnits ?? 0;

  return (
    <div className="space-y-6">
      <div className="ash-card-accent flex flex-wrap items-center justify-between gap-6 p-5">
        <div className="flex items-center gap-4">
          <div className="text-5xl">☀️</div>
          <div>
            <div className="text-2xl font-black text-[var(--text-primary)]">{currentUser.farmName || `${currentUser.name}'s Farm`}</div>
            <div className="text-xs font-semibold text-[var(--accent-saffron-light)]">
              {currentUser.primaryCrop || 'Organic Multi-Crop'} · {currentUser.landSize || '15 Acres'}
            </div>
            <div className="mt-1 text-xs text-[var(--text-muted)]">
              📍 {currentUser.district || 'Erode'}, {currentUser.state || 'Tamil Nadu'}
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[
            { label: 'Active Buyers', val: String(analytics.activeBuyersCount) },
            { label: 'Active Farmers', val: String(analytics.activeFarmersCount) },
            { label: 'e-NAM Sync', val: 'Live Daily' },
          ].map((w) => (
            <div key={w.label} className="rounded-xl border border-[var(--border-subtle)] bg-black/20 px-3 py-2 text-center">
              <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">{w.label}</div>
              <div className="text-xs font-extrabold text-[var(--text-primary)]">{w.val}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Real KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: '💰', label: 'My Real Revenue', value: fmtCurrency(myRev), change: `${myOrderCount} real orders`, sub: 'Tallied Direct Payout' },
          { icon: '📦', label: 'Orders Received', value: String(myOrderCount), change: `${myFarmer?.deliveredCount || 0} delivered`, sub: `${myFarmer?.activeOrderCount || 0} active` },
          { icon: '🌾', label: 'Listed Stock Inventory', value: `${myStock.toLocaleString('en-IN')} units`, change: `${myFarmer?.products.length || 0} products`, sub: 'Live Marketplace Inventory' },
          { icon: '🔬', label: 'AI Crop Scans Saved', value: String(aiScans.length), change: 'YOLOv8 + Vision', sub: 'Real Scan History' },
        ].map((m) => (
          <div key={m.label} className="ash-card relative overflow-hidden p-5">
            <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-indigo-500 to-amber-400" />
            <div className="mb-3 flex items-center justify-between">
              <span className="text-2xl">{m.icon}</span>
              <span className="rounded-full border border-indigo-400/30 bg-indigo-500/15 px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent-saffron-light)]">
                {m.change}
              </span>
            </div>
            <div className="text-2xl font-black text-[var(--text-primary)]">{m.value}</div>
            <div className="mt-0.5 text-xs font-bold text-[var(--text-secondary)]">{m.label}</div>
            <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">{m.sub}</div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="ash-card p-5">
        <div className="mb-3 text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">Quick Actions</div>
        <div className="flex flex-wrap gap-2.5">
          {[
            { icon: '📈', label: 'e-NAM & ML Forecast', page: 'market-prices' as const },
            { icon: '🗺️', label: 'Seasonal Demand Map', page: 'supply-chain' as const },
            { icon: '🔬', label: 'Scan Crop', page: 'ai-detection' as const },
            { icon: '📡', label: 'IoT Monitor', page: 'iot-monitor' as const },
            { icon: '🌽', label: 'My Products', page: 'my-products' as const },
            { icon: '🤖', label: 'AI Advisor', page: 'advisor' as const },
          ].map((a) => (
            <button
              key={a.label}
              onClick={() => navigateTo(a.page)}
              className="ash-btn-ghost flex items-center gap-2 rounded-full px-4 py-2 text-xs"
            >
              <span>{a.icon}</span>
              <span>{a.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Notifications + Daily e-NAM Snapshot */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="ash-card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-extrabold">🔔 Recent Notifications</h3>
            <button onClick={() => navigateTo('notifications')} className="text-xs font-bold text-[var(--accent-saffron-light)]">
              View All →
            </button>
          </div>
          <div className="space-y-2.5">
            {notifications.slice(0, 3).map((n) => (
              <div key={n.id} className="flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-indigo-500/5 p-3">
                <span className="text-xl">{n.icon}</span>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-extrabold text-[var(--text-primary)]">{n.title}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">{n.desc}</div>
                  <div className="mt-1 text-[10px] text-[var(--accent-indigo-light)]">{n.time}</div>
                </div>
                {n.unread && <span className="mt-1 h-2 w-2 rounded-full bg-amber-400" />}
              </div>
            ))}
          </div>
        </div>

        <div className="ash-card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-extrabold">📈 e-NAM Daily Rates & ML Link</h3>
            <button onClick={() => navigateTo('market-prices')} className="text-xs font-bold text-[var(--accent-saffron-light)]">
              Open ML Predictor →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[10px] uppercase text-[var(--text-muted)]">
                  <th className="py-2">Crop</th>
                  <th className="py-2">Rate</th>
                  <th className="py-2">Change</th>
                  <th className="py-2">Market</th>
                </tr>
              </thead>
              <tbody>
                {marketPrices.slice(0, 5).map((p) => (
                  <tr key={p.crop} className="border-b border-[var(--border-subtle)]/50">
                    <td className="py-2.5 font-semibold">{p.emoji} {p.crop}</td>
                    <td className="py-2.5 font-extrabold">₹{p.price.toLocaleString('en-IN')}</td>
                    <td className={`py-2.5 font-bold ${p.change >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {p.change >= 0 ? '▲' : '▼'} {Math.abs(p.change)}%
                    </td>
                    <td className="py-2.5 text-[var(--text-muted)]">{p.market}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
