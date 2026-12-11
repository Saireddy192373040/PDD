import React, { useMemo, useState } from 'react';
import { ChartCanvas } from '../components/ChartCanvas';
import { useApp } from '../context/AppContext';
import { computePlatformAnalytics } from '../lib/analytics';
import { db } from '../lib/db';
import { fmtCurrency } from '../lib/format';
import type { Order } from '../types';

export const OrdersPage: React.FC = () => {
  const { currentUser, navigateTo, showToast } = useApp();
  const [orders, setOrders] = useState<Order[]>(() => db.getAll('orders'));
  const users = useMemo(() => db.getAll('users'), []);
  const products = useMemo(() => db.getAll('products'), []);

  const analytics = useMemo(
    () => computePlatformAnalytics(users, products, orders),
    [users, products, orders]
  );

  const visibleOrders = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'admin') return orders;
    if (currentUser.role === 'buyer') {
      return orders.filter(
        (o) =>
          o.buyer_id === currentUser.id ||
          o.buyer.toLowerCase() === (currentUser.name || '').toLowerCase()
      );
    }
    return orders.filter(
      (o) => o.farmer.toLowerCase() === (currentUser.name || '').toLowerCase()
    );
  }, [orders, currentUser]);

  const myBuyerStats = currentUser?.role === 'buyer' ? analytics.buyerStatsMap[currentUser.id] : undefined;
  const myFarmerStats = currentUser?.role === 'farmer' ? analytics.farmerStatsMap[currentUser.id] : undefined;

  const displayedTotal = visibleOrders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

  const handleStatusChange = async (orderId: string, status: Order['status']) => {
    const labels: Record<Order['status'], string> = {
      pending: 'Pending ⏳',
      confirmed: 'Confirmed 📦',
      in_transit: 'In Transit 🚛',
      delivered: 'Delivered ✅',
      cancelled: 'Cancelled ❌',
    };
    await db.update('orders', orderId, { status, status_label: labels[status] });
    setOrders(db.getAll('orders'));
    showToast(`Order ${orderId} updated to ${labels[status]}`, 'success');
  };

  return (
    <div className="space-y-5">
      {/* Real Buyer Spending / Farmer Earnings / Admin Order Summary Bar */}
      {currentUser?.role === 'buyer' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="ash-card-accent p-4">
            <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">My Real Total Spent</div>
            <div className="mt-1 text-2xl font-black text-[var(--accent-saffron-light)]">
              ₹{Math.round(myBuyerStats?.totalSpent ?? displayedTotal).toLocaleString('en-IN')}
            </div>
            <div className="text-[11px] text-emerald-300">Calculated directly from order history</div>
          </div>
          <div className="ash-card p-4">
            <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">My Total Orders</div>
            <div className="mt-1 text-2xl font-black">{visibleOrders.length}</div>
            <div className="text-[11px] text-[var(--text-muted)]">Across South Indian Farms</div>
          </div>
          <div className="ash-card p-4">
            <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Delivered Lots</div>
            <div className="mt-1 text-2xl font-black text-emerald-400">
              {myBuyerStats?.completedCount ?? visibleOrders.filter((o) => o.status === 'delivered').length}
            </div>
            <div className="text-[11px] text-[var(--text-muted)]">Fulfilled cleanly</div>
          </div>
          <div className="ash-card p-4">
            <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Average Spend / Order</div>
            <div className="mt-1 text-2xl font-black">
              ₹
              {visibleOrders.length > 0
                ? Math.round(displayedTotal / visibleOrders.length).toLocaleString('en-IN')
                : 0}
            </div>
            <div className="text-[11px] text-[var(--text-muted)]">100% Direct Farmer Payout</div>
          </div>
        </div>
      )}

      {currentUser?.role === 'farmer' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="ash-card-accent p-4">
            <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Real Earned from Orders</div>
            <div className="mt-1 text-2xl font-black text-emerald-300">
              ₹{Math.round(myFarmerStats?.totalRevenue ?? displayedTotal).toLocaleString('en-IN')}
            </div>
          </div>
          <div className="ash-card p-4">
            <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">My Farm Orders</div>
            <div className="mt-1 text-2xl font-black">{visibleOrders.length}</div>
          </div>
          <div className="ash-card p-4">
            <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Delivered Orders</div>
            <div className="mt-1 text-2xl font-black text-amber-300">
              {visibleOrders.filter((o) => o.status === 'delivered').length}
            </div>
          </div>
        </div>
      )}

      {currentUser?.role === 'admin' && (
        <div className="ash-card-accent flex flex-wrap items-center justify-between gap-4 p-4">
          <div className="text-xs">
            <strong>Master Orders Ledger ({visibleOrders.length} Orders)</strong> · Real GMV:{' '}
            <strong className="text-amber-300">₹{analytics.totalOrderValue.toLocaleString('en-IN')}</strong> · Farmers:{' '}
            <strong className="text-emerald-300">₹{analytics.farmersTotalRevenue.toLocaleString('en-IN')}</strong> · Buyers:{' '}
            <strong className="text-sky-300">₹{analytics.buyersTotalSpent.toLocaleString('en-IN')}</strong>
          </div>
          <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-[11px] font-black text-emerald-300">
            {analytics.isTallied ? '✓ 100% TALLIED' : `Diff: ₹${analytics.tallyDifference}`}
          </span>
        </div>
      )}

      {/* Orders & Spending History Table */}
      <div className="ash-card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-black">
              📦{' '}
              {currentUser?.role === 'buyer'
                ? 'Customer Order & Spending History'
                : currentUser?.role === 'farmer'
                  ? 'Farmer Orders Received'
                  : 'All Platform Orders'}{' '}
              ({visibleOrders.length})
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              {currentUser?.role === 'buyer'
                ? `Logged in as ${currentUser.name} — cumulative spend shown live below`
                : 'Real-time order tracking and verified ledger totals'}
            </p>
          </div>
          {currentUser?.role !== 'admin' && (
            <button onClick={() => navigateTo('marketplace')} className="ash-btn-ghost px-3 py-1.5 text-xs">
              + Place New Order
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[10px] uppercase text-[var(--text-muted)]">
                <th className="py-2 pr-3">Order ID</th>
                <th className="py-2 pr-3">Product</th>
                <th className="py-2 pr-3">{currentUser?.role === 'farmer' ? 'Buyer' : 'Farmer'}</th>
                {currentUser?.role === 'admin' && <th className="py-2 pr-3">Buyer</th>}
                <th className="py-2 pr-3">Qty</th>
                <th className="py-2 pr-3">Date</th>
                <th className="py-2 pr-3">{currentUser?.role === 'buyer' ? 'Spent Amount' : 'Order Amount'}</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {visibleOrders.map((o) => (
                <tr key={o.order_id} className="border-b border-[var(--border-subtle)]/50">
                  <td className="font-mono-code py-3 pr-3 text-[11px] text-[var(--text-muted)]">{o.order_id}</td>
                  <td className="py-3 pr-3 font-bold">{o.product_name}</td>
                  <td className="py-3 pr-3">{currentUser?.role === 'farmer' ? o.buyer : o.farmer}</td>
                  {currentUser?.role === 'admin' && <td className="py-3 pr-3">{o.buyer}</td>}
                  <td className="py-3 pr-3">{o.quantity}</td>
                  <td className="py-3 pr-3 text-[var(--text-muted)]">{o.date}</td>
                  <td className="py-3 pr-3 font-extrabold text-[var(--accent-saffron-light)]">
                    ₹{Number(o.total_amount).toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 pr-3">
                    {currentUser?.role === 'admin' ? (
                      <select
                        value={o.status}
                        onChange={(e) => void handleStatusChange(o.id, e.target.value as Order['status'])}
                        className="ash-select px-2 py-1 text-[10px] font-bold"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="in_transit">In Transit</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    ) : (
                      <span className="rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-[10px] font-bold text-indigo-200">
                        {o.status_label || o.status}
                      </span>
                    )}
                  </td>
                  <td className="py-3">
                    <button onClick={() => navigateTo('supply-chain')} className="ash-btn-ghost px-2.5 py-1 text-[11px]">
                      🗺️ Map
                    </button>
                  </td>
                </tr>
              ))}
              {visibleOrders.length > 0 && (
                <tr className="bg-indigo-500/10 font-black">
                  <td colSpan={currentUser?.role === 'admin' ? 6 : 5} className="py-3 pr-3 text-right uppercase">
                    {currentUser?.role === 'buyer'
                      ? `Total Spent by ${currentUser.name}:`
                      : currentUser?.role === 'farmer'
                        ? `Total Earned by ${currentUser.name}:`
                        : 'Total Tallied Order Value:'}
                  </td>
                  <td className="py-3 pr-3 text-sm text-emerald-300">₹{displayedTotal.toLocaleString('en-IN')}</td>
                  <td colSpan={2} />
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const RevenuePage: React.FC = () => {
  const { currentUser } = useApp();
  const analytics = useMemo(
    () => computePlatformAnalytics(db.getAll('users'), db.getAll('products'), db.getAll('orders')),
    []
  );

  const myStats = currentUser ? analytics.farmerStatsMap[currentUser.id] : undefined;
  const myOrders = myStats?.orders || [];
  const totalSales = myStats?.totalRevenue ?? 0;
  const deliveredRev = myOrders
    .filter((o) => o.status === 'delivered')
    .reduce((s, o) => s + Number(o.total_amount || 0), 0);
  const avgOrderVal = myOrders.length > 0 ? Math.round(totalSales / myOrders.length) : 0;

  const orderBarCfg = useMemo(
    () => ({
      type: 'bar' as const,
      data: {
        labels: myOrders.length > 0 ? myOrders.map((o) => o.order_id.replace('ORD-', '#')) : ['No Orders Yet'],
        datasets: [
          {
            label: 'Real Order Revenue (₹)',
            data: myOrders.length > 0 ? myOrders.map((o) => o.total_amount) : [0],
            backgroundColor: '#6366f1',
            borderRadius: 6,
          },
        ],
      },
    }),
    [myOrders]
  );

  const cropBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    myOrders.forEach((o) => {
      map.set(o.product_name, (map.get(o.product_name) || 0) + Number(o.total_amount || 0));
    });
    return {
      labels: map.size > 0 ? [...map.keys()] : ['No Produce Sales'],
      values: map.size > 0 ? [...map.values()] : [1],
    };
  }, [myOrders]);

  const cropPieCfg = useMemo(
    () => ({
      type: 'doughnut' as const,
      data: {
        labels: cropBreakdown.labels,
        datasets: [
          {
            data: cropBreakdown.values,
            backgroundColor: ['#6366f1', '#f59e0b', '#10b981', '#38bdf8', '#a855f7'],
            borderWidth: 0,
          },
        ],
      },
    }),
    [cropBreakdown]
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: '💰', label: 'Real Total Earned', val: fmtCurrency(totalSales), change: `${myOrders.length} orders` },
          { icon: '✅', label: 'Settled Delivered Rev', val: fmtCurrency(deliveredRev), change: `${myStats?.deliveredCount || 0} delivered` },
          { icon: '📦', label: 'Active Stock Listed', val: `${(myStats?.totalStockUnits || 0).toLocaleString('en-IN')} units`, change: `${myStats?.products.length || 0} lots` },
          { icon: '⭐', label: 'Real Avg Order Value', val: fmtCurrency(avgOrderVal), change: '100% Direct' },
        ].map((m) => (
          <div key={m.label} className="ash-card p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xl">{m.icon}</span>
              <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-[10px] font-bold text-[var(--accent-saffron-light)]">
                {m.change}
              </span>
            </div>
            <div className="text-xl font-black">{m.val}</div>
            <div className="text-xs text-[var(--text-muted)]">{m.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="ash-card p-5">
          <h3 className="mb-3 text-sm font-extrabold">Revenue per Order (Real Ledger)</h3>
          <ChartCanvas config={orderBarCfg} height={220} />
        </div>
        <div className="ash-card p-5">
          <h3 className="mb-3 text-sm font-extrabold">Revenue by Crop Listed</h3>
          <ChartCanvas config={cropPieCfg} height={220} />
        </div>
      </div>
    </div>
  );
};
