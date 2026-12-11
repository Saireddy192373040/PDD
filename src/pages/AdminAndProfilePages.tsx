import React, { useMemo, useState } from 'react';
import { ChartCanvas } from '../components/ChartCanvas';
import { QrCodeBox } from '../components/QrCodeBox';
import { useApp } from '../context/AppContext';
import { computePlatformAnalytics, type BuyerComputedStats, type FarmerComputedStats } from '../lib/analytics';
import { db } from '../lib/db';
import { capitalize, fmtCurrency, getUserInitials } from '../lib/format';
import type { AppUser } from '../types';

// ── ADMIN REVENUE TALLY & ANALYTICS PAGE ──
export const AnalyticsPage: React.FC = () => {
  const { navigateTo } = useApp();
  const [users] = useState<AppUser[]>(() => db.getAll('users'));
  const products = useMemo(() => db.getAll('products'), []);
  const orders = useMemo(() => db.getAll('orders'), []);

  const analytics = useMemo(() => computePlatformAnalytics(users, products, orders), [users, products, orders]);

  const farmerChartCfg = useMemo(
    () => ({
      type: 'bar' as const,
      data: {
        labels: analytics.farmers.map((f) => f.user.name.split(' ')[0]),
        datasets: [
          {
            label: 'Farmer Revenue Earned (₹)',
            data: analytics.farmers.map((f) => f.totalRevenue),
            backgroundColor: '#6366f1',
            borderRadius: 6,
          },
        ],
      },
    }),
    [analytics.farmers]
  );

  const buyerChartCfg = useMemo(
    () => ({
      type: 'bar' as const,
      data: {
        labels: analytics.buyers.map((b) => b.user.name.split(' ')[0]),
        datasets: [
          {
            label: 'Buyer Total Spending (₹)',
            data: analytics.buyers.map((b) => b.totalSpent),
            backgroundColor: '#f59e0b',
            borderRadius: 6,
          },
        ],
      },
    }),
    [analytics.buyers]
  );

  return (
    <div className="space-y-6">
      {/* Master Tally Status Banner */}
      <div className="ash-card-accent flex flex-wrap items-center justify-between gap-4 border border-emerald-400/40 p-5">
        <div>
          <span className="rounded-full bg-emerald-500/20 px-3 py-0.5 text-[10px] font-black text-emerald-300">
            {analytics.isTallied ? '✓ LEDGER 100% TALLIED (₹0 VARIANCE)' : `VARIANCE: ₹${analytics.tallyDifference}`}
          </span>
          <h3 className="mt-1.5 text-lg font-black">
            Divided Farmers Revenue & Buyers Spending Reconciliation
          </h3>
          <p className="text-xs text-[var(--text-muted)]">
            Every active/delivered Farm2Fork order reconciles 1:1 between Farmer earnings and Buyer spending.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 text-right">
          <div className="rounded-xl bg-black/30 px-4 py-2">
            <div className="text-[10px] uppercase text-[var(--text-muted)]">Farmers Revenue</div>
            <div className="text-lg font-black text-indigo-300">
              ₹{analytics.farmersTotalRevenue.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="rounded-xl bg-black/30 px-4 py-2">
            <div className="text-[10px] uppercase text-[var(--text-muted)]">Buyers Spending</div>
            <div className="text-lg font-black text-amber-300">
              ₹{analytics.buyersTotalSpent.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="rounded-xl bg-emerald-500/15 px-4 py-2">
            <div className="text-[10px] uppercase text-emerald-300">Orders Master Sum</div>
            <div className="text-lg font-black text-emerald-300">
              ₹{analytics.totalOrderValue.toLocaleString('en-IN')}
            </div>
          </div>
        </div>
      </div>

      {/* Separated Side-by-Side Revenue Tables */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* FARMERS SEPARATE REVENUE TABLE */}
        <div className="ash-card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-black">🧑‍🌾 Separate Farmers Revenue ({analytics.totalFarmersCount})</h3>
            <button onClick={() => navigateTo('manage-farmers')} className="text-xs font-bold text-indigo-300">
              Inspect All →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[10px] uppercase text-[var(--text-muted)]">
                  <th className="py-2 pr-2">Farmer</th>
                  <th className="py-2 pr-2">State</th>
                  <th className="py-2 pr-2">Orders</th>
                  <th className="py-2 pr-2">Status</th>
                  <th className="py-2 text-right">Earned (₹)</th>
                </tr>
              </thead>
              <tbody>
                {analytics.farmers.map((f) => (
                  <tr key={f.user.id} className="border-b border-[var(--border-subtle)]/50">
                    <td className="py-2.5 pr-2 font-bold">{f.user.name}</td>
                    <td className="py-2.5 pr-2 text-[var(--text-muted)]">{f.user.state}</td>
                    <td className="py-2.5 pr-2">{f.orders.length}</td>
                    <td className="py-2.5 pr-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                          f.user.is_active === false
                            ? 'bg-rose-500/20 text-rose-300'
                            : 'bg-emerald-500/15 text-emerald-300'
                        }`}
                      >
                        {f.user.is_active === false ? 'Blocked' : 'Active'}
                      </span>
                    </td>
                    <td className="py-2.5 text-right font-black text-indigo-300">
                      ₹{f.totalRevenue.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
                <tr className="bg-indigo-500/15 font-black">
                  <td colSpan={4} className="py-2.5 pr-2 text-right uppercase">
                    Farmers Subtotal:
                  </td>
                  <td className="py-2.5 text-right text-sm text-emerald-300">
                    ₹{analytics.farmersTotalRevenue.toLocaleString('en-IN')}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* BUYERS SEPARATE SPENDING TABLE */}
        <div className="ash-card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-black">🛒 Separate Buyers Spending ({analytics.totalBuyersCount})</h3>
            <button onClick={() => navigateTo('manage-buyers')} className="text-xs font-bold text-amber-300">
              Inspect All →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[10px] uppercase text-[var(--text-muted)]">
                  <th className="py-2 pr-2">Buyer</th>
                  <th className="py-2 pr-2">State</th>
                  <th className="py-2 pr-2">Orders</th>
                  <th className="py-2 pr-2">Status</th>
                  <th className="py-2 text-right">Spent (₹)</th>
                </tr>
              </thead>
              <tbody>
                {analytics.buyers.map((b) => (
                  <tr key={b.user.id} className="border-b border-[var(--border-subtle)]/50">
                    <td className="py-2.5 pr-2 font-bold">{b.user.name}</td>
                    <td className="py-2.5 pr-2 text-[var(--text-muted)]">{b.user.state}</td>
                    <td className="py-2.5 pr-2">{b.orders.length}</td>
                    <td className="py-2.5 pr-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                          b.user.is_active === false
                            ? 'bg-rose-500/20 text-rose-300'
                            : 'bg-emerald-500/15 text-emerald-300'
                        }`}
                      >
                        {b.user.is_active === false ? 'Blocked' : 'Active'}
                      </span>
                    </td>
                    <td className="py-2.5 text-right font-black text-amber-300">
                      ₹{b.totalSpent.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
                <tr className="bg-amber-500/15 font-black">
                  <td colSpan={4} className="py-2.5 pr-2 text-right uppercase">
                    Buyers Subtotal:
                  </td>
                  <td className="py-2.5 text-right text-sm text-emerald-300">
                    ₹{analytics.buyersTotalSpent.toLocaleString('en-IN')}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="ash-card p-5">
          <h3 className="mb-3 text-sm font-extrabold">📈 Farmer-Wise Real Revenue (₹)</h3>
          <ChartCanvas config={farmerChartCfg} height={210} />
        </div>
        <div className="ash-card p-5">
          <h3 className="mb-3 text-sm font-extrabold">💳 Buyer-Wise Real Spending (₹)</h3>
          <ChartCanvas config={buyerChartCfg} height={210} />
        </div>
      </div>
    </div>
  );
};

// ── ADMIN MANAGE FARMERS (CLICK NAME TO INSPECT DETAILS + BLOCK/UNBLOCK) ──
export const ManageFarmersPage: React.FC = () => {
  const { showToast } = useApp();
  const [users, setUsers] = useState<AppUser[]>(() => db.getAll('users'));
  const [selectedFarmerId, setSelectedFarmerId] = useState<string | null>(null);

  const products = useMemo(() => db.getAll('products'), []);
  const orders = useMemo(() => db.getAll('orders'), []);
  const analytics = useMemo(() => computePlatformAnalytics(users, products, orders), [users, products, orders]);

  const toggleBlock = async (farmer: AppUser) => {
    const nextActive = farmer.is_active === false;
    await db.update('users', farmer.id, { is_active: nextActive });
    setUsers(db.getAll('users'));
    showToast(
      nextActive ? `✅ Unblocked farmer ${farmer.name}` : `🚫 Blocked farmer ${farmer.name}`,
      nextActive ? 'success' : 'warning'
    );
  };

  const selectedDetail: FarmerComputedStats | null = selectedFarmerId
    ? analytics.farmerStatsMap[selectedFarmerId] || null
    : null;

  return (
    <div className="space-y-5">
      <div className="ash-card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-black">
              🧑‍🌾 Registered South Indian Farmers ({analytics.totalFarmersCount})
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Click any farmer’s name to view complete farm details, stock & orders, or click Block/Unblock
            </p>
          </div>
          <div className="text-xs font-extrabold text-emerald-300">
            Total Earned: ₹{analytics.farmersTotalRevenue.toLocaleString('en-IN')}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[10px] uppercase text-[var(--text-muted)]">
                <th className="py-2 pr-3">ID</th>
                <th className="py-2 pr-3">Name (Click for Details)</th>
                <th className="py-2 pr-3">Location</th>
                <th className="py-2 pr-3">Primary Crop</th>
                <th className="py-2 pr-3">Stock Listed</th>
                <th className="py-2 pr-3">Orders</th>
                <th className="py-2 pr-3">Real Revenue</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2">Control</th>
              </tr>
            </thead>
            <tbody>
              {analytics.farmers.map((f) => {
                const blocked = f.user.is_active === false;
                return (
                  <tr key={f.user.id} className="border-b border-[var(--border-subtle)]/50">
                    <td className="font-mono-code py-3 pr-3 text-[11px] text-[var(--text-muted)]">
                      {f.user.farmer_id || f.user.id}
                    </td>
                    <td className="py-3 pr-3">
                      <button
                        onClick={() => setSelectedFarmerId(f.user.id)}
                        className="font-extrabold text-indigo-300 underline decoration-indigo-400/50 hover:text-amber-300"
                      >
                        {f.user.name}
                      </button>
                      <div className="text-[10px] text-[var(--text-muted)]">{f.user.email}</div>
                    </td>
                    <td className="py-3 pr-3">
                      {f.user.district}, {f.user.state}
                    </td>
                    <td className="py-3 pr-3">🌾 {f.user.primaryCrop || 'Produce'}</td>
                    <td className="py-3 pr-3 font-semibold">{f.totalStockUnits.toLocaleString('en-IN')} units</td>
                    <td className="py-3 pr-3">{f.orders.length}</td>
                    <td className="py-3 pr-3 font-black text-[var(--accent-saffron-light)]">
                      ₹{f.totalRevenue.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 pr-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          blocked ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/15 text-emerald-400'
                        }`}
                      >
                        {blocked ? '🚫 Blocked' : '✅ Active'}
                      </span>
                    </td>
                    <td className="py-3">
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => setSelectedFarmerId(f.user.id)}
                          className="ash-btn-ghost px-2.5 py-1 text-[10px]"
                        >
                          Details
                        </button>
                        <button
                          onClick={() => void toggleBlock(f.user)}
                          className={`rounded-lg border px-2.5 py-1 text-[10px] font-extrabold ${
                            blocked
                              ? 'border-emerald-400/40 bg-emerald-500/20 text-emerald-300'
                              : 'border-rose-400/40 bg-rose-500/20 text-rose-300'
                          }`}
                        >
                          {blocked ? 'Unblock' : 'Block'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Farmer Detail Modal */}
      {selectedDetail && (
        <div className="fixed inset-0 z-[9400] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <div className="ash-card max-h-[88vh] w-full max-w-2xl overflow-y-auto border border-indigo-400/40 p-6">
            <div className="mb-4 flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
              <div className="flex items-center gap-3">
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-full text-sm font-black text-white"
                  style={{ background: selectedDetail.user.avatarColor || '#6366f1' }}
                >
                  {selectedDetail.user.avatar}
                </div>
                <div>
                  <h3 className="text-lg font-black">{selectedDetail.user.name}</h3>
                  <div className="text-xs text-[var(--text-muted)]">
                    {selectedDetail.user.farmName} · 📍 {selectedDetail.user.district}, {selectedDetail.user.state}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedFarmerId(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500/15 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <div className="mb-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
              <div className="rounded-xl bg-black/25 p-3">
                <div className="text-[10px] text-[var(--text-muted)]">Real Revenue</div>
                <div className="text-base font-black text-emerald-300">
                  ₹{selectedDetail.totalRevenue.toLocaleString('en-IN')}
                </div>
              </div>
              <div className="rounded-xl bg-black/25 p-3">
                <div className="text-[10px] text-[var(--text-muted)]">Orders</div>
                <div className="text-base font-black">{selectedDetail.orders.length}</div>
              </div>
              <div className="rounded-xl bg-black/25 p-3">
                <div className="text-[10px] text-[var(--text-muted)]">Listed Stock</div>
                <div className="text-base font-black text-amber-300">
                  {selectedDetail.totalStockUnits.toLocaleString('en-IN')}
                </div>
              </div>
              <div className="rounded-xl bg-black/25 p-3">
                <div className="text-[10px] text-[var(--text-muted)]">Land Size</div>
                <div className="text-sm font-black">{selectedDetail.user.landSize || '15 Acres'}</div>
              </div>
            </div>

            <div className="mb-4 grid grid-cols-1 gap-2 rounded-xl border border-[var(--border-subtle)] bg-indigo-500/5 p-3 text-xs sm:grid-cols-2">
              <div>📞 Mobile: <strong>{selectedDetail.user.mobile}</strong></div>
              <div>📧 Email: <strong>{selectedDetail.user.email}</strong></div>
              <div>🌱 Soil: <strong>{selectedDetail.user.soilType || 'Red Loam'}</strong></div>
              <div>💧 Irrigation: <strong>{selectedDetail.user.irrigationType || 'Solar Drip'}</strong></div>
            </div>

            <div className="mb-4">
              <div className="mb-2 text-xs font-extrabold uppercase text-[var(--text-muted)]">
                Listed Products & Stock ({selectedDetail.products.length})
              </div>
              <div className="space-y-1.5 text-xs">
                {selectedDetail.products.map((p) => (
                  <div key={p.id} className="flex justify-between rounded-lg bg-black/25 px-3 py-2">
                    <span>
                      {p.emoji} <strong>{p.name}</strong> ({p.location})
                    </span>
                    <span className="font-bold text-amber-300">
                      {p.quantity} {p.unit} · ₹{p.price}/{p.unit}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mb-4">
              <div className="mb-2 text-xs font-extrabold uppercase text-[var(--text-muted)]">
                Real Orders ({selectedDetail.orders.length})
              </div>
              <div className="space-y-1.5 text-xs">
                {selectedDetail.orders.map((o) => (
                  <div key={o.order_id} className="flex justify-between rounded-lg bg-black/25 px-3 py-2">
                    <span>
                      <strong>{o.order_id}</strong> · {o.product_name} ({o.quantity}) → {o.buyer}
                    </span>
                    <span className="font-bold text-emerald-300">
                      ₹{Number(o.total_amount).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => void toggleBlock(selectedDetail.user)}
                className={`rounded-xl px-4 py-2 text-xs font-black ${
                  selectedDetail.user.is_active === false
                    ? 'bg-emerald-600 text-white'
                    : 'bg-rose-600 text-white'
                }`}
              >
                {selectedDetail.user.is_active === false ? '✅ Unblock Farmer' : '🚫 Block Farmer'}
              </button>
              <button onClick={() => setSelectedFarmerId(null)} className="ash-btn-ghost px-4 py-2 text-xs">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ── ADMIN MANAGE BUYERS (CLICK NAME TO INSPECT SPEND & DETAILS + BLOCK/UNBLOCK) ──
export const ManageBuyersPage: React.FC = () => {
  const { showToast } = useApp();
  const [users, setUsers] = useState<AppUser[]>(() => db.getAll('users'));
  const [selectedBuyerId, setSelectedBuyerId] = useState<string | null>(null);

  const products = useMemo(() => db.getAll('products'), []);
  const orders = useMemo(() => db.getAll('orders'), []);
  const analytics = useMemo(() => computePlatformAnalytics(users, products, orders), [users, products, orders]);

  const toggleBlock = async (buyer: AppUser) => {
    const nextActive = buyer.is_active === false;
    await db.update('users', buyer.id, { is_active: nextActive });
    setUsers(db.getAll('users'));
    showToast(
      nextActive ? `✅ Unblocked buyer ${buyer.name}` : `🚫 Blocked buyer ${buyer.name}`,
      nextActive ? 'success' : 'warning'
    );
  };

  const selectedDetail: BuyerComputedStats | null = selectedBuyerId
    ? analytics.buyerStatsMap[selectedBuyerId] || null
    : null;

  return (
    <div className="space-y-5">
      <div className="ash-card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-black">
              🛒 Registered South Indian Buyers ({analytics.totalBuyersCount})
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Click any buyer’s name to inspect their spending history, orders & details, or Block/Unblock them
            </p>
          </div>
          <div className="text-xs font-extrabold text-amber-300">
            Total Buyers Spent: ₹{analytics.buyersTotalSpent.toLocaleString('en-IN')}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[10px] uppercase text-[var(--text-muted)]">
                <th className="py-2 pr-3">ID</th>
                <th className="py-2 pr-3">Name (Click for Details)</th>
                <th className="py-2 pr-3">Company</th>
                <th className="py-2 pr-3">Location</th>
                <th className="py-2 pr-3">Orders</th>
                <th className="py-2 pr-3">Real Total Spent</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2">Control</th>
              </tr>
            </thead>
            <tbody>
              {analytics.buyers.map((b) => {
                const blocked = b.user.is_active === false;
                return (
                  <tr key={b.user.id} className="border-b border-[var(--border-subtle)]/50">
                    <td className="font-mono-code py-3 pr-3 text-[11px] text-[var(--text-muted)]">
                      {b.user.farmer_id || b.user.id}
                    </td>
                    <td className="py-3 pr-3">
                      <button
                        onClick={() => setSelectedBuyerId(b.user.id)}
                        className="font-extrabold text-sky-300 underline decoration-sky-400/50 hover:text-amber-300"
                      >
                        {b.user.name}
                      </button>
                      <div className="text-[10px] text-[var(--text-muted)]">{b.user.email}</div>
                    </td>
                    <td className="py-3 pr-3">{b.user.company || 'Direct Buyer'}</td>
                    <td className="py-3 pr-3">
                      {b.user.district}, {b.user.state}
                    </td>
                    <td className="py-3 pr-3">{b.orders.length}</td>
                    <td className="py-3 pr-3 font-black text-[var(--accent-saffron-light)]">
                      ₹{b.totalSpent.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 pr-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          blocked ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/15 text-emerald-400'
                        }`}
                      >
                        {blocked ? '🚫 Blocked' : '✅ Active'}
                      </span>
                    </td>
                    <td className="py-3">
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => setSelectedBuyerId(b.user.id)}
                          className="ash-btn-ghost px-2.5 py-1 text-[10px]"
                        >
                          Details
                        </button>
                        <button
                          onClick={() => void toggleBlock(b.user)}
                          className={`rounded-lg border px-2.5 py-1 text-[10px] font-extrabold ${
                            blocked
                              ? 'border-emerald-400/40 bg-emerald-500/20 text-emerald-300'
                              : 'border-rose-400/40 bg-rose-500/20 text-rose-300'
                          }`}
                        >
                          {blocked ? 'Unblock' : 'Block'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Buyer Detail Modal */}
      {selectedDetail && (
        <div className="fixed inset-0 z-[9400] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <div className="ash-card max-h-[88vh] w-full max-w-2xl overflow-y-auto border border-sky-400/40 p-6">
            <div className="mb-4 flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
              <div className="flex items-center gap-3">
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-full text-sm font-black text-white"
                  style={{ background: selectedDetail.user.avatarColor || '#0ea5e9' }}
                >
                  {selectedDetail.user.avatar}
                </div>
                <div>
                  <h3 className="text-lg font-black">{selectedDetail.user.name}</h3>
                  <div className="text-xs text-[var(--text-muted)]">
                    {selectedDetail.user.company || 'Verified Buyer'} · 📍 {selectedDetail.user.district},{' '}
                    {selectedDetail.user.state}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedBuyerId(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500/15 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <div className="mb-4 grid grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl bg-black/25 p-3">
                <div className="text-[10px] text-[var(--text-muted)]">Real Total Spent</div>
                <div className="text-base font-black text-amber-300">
                  ₹{selectedDetail.totalSpent.toLocaleString('en-IN')}
                </div>
              </div>
              <div className="rounded-xl bg-black/25 p-3">
                <div className="text-[10px] text-[var(--text-muted)]">Total Orders</div>
                <div className="text-base font-black">{selectedDetail.orders.length}</div>
              </div>
              <div className="rounded-xl bg-black/25 p-3">
                <div className="text-[10px] text-[var(--text-muted)]">Delivered Lots</div>
                <div className="text-base font-black text-emerald-300">{selectedDetail.completedCount}</div>
              </div>
            </div>

            <div className="mb-4 grid grid-cols-1 gap-2 rounded-xl border border-[var(--border-subtle)] bg-sky-500/5 p-3 text-xs sm:grid-cols-2">
              <div>📞 Mobile: <strong>{selectedDetail.user.mobile}</strong></div>
              <div>📧 Email: <strong>{selectedDetail.user.email}</strong></div>
            </div>

            <div className="mb-4">
              <div className="mb-2 text-xs font-extrabold uppercase text-[var(--text-muted)]">
                Complete Order & Spend History ({selectedDetail.orders.length})
              </div>
              <div className="space-y-1.5 text-xs">
                {selectedDetail.orders.map((o) => (
                  <div key={o.order_id} className="flex justify-between rounded-lg bg-black/25 px-3 py-2">
                    <span>
                      <strong>{o.order_id}</strong> · {o.product_name} ({o.quantity}) from {o.farmer}
                      <span className="ml-2 text-[10px] text-[var(--text-muted)]">{o.date}</span>
                    </span>
                    <span className="font-bold text-amber-300">
                      ₹{Number(o.total_amount).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => void toggleBlock(selectedDetail.user)}
                className={`rounded-xl px-4 py-2 text-xs font-black ${
                  selectedDetail.user.is_active === false
                    ? 'bg-emerald-600 text-white'
                    : 'bg-rose-600 text-white'
                }`}
              >
                {selectedDetail.user.is_active === false ? '✅ Unblock Buyer' : '🚫 Block Buyer'}
              </button>
              <button onClick={() => setSelectedBuyerId(null)} className="ash-btn-ghost px-4 py-2 text-xs">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const ReportsPage: React.FC = () => {
  const { showToast } = useApp();
  const analytics = useMemo(
    () => computePlatformAnalytics(db.getAll('users'), db.getAll('products'), db.getAll('orders')),
    []
  );

  const exportCsvTally = () => {
    const lines = [
      'Type,Name,State,Orders,Amount_INR,Status',
      ...analytics.farmers.map(
        (f) => `Farmer,${f.user.name},${f.user.state},${f.orders.length},${f.totalRevenue},${f.user.is_active === false ? 'Blocked' : 'Active'}`
      ),
      ...analytics.buyers.map(
        (b) => `Buyer,${b.user.name},${b.user.state},${b.orders.length},${b.totalSpent},${b.user.is_active === false ? 'Blocked' : 'Active'}`
      ),
      `TALLY_CHECK,Variance,${analytics.isTallied ? 'TALLIED' : 'MISMATCH'},${analytics.totalOrdersCount},${analytics.tallyDifference},OK`,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Farm2Fork_Revenue_Tally_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported tallied Farmers & Buyers CSV report! 📊', 'success');
  };

  return (
    <div className="space-y-5">
      <div className="ash-card-accent flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="text-xs">
          <strong>Verified Ledger Export:</strong> Farmers Revenue ={' '}
          <strong>{fmtCurrency(analytics.farmersTotalRevenue)}</strong> · Buyers Spend ={' '}
          <strong>{fmtCurrency(analytics.buyersTotalSpent)}</strong>
        </div>
        <button onClick={exportCsvTally} className="ash-btn-saffron px-4 py-2 text-xs">
          📥 Download Real Tallied CSV Report
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { icon: '💰', title: 'Farmers vs Buyers Tally Report', desc: 'Complete reconciliation of separated farmer income and buyer spending' },
          { icon: '📦', title: 'State-Wise Stock Ledger', desc: 'Live inventory counts across all states & registered produce batches' },
          { icon: '📈', title: 'e-NAM & ML Price Forecast Log', desc: 'Daily APMC price feeds and 14-day regression projections' },
        ].map((r) => (
          <div key={r.title} className="ash-card flex flex-col justify-between p-5">
            <div>
              <div className="mb-2 text-3xl">{r.icon}</div>
              <h3 className="text-sm font-extrabold">{r.title}</h3>
              <p className="mt-1 text-xs text-[var(--text-muted)]">{r.desc}</p>
            </div>
            <div className="mt-4 flex gap-2">
              <button onClick={exportCsvTally} className="ash-btn-primary px-3 py-1.5 text-xs">
                📊 Export CSV
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ProfilePage: React.FC = () => {
  const { currentUser } = useApp();
  const analytics = useMemo(
    () => computePlatformAnalytics(db.getAll('users'), db.getAll('products'), db.getAll('orders')),
    []
  );
  if (!currentUser) return null;

  const realAmount =
    currentUser.role === 'farmer'
      ? analytics.farmerStatsMap[currentUser.id]?.totalRevenue ?? 0
      : currentUser.role === 'buyer'
        ? analytics.buyerStatsMap[currentUser.id]?.totalSpent ?? 0
        : analytics.totalOrderValue;

  const metricLabel =
    currentUser.role === 'farmer'
      ? 'Real Earned'
      : currentUser.role === 'buyer'
        ? 'Real Spent'
        : 'Platform Tally';

  return (
    <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="ash-card flex flex-col items-center p-6 text-center">
        <div
          className="mb-3 flex h-20 w-20 items-center justify-center rounded-full text-2xl font-black text-white shadow-xl"
          style={{ background: currentUser.avatarColor || '#6366f1' }}
        >
          {getUserInitials(currentUser.name)}
        </div>
        <h2 className="text-lg font-black">{currentUser.name}</h2>
        <div className="font-mono-code text-xs text-[var(--text-muted)]">{currentUser.farmer_id || currentUser.id}</div>
        <div className="mt-2 flex gap-2">
          <span className="rounded-full bg-emerald-500/15 px-3 py-0.5 text-[11px] font-bold text-emerald-300">
            ✅ Verified
          </span>
          <span className="rounded-full bg-indigo-500/15 px-3 py-0.5 text-[11px] font-bold text-indigo-300">
            {capitalize(currentUser.role)}
          </span>
        </div>

        <div className="my-5 grid w-full grid-cols-2 gap-3 border-y border-[var(--border-subtle)] py-4">
          <div>
            <div className="text-base font-black text-[var(--accent-saffron-light)]">{currentUser.rating || 4.9}</div>
            <div className="text-[10px] uppercase text-[var(--text-muted)]">Rating</div>
          </div>
          <div>
            <div className="text-base font-black">₹{realAmount.toLocaleString('en-IN')}</div>
            <div className="text-[10px] uppercase text-[var(--text-muted)]">{metricLabel}</div>
          </div>
        </div>

        <QrCodeBox value={`FARM2FORK:${currentUser.id}|${currentUser.name}|${currentUser.role}|${currentUser.state}`} size={105} />
        <p className="mt-2 text-[10px] text-[var(--text-muted)]">Scan to verify identity</p>
      </div>

      <div className="space-y-6 lg:col-span-2">
        <div className="ash-card p-6">
          <h3 className="mb-4 text-sm font-extrabold">Personal Information</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[
              { label: 'Full Name', value: currentUser.name },
              { label: 'Email', value: currentUser.email },
              { label: 'Mobile', value: currentUser.mobile || '+91 9842112233' },
              { label: 'State / District', value: `${currentUser.district || ''}, ${currentUser.state}` },
              { label: 'Category', value: capitalize(currentUser.role) },
              { label: 'Status', value: currentUser.is_active === false ? 'Blocked' : 'Active' },
            ].map((f) => (
              <div key={f.label}>
                <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">{f.label}</div>
                <div className="mt-0.5 text-sm font-bold">{f.value}</div>
              </div>
            ))}
          </div>
        </div>

        {currentUser.role === 'farmer' && (
          <div className="ash-card p-6">
            <h3 className="mb-4 text-sm font-extrabold">Farm Information</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                { label: 'Farm Name', value: currentUser.farmName || 'South Indian Smart Farm' },
                { label: 'Land Size', value: currentUser.landSize || '15.0 Acres' },
                { label: 'Soil Type', value: currentUser.soilType || 'Red Loamy Soil' },
                { label: 'Irrigation', value: currentUser.irrigationType || 'Solar Drip System' },
                { label: 'Primary Crop', value: currentUser.primaryCrop || 'Turmeric & Paddy' },
                { label: 'Farming Type', value: currentUser.farmingType || 'Organic' },
              ].map((f) => (
                <div key={f.label}>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">{f.label}</div>
                  <div className="mt-0.5 text-sm font-bold">{f.value}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
