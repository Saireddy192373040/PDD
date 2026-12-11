import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { db } from '../lib/db';
import { genId } from '../lib/format';
import type { Product } from '../types';

interface MarketplacePageProps {
  myProductsOnly?: boolean;
}

export const MarketplacePage: React.FC<MarketplacePageProps> = ({ myProductsOnly = false }) => {
  const { currentUser, addToCart, setCartOpen, cart, showToast } = useApp();
  const [products, setProducts] = useState<Product[]>(() => db.getAll('products'));
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('default');
  const [organicOnly, setOrganicOnly] = useState(false);

  // Add Produce Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('vegetables');
  const [newVariety, setNewVariety] = useState('');
  const [newPrice, setNewPrice] = useState('50');
  const [newUnit, setNewUnit] = useState('kg');
  const [newQty, setNewQty] = useState('500');
  const [newGrade, setNewGrade] = useState('A+');

  // Quantity Picker Modal
  const [selectedProd, setSelectedProd] = useState<Product | null>(null);
  const [modalQty, setModalQty] = useState(10);

  const filtered = useMemo(() => {
    let list = [...products];
    const allUsers = db.getAll('users');
    const blockedNames = new Set(allUsers.filter((u) => u.is_active === false).map((u) => u.name.toLowerCase()));
    const blockedIds = new Set(allUsers.filter((u) => u.is_active === false).map((u) => u.id));
    if (!myProductsOnly && currentUser?.role !== 'admin') {
      list = list.filter(
        (p) => !blockedIds.has(p.farmer_id || '') && !blockedNames.has((p.farmer || '').toLowerCase())
      );
    }
    if (myProductsOnly && currentUser?.role === 'farmer') {
      const mine = list.filter(
        (p) =>
          p.farmer_id === currentUser.id ||
          p.farmer.toLowerCase().includes((currentUser.name || '').toLowerCase())
      );
      list = mine;
    }
    if (category !== 'all') {
      list = list.filter((p) => p.category.toLowerCase() === category);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.farmer.toLowerCase().includes(q) ||
          p.location.toLowerCase().includes(q) ||
          (p.variety && p.variety.toLowerCase().includes(q))
      );
    }
    if (organicOnly) {
      list = list.filter((p) => p.is_organic);
    }
    if (sortBy === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') list.sort((a, b) => b.price - a.price);
    return list;
  }, [products, myProductsOnly, currentUser, category, search, organicOnly, sortBy]);

  const handleSaveProduce = async () => {
    if (!newName.trim() || Number.isNaN(Number(newPrice))) {
      showToast('Enter a valid Produce Title and Price', 'error');
      return;
    }
    const emojiMap: Record<string, string> = {
      grains: '🌾',
      vegetables: '🍅',
      fruits: '🥭',
      spices: '🌿',
      seeds: '🌱',
    };
    const item: Product = {
      id: genId('P'),
      name: newName.trim(),
      category: newCategory,
      variety: newVariety.trim() || 'Hybrid Certified',
      price: Number(newPrice),
      unit: newUnit,
      quantity: Number(newQty) || 100,
      grade: newGrade,
      farmer: currentUser?.name || 'Karthik Subramanian',
      farmer_id: currentUser?.id,
      location: `${currentUser?.district || 'Tirupati'}, ${currentUser?.state || 'AP'}`,
      is_organic: true,
      desc: `Freshly harvested ${newVariety || 'organic'} ${newName.trim()} direct from verified farm.`,
      emoji: emojiMap[newCategory] || '🌾',
    };
    await db.insert('products', item);
    setProducts(db.getAll('products'));
    setShowAddModal(false);
    setNewName('');
    showToast(`Produce "${item.name}" listed on Marketplace & Supabase! 🌾`, 'success');
  };

  const modalSubtotal = selectedProd ? selectedProd.price * modalQty : 0;
  const modalTotal = modalSubtotal;

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="ash-card flex min-w-[220px] flex-1 items-center gap-2 px-3.5 py-2">
          <span>🔍</span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search crops, farmers, varieties, states…"
            className="w-full bg-transparent text-xs text-[var(--text-primary)] outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: '🌾 All' },
            { id: 'grains', label: '🍚 Grains' },
            { id: 'vegetables', label: '🍅 Veggies' },
            { id: 'fruits', label: '🥭 Fruits' },
            { id: 'spices', label: '🌿 Spices' },
            { id: 'seeds', label: '🌱 Seeds' },
          ].map((c) => (
            <button
              key={c.id}
              onClick={() => setCategory(c.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                category === c.id
                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow'
                  : 'border border-[var(--border-subtle)] bg-indigo-500/10 text-[var(--text-secondary)]'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="ash-select px-3 py-2 text-xs font-semibold"
        >
          <option value="default">Sort: Recommended</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
        </select>

        <button onClick={() => setCartOpen(true)} className="ash-btn-primary flex items-center gap-2 px-4 py-2 text-xs">
          🛒 Cart ({cart.length})
        </button>

        <button onClick={() => setShowAddModal(true)} className="ash-btn-saffron px-4 py-2 text-xs">
          + List My Produce
        </button>
      </div>

      {/* Direct Sourcing Banner */}
      <div className="ash-card-accent flex flex-wrap items-center justify-between gap-4 p-4">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🌾</span>
          <div>
            <div className="text-sm font-extrabold">Zero Middlemen • 100% Direct Farmer Sourcing</div>
            <div className="text-xs text-[var(--text-muted)]">
              Fresh farm produce sourced directly from verified Indian farmers & FPOs.
            </div>
          </div>
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-[var(--accent-saffron-light)]">
          <input
            type="checkbox"
            checked={organicOnly}
            onChange={(e) => setOrganicOnly(e.target.checked)}
            className="accent-indigo-500"
          />
          Show Organic Produce Only
        </label>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="ash-card py-16 text-center text-[var(--text-muted)]">
          <div className="mb-2 text-4xl">🔍</div>
          <div className="text-sm font-bold text-[var(--text-primary)]">No produce matches your filters</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((p) => (
            <div key={p.id} className="ash-card flex flex-col overflow-hidden transition hover:-translate-y-1">
              <div className="relative flex h-40 items-center justify-center bg-black/40">
                {p.image ? (
                  <img src={p.image} alt={p.name} className="h-full w-full object-cover" />
                ) : (
                  <span className="text-5xl">{p.emoji}</span>
                )}
                {p.is_organic && (
                  <span className="absolute left-2.5 top-2.5 rounded-full bg-slate-950/85 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-300">
                    🌿 Organic
                  </span>
                )}
                <span className="absolute bottom-2 right-2 rounded-md bg-slate-950/80 px-2 py-0.5 text-[10px] font-bold text-indigo-300">
                  Grade {p.grade}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <div className="text-sm font-extrabold text-[var(--text-primary)]">{p.name}</div>
                <div className="mt-1 text-xs text-[var(--text-secondary)]">🧑‍🌾 {p.farmer}</div>
                <div className="mt-0.5 mb-2 text-[11px] text-[var(--text-muted)]">
                  📍 {p.location} · Stock: {p.quantity} {p.unit}
                </div>

                <div className="mt-auto flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
                  <div className="text-lg font-black text-[var(--accent-saffron-light)]">
                    ₹{p.price}
                    <span className="text-xs font-normal text-[var(--text-muted)]">/{p.unit}</span>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedProd(p);
                      setModalQty(p.min_order || 10);
                    }}
                    className="ash-btn-primary px-3 py-1.5 text-xs"
                  >
                    + Add to Cart
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Quantity Modal */}
      {selectedProd && (
        <div className="fixed inset-0 z-[9200] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <div className="ash-card relative w-full max-w-md overflow-hidden">
            <button
              onClick={() => setSelectedProd(null)}
              className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white"
            >
              ✕
            </button>
            <div className="relative flex h-40 items-end bg-black/50 p-4">
              {selectedProd.image && (
                <img
                  src={selectedProd.image}
                  alt={selectedProd.name}
                  className="absolute inset-0 h-full w-full object-cover opacity-70"
                />
              )}
              <div className="relative z-10 flex w-full items-end justify-between">
                <div>
                  <span className="rounded-full bg-indigo-600/90 px-2.5 py-0.5 text-[10px] font-bold text-white">
                    🏅 Grade {selectedProd.grade}
                  </span>
                  <h3 className="mt-1 text-base font-black text-white">{selectedProd.name}</h3>
                </div>
                <div className="text-right text-white">
                  <div className="text-lg font-black text-amber-300">₹{selectedProd.price}</div>
                  <div className="text-[10px]">per {selectedProd.unit}</div>
                </div>
              </div>
            </div>

            <div className="space-y-4 p-5 text-xs">
              <div className="flex justify-between text-[var(--text-muted)]">
                <span>👨‍🌾 {selectedProd.farmer}</span>
                <span>📍 {selectedProd.location}</span>
              </div>

              <div>
                <label className="mb-1.5 block font-bold text-[var(--accent-saffron-light)]">
                  Select Quantity ({selectedProd.unit})
                </label>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setModalQty((q) => Math.max(1, q - 5))}
                    className="ash-btn-ghost h-10 w-10 text-base"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min={1}
                    value={modalQty}
                    onChange={(e) => setModalQty(Math.max(1, Number(e.target.value) || 1))}
                    className="ash-input h-10 flex-1 text-center text-sm font-black"
                  />
                  <button
                    onClick={() => setModalQty((q) => q + 5)}
                    className="ash-btn-ghost h-10 w-10 text-base"
                  >
                    +
                  </button>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {[5, 10, 25, 50, 100].map((preset) => (
                    <button
                      key={preset}
                      onClick={() => setModalQty(preset)}
                      className="rounded-full border border-[var(--border-subtle)] bg-indigo-500/10 px-3 py-1 text-[11px] font-bold"
                    >
                      {preset} {selectedProd.unit}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1 rounded-xl border border-[var(--border-subtle)] bg-black/25 p-3">
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Subtotal</span>
                  <strong>₹{modalSubtotal.toLocaleString('en-IN')}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Platform Commission</span>
                  <span className="font-bold text-emerald-400">₹0 (Direct Farm-Gate)</span>
                </div>
                <div className="flex justify-between border-t border-[var(--border-subtle)] pt-1.5 text-sm font-black text-[var(--accent-saffron-light)]">
                  <span>Exact Order Total</span>
                  <span>₹{modalTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => {
                    addToCart({
                      id: selectedProd.id,
                      name: selectedProd.name,
                      price: selectedProd.price,
                      unit: selectedProd.unit,
                      emoji: selectedProd.emoji,
                      image: selectedProd.image,
                      farmer: selectedProd.farmer,
                      location: selectedProd.location,
                      qty: modalQty,
                    });
                    setSelectedProd(null);
                  }}
                  className="ash-btn-ghost py-2.5 text-xs"
                >
                  🛒 Add to Cart
                </button>
                <button
                  onClick={() => {
                    addToCart({
                      id: selectedProd.id,
                      name: selectedProd.name,
                      price: selectedProd.price,
                      unit: selectedProd.unit,
                      emoji: selectedProd.emoji,
                      image: selectedProd.image,
                      farmer: selectedProd.farmer,
                      location: selectedProd.location,
                      qty: modalQty,
                    });
                    setSelectedProd(null);
                    setCartOpen(true);
                  }}
                  className="ash-btn-saffron py-2.5 text-xs"
                >
                  ⚡ Buy & Checkout
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* List New Produce Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-[9200] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <div className="ash-card relative w-full max-w-md space-y-3 p-6">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute right-4 top-4 text-sm text-[var(--text-muted)]"
            >
              ✕
            </button>
            <h3 className="text-base font-black">🌾 List Your Fresh Harvest</h3>
            <p className="text-xs text-[var(--text-muted)]">
              Publish certified produce directly to all registered institutional & retail buyers.
            </p>
            <input
              type="text"
              placeholder="Produce Title (e.g. Organic Alphonso Mangoes)"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="ash-input w-full px-3 py-2 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="ash-select px-3 py-2 text-xs"
              >
                <option value="grains">Grains & Cereals</option>
                <option value="vegetables">Vegetables</option>
                <option value="fruits">Fruits</option>
                <option value="spices">Spices</option>
                <option value="seeds">Seeds</option>
              </select>
              <input
                type="text"
                placeholder="Variety (e.g. TNJ-42)"
                value={newVariety}
                onChange={(e) => setNewVariety(e.target.value)}
                className="ash-input px-3 py-2 text-xs"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                placeholder="Price ₹"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                className="ash-input px-3 py-2 text-xs"
              />
              <select
                value={newUnit}
                onChange={(e) => setNewUnit(e.target.value)}
                className="ash-select px-2 py-2 text-xs"
              >
                <option value="kg">per kg</option>
                <option value="quintal">per quintal</option>
                <option value="dozen">per dozen</option>
                <option value="pack">per pack</option>
              </select>
              <input
                type="number"
                placeholder="Qty"
                value={newQty}
                onChange={(e) => setNewQty(e.target.value)}
                className="ash-input px-3 py-2 text-xs"
              />
            </div>
            <select
              value={newGrade}
              onChange={(e) => setNewGrade(e.target.value)}
              className="ash-select w-full px-3 py-2 text-xs"
            >
              <option value="A+">Grade A+ (Export Quality)</option>
              <option value="A">Grade A (Premium Retail)</option>
              <option value="B">Grade B (Standard Commercial)</option>
            </select>
            <button onClick={handleSaveProduce} className="ash-btn-primary w-full py-2.5 text-xs">
              Publish Produce Listing 🚀
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
