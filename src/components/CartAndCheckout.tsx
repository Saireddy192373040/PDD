import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { db } from '../lib/db';
import type { Order } from '../types';
import { QrCodeBox } from './QrCodeBox';

export const CartAndCheckout: React.FC = () => {
  const {
    cart,
    isCartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    clearCart,
    currentUser,
    showToast,
    navigateTo,
  } = useApp();

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [payTab, setPayTab] = useState<'upi' | 'card' | 'cod'>('upi');
  const [processing, setProcessing] = useState(false);

  const subtotal = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
  const total = Math.round(subtotal * 100) / 100;

  const handleAuthorizeOrder = () => {
    setProcessing(true);
    setTimeout(async () => {
      // Group cart items by Farmer so every order maps 1-to-1 to 1 Farmer and 1 Buyer (100% Revenue Tally)
      const byFarmer = new Map<string, typeof cart>();
      cart.forEach((item) => {
        const list = byFarmer.get(item.farmer) || [];
        list.push(item);
        byFarmer.set(item.farmer, list);
      });

      const payLabel =
        payTab === 'upi'
          ? 'Paid (NPCI UPI)'
          : payTab === 'card'
            ? 'Paid (NEFT / Card)'
            : 'Mandi COD';
      const todayLabel = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
      const createdIds: string[] = [];

      const allProducts = db.getAll('products');
      for (const [farmerName, items] of byFarmer.entries()) {
        const orderId = `ORD-${new Date().getFullYear()}${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
        const farmerAmount = Math.round(items.reduce((s, it) => s + it.price * it.qty, 0) * 100) / 100;
        const totalUnits = items.reduce((s, it) => s + it.qty, 0);
        const productTitle = items.length === 1 ? items[0].name : `${items[0].name} + ${items.length - 1} more`;

        const newOrder: Order = {
          id: orderId,
          order_id: orderId,
          product_name: productTitle,
          farmer: farmerName,
          buyer: currentUser?.name || 'Divya Krishnan',
          buyer_id: currentUser?.id || null,
          quantity: `${totalUnits} ${items[0]?.unit || 'units'}`,
          total_amount: farmerAmount,
          status: 'confirmed',
          status_label: 'Confirmed 📦',
          date: todayLabel,
          payment: payLabel,
          delivery_address: `${currentUser?.district || 'Bengaluru'}, ${currentUser?.state || 'Karnataka'}`,
        };

        await db.insert('orders', newOrder);
        createdIds.push(orderId);

        // Decrement real inventory stock per product
        for (const item of items) {
          const prod = allProducts.find((p) => p.id === item.id);
          if (prod) {
            await db.update('products', prod.id, { quantity: Math.max(0, Number(prod.quantity || 0) - item.qty) });
          }
        }
      }

      clearCart();
      setProcessing(false);
      setCheckoutOpen(false);
      showToast(`🎉 Order ${createdIds.join(', ')} confirmed & tallied!`, 'success');
      navigateTo('orders');
    }, 650);
  };

  return (
    <>
      {/* Slide-over Cart Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-[9000] flex justify-end bg-black/70 backdrop-blur-sm">
          <div className="flex h-full w-full max-w-md flex-col border-l border-[var(--border-subtle)] bg-[var(--surface-1)] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <h3 className="text-lg font-black">🛒 Shopping Cart ({cart.length})</h3>
              <button
                onClick={() => setCartOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500/15 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center text-center text-[var(--text-muted)]">
                <div className="mb-2 text-5xl">🛒</div>
                <div className="text-sm font-bold text-[var(--text-primary)]">Your cart is empty</div>
                <div className="mt-1 text-xs">Browse the Marketplace and add certified produce.</div>
              </div>
            ) : (
              <>
                <div className="flex-1 space-y-3 overflow-y-auto pr-1">
                  {cart.map((item) => (
                    <div
                      key={item.id}
                      className="flex gap-3 rounded-xl border border-[var(--border-subtle)] bg-indigo-500/5 p-3"
                    >
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-black/40 text-2xl">
                        {item.image ? (
                          <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                        ) : (
                          item.emoji
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-extrabold">{item.name}</div>
                        <div className="text-[11px] text-[var(--text-muted)]">
                          ₹{item.price}/{item.unit} · {item.farmer}
                        </div>
                        <div className="mt-2 flex items-center gap-2">
                          <button
                            onClick={() => updateCartQty(item.id, -1)}
                            className="h-6 w-6 rounded-full bg-indigo-500/20 text-xs font-bold"
                          >
                            -
                          </button>
                          <span className="text-xs font-extrabold">{item.qty}</span>
                          <button
                            onClick={() => updateCartQty(item.id, 1)}
                            className="h-6 w-6 rounded-full bg-indigo-500/20 text-xs font-bold"
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-black text-[var(--accent-saffron-light)]">
                          ₹{(item.price * item.qty).toLocaleString('en-IN')}
                        </div>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="mt-2 text-[11px] font-semibold text-rose-400"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 space-y-2 border-t border-[var(--border-subtle)] pt-4 text-xs">
                  <div className="flex justify-between text-[var(--text-muted)]">
                    <span>Produce Subtotal</span>
                    <span>₹{subtotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-[var(--text-muted)]">
                    <span>Farm2Fork Platform Commission</span>
                    <span className="font-bold text-emerald-400">₹0 (100% Direct to Farmer)</span>
                  </div>
                  <div className="flex justify-between border-t border-dashed border-[var(--border-subtle)] pt-2 text-base font-black text-[var(--accent-saffron-light)]">
                    <span>Total Payable</span>
                    <span>₹{total.toLocaleString('en-IN')}</span>
                  </div>
                  <button
                    onClick={() => {
                      setCartOpen(false);
                      setCheckoutOpen(true);
                    }}
                    className="ash-btn-primary mt-3 w-full py-3 text-sm"
                  >
                    Proceed to Direct Checkout 💳
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      {checkoutOpen && (
        <div className="fixed inset-0 z-[9500] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <div className="ash-card relative w-full max-w-md p-6">
            <button
              onClick={() => setCheckoutOpen(false)}
              className="absolute right-4 top-4 text-sm text-[var(--text-muted)]"
            >
              ✕
            </button>

            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-amber-500 text-xl">
                💳
              </div>
              <div>
                <h3 className="text-base font-black">Direct APMC Checkout</h3>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Razorpay + NPCI Instant UPI Escrow Settlement
                </p>
              </div>
            </div>

            <div className="mb-4 rounded-xl border border-[var(--border-subtle)] bg-black/25 p-3 text-xs">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Order Total:</span>
                <strong className="text-base text-[var(--accent-saffron-light)]">
                  ₹{total.toLocaleString('en-IN')}
                </strong>
              </div>
              <div className="mt-1 flex justify-between text-[11px] text-[var(--text-muted)]">
                <span>Direct to Farmer:</span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {cart[0]?.farmer || 'Verified Farmer'}
                </span>
              </div>
            </div>

            <div className="mb-4 grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'upi', label: '📱 UPI / QR' },
                  { id: 'card', label: '🏦 NEFT / Card' },
                  { id: 'cod', label: '🚚 Mandi COD' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setPayTab(tab.id)}
                  className={`rounded-lg border py-2 text-xs font-bold ${
                    payTab === tab.id
                      ? 'border-indigo-400 bg-indigo-500/20 text-[var(--text-primary)]'
                      : 'border-[var(--border-subtle)] text-[var(--text-muted)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {payTab === 'upi' && (
              <div className="mb-4 rounded-xl bg-indigo-500/10 p-4 text-center">
                <QrCodeBox
                  value={`upi://pay?pa=farm2fork@icici&pn=Farm2Fork&am=${total}&cu=INR`}
                  size={130}
                />
                <div className="font-mono-code mt-2 text-xs font-bold text-[var(--accent-saffron-light)]">
                  UPI ID: farm2fork@icici
                </div>
                <div className="text-[10px] text-[var(--text-muted)]">
                  Scan with GPay, PhonePe, Paytm or BHIM
                </div>
              </div>
            )}

            {payTab === 'card' && (
              <div className="mb-4 space-y-2 rounded-xl bg-black/25 p-3 text-xs">
                <div><strong>Bank:</strong> State Bank of India (SBI)</div>
                <div><strong>Account:</strong> FARM2FORK ESCROW A/C</div>
                <div><strong>A/C No:</strong> 408192847291 · <strong>IFSC:</strong> SBIN0001234</div>
              </div>
            )}

            {payTab === 'cod' && (
              <div className="mb-4 rounded-xl bg-black/25 p-3 text-xs text-[var(--text-secondary)]">
                📦 <strong>Mandi Cash on Delivery:</strong> Pay upon physical grade inspection & moisture validation at terminal.
              </div>
            )}

            <button
              onClick={handleAuthorizeOrder}
              disabled={processing}
              className="ash-btn-saffron w-full py-3 text-sm"
            >
              {processing ? 'Verifying with NPCI Gateway…' : 'Authorize & Generate E-Way Bill 📦'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
