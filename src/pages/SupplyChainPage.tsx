import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import { useApp } from '../context/AppContext';
import {
  SEASONAL_DEMAND_DATA,
  SUPPLY_NODES,
  type CropSeason,
  type DemandZoneType,
  type SeasonalDemandSpot,
} from '../data/seeds';
import { computePlatformAnalytics } from '../lib/analytics';
import { db } from '../lib/db';

const SEASON_META: Record<CropSeason, { label: string; badge: string; desc: string }> = {
  kharif: {
    label: '🌧️ Kharif (Jun–Oct)',
    badge: 'Monsoon Season',
    desc: 'High buyer loot & rate spreads for Paddy, Teja Chilli, Turmeric, Soybean & Tomato.',
  },
  rabi: {
    label: '❄️ Rabi (Nov–Mar)',
    badge: 'Winter Season',
    desc: 'High price spikes for Cumin & Delhi Tomato; bargain low-price hubs in Agra Potato & Tamil Nadu greens.',
  },
  zaid: {
    label: '☀️ Zaid (Apr–Jun)',
    badge: 'Summer Season',
    desc: 'Peak Mango harvest loot in Rayalaseema & Ratnagiri; low-price melon surpluses in UP & Karnataka.',
  },
};

const ZONE_META: Record<
  DemandZoneType,
  { badge: string; color: string; stroke: string; fill: string; bgClass: string }
> = {
  high_loot: {
    badge: '🔥 HIGH LOOT',
    color: 'text-amber-300',
    stroke: '#f59e0b',
    fill: 'rgba(245,158,11,0.38)',
    bgClass: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
  },
  high_price: {
    badge: '📈 HIGH PRICES',
    color: 'text-rose-300',
    stroke: '#fb7185',
    fill: 'rgba(251,113,133,0.38)',
    bgClass: 'bg-rose-500/20 text-rose-300 border-rose-400/40',
  },
  low_price: {
    badge: '💚 LOW PRICES',
    color: 'text-emerald-300',
    stroke: '#10b981',
    fill: 'rgba(16,185,129,0.38)',
    bgClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
  },
};

export const SupplyChainPage: React.FC = () => {
  const { currentUser, openGoogleSearch, navigateTo } = useApp();
  const mapRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<L.Map | null>(null);

  const [viewMode, setViewMode] = useState<'demand' | 'state-stocks' | 'shipments'>('demand');
  const [season, setSeason] = useState<CropSeason>('kharif');
  const [zoneFilter, setZoneFilter] = useState<'all' | DemandZoneType>('all');
  const [mapLayer, setMapLayer] = useState<'street' | 'satellite'>('street');
  const [useFallbackSvg, setUseFallbackSvg] = useState(false);

  const analytics = useMemo(() => {
    return computePlatformAnalytics(db.getAll('users'), db.getAll('products'), db.getAll('orders'));
  }, []);

  const spots = useMemo(() => {
    const raw = SEASONAL_DEMAND_DATA[season];
    return zoneFilter === 'all' ? raw : raw.filter((s) => s.zoneType === zoneFilter);
  }, [season, zoneFilter]);

  const [selectedSpot, setSelectedSpot] = useState<SeasonalDemandSpot>(SEASONAL_DEMAND_DATA.kharif[0]);
  const [selectedStateStock, setSelectedStateStock] = useState<string>(
    analytics.stateStocks[0]?.state || 'Andhra Pradesh'
  );

  useEffect(() => {
    if (spots.length > 0 && !spots.find((s) => s.id === selectedSpot?.id)) {
      setSelectedSpot(spots[0]);
    }
  }, [spots, selectedSpot?.id]);

  useEffect(() => {
    if (useFallbackSvg || !mapRef.current || viewMode !== 'demand') return;

    if (leafletMapRef.current) {
      leafletMapRef.current.remove();
      leafletMapRef.current = null;
    }

    try {
      const map = L.map(mapRef.current, {
        center: [20.5, 77.5],
        zoom: 5,
        zoomControl: true,
      });
      leafletMapRef.current = map;

      const url =
        mapLayer === 'satellite'
          ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
          : 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}';

      L.tileLayer(url, {
        attribution: '&copy; Esri • Farm2Fork Demand & Stock Map',
        maxZoom: 18,
      }).addTo(map);

      spots.forEach((spot) => {
        const z = ZONE_META[spot.zoneType];
        const marker = L.circleMarker([spot.lat, spot.lng], {
          radius: spot.zoneType === 'high_loot' ? 12 : 10,
          color: z.stroke,
          fillColor: z.stroke,
          fillOpacity: 0.85,
          weight: 2.5,
        }).addTo(map);

        const stateRow = analytics.stateStocks.find((s) => s.state === spot.state);
        const stateStockTxt = stateRow
          ? `${stateRow.totalStockUnits.toLocaleString('en-IN')} units (${stateRow.productCount} items)`
          : 'Check Stock Matrix';

        marker.bindPopup(`
          <div style="font-family:Outfit,sans-serif;min-width:205px">
            <strong>${spot.cropEmoji} ${spot.topCrop}</strong><br/>
            <span style="color:#4f46e5;font-size:11px;font-weight:800">${spot.region}, ${spot.state}</span><br/>
            <span style="font-size:11px;font-weight:800">${z.badge}</span> · <span style="font-size:11px">${spot.expectedPrice}</span><br/>
            <span style="font-size:11px">Loot Vol: <b>${spot.lootVolumeQtl.toLocaleString('en-IN')} Qtl</b></span><br/>
            <span style="font-size:11px">State Stock: <b>${stateStockTxt}</b></span>
          </div>
        `);

        marker.on('click', () => setSelectedSpot(spot));
      });
    } catch {
      setUseFallbackSvg(true);
    }

    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
    };
  }, [mapLayer, useFallbackSvg, season, spots, viewMode, analytics.stateStocks]);

  const activeStateStockRow =
    analytics.stateStocks.find((s) => s.state === selectedStateStock) || analytics.stateStocks[0];

  const selectedSpotStateStock = analytics.stateStocks.find((s) => s.state === selectedSpot?.state);

  return (
    <div className="space-y-6">
      {/* Mode & Season Switcher */}
      <div className="ash-card-accent space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setViewMode('demand')}
              className={`px-3.5 py-2 text-xs font-extrabold ${
                viewMode === 'demand' ? 'ash-btn-primary' : 'ash-btn-ghost'
              }`}
            >
              🗺️ Seasonal Demand Map
            </button>
            <button
              onClick={() => setViewMode('state-stocks')}
              className={`px-3.5 py-2 text-xs font-extrabold ${
                viewMode === 'state-stocks' ? 'ash-btn-primary' : 'ash-btn-ghost'
              }`}
            >
              📦 State-Wise Product Stocks ({analytics.stateStocks.length})
            </button>
            <button
              onClick={() => setViewMode('shipments')}
              className={`px-3.5 py-2 text-xs font-extrabold ${
                viewMode === 'shipments' ? 'ash-btn-primary' : 'ash-btn-ghost'
              }`}
            >
              🚛 Shipment Tracker
            </button>
          </div>

          {viewMode === 'demand' && (
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(SEASON_META) as CropSeason[]).map((sKey) => (
                <button
                  key={sKey}
                  onClick={() => setSeason(sKey)}
                  className={`rounded-full px-3 py-1.5 text-xs font-extrabold transition ${
                    season === sKey
                      ? 'ash-btn-saffron'
                      : 'border border-[var(--border-subtle)] bg-indigo-500/10 text-[var(--text-secondary)]'
                  }`}
                >
                  {SEASON_META[sKey].label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Zone Category Filter Pills: High Loot / High Prices / Low Prices */}
        {viewMode === 'demand' && (
          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-3">
            <span className="text-[11px] font-bold uppercase text-[var(--text-muted)]">Area Signal Filter:</span>
            {[
              { id: 'all', label: '🇮🇳 All Zones' },
              { id: 'high_loot', label: '🔥 High Loot (Bulk Arrival)' },
              { id: 'high_price', label: '📈 High Prices' },
              { id: 'low_price', label: '💚 Low Prices (Bargain)' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setZoneFilter(f.id as 'all' | DemandZoneType)}
                className={`rounded-full border px-3 py-1 text-[11px] font-extrabold transition ${
                  zoneFilter === f.id
                    ? 'border-amber-400 bg-indigo-600 text-white'
                    : 'border-[var(--border-subtle)] bg-black/20 text-[var(--text-secondary)]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {viewMode === 'demand' && (
        <>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            {/* Interactive Map */}
            <div className="space-y-4 xl:col-span-2">
              <div className="ash-card overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-4 py-3">
                  <div>
                    <div className="text-xs font-extrabold">
                      🇮🇳 High Loot · High Prices · Low Prices — {SEASON_META[season].badge}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">{SEASON_META[season].desc}</div>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => {
                        setUseFallbackSvg(false);
                        setMapLayer('street');
                      }}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                        !useFallbackSvg && mapLayer === 'street' ? 'ash-btn-primary' : 'ash-btn-ghost'
                      }`}
                    >
                      Map
                    </button>
                    <button
                      onClick={() => {
                        setUseFallbackSvg(false);
                        setMapLayer('satellite');
                      }}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                        !useFallbackSvg && mapLayer === 'satellite' ? 'ash-btn-primary' : 'ash-btn-ghost'
                      }`}
                    >
                      Satellite
                    </button>
                    <button
                      onClick={() => setUseFallbackSvg((v) => !v)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                        useFallbackSvg ? 'ash-btn-saffron' : 'ash-btn-ghost'
                      }`}
                    >
                      Demand SVG
                    </button>
                  </div>
                </div>

                {!useFallbackSvg ? (
                  <div ref={mapRef} className="ash-map-tiles h-[430px] w-full" />
                ) : (
                  <div className="relative flex h-[430px] items-center justify-center bg-[#090b1d] p-4">
                    <svg viewBox="0 0 800 620" className="h-full w-full max-w-2xl" fill="none">
                      <polygon
                        points="260,80 340,60 400,100 480,140 520,200 580,240 680,220 720,260 660,300 580,310 520,360 480,440 420,540 380,600 340,560 300,480 240,400 200,320 180,240 220,160"
                        fill="rgba(30,35,76,0.65)"
                        stroke="#6366f1"
                        strokeWidth="2"
                      />
                      {spots.map((spot) => {
                        const isSelected = selectedSpot?.id === spot.id;
                        const z = ZONE_META[spot.zoneType];
                        return (
                          <g key={spot.id} className="cursor-pointer" onClick={() => setSelectedSpot(spot)}>
                            <circle
                              cx={spot.svgX}
                              cy={spot.svgY}
                              r={isSelected ? 19 : 13}
                              fill={z.fill}
                              stroke={isSelected ? '#ffffff' : z.stroke}
                              strokeWidth={isSelected ? 3 : 2}
                            />
                            <circle cx={spot.svgX} cy={spot.svgY} r="4.5" fill="#ffffff" />
                            <text x={spot.svgX + 16} y={spot.svgY - 2} fill="#f8fafc" fontSize="11" fontWeight="800">
                              {spot.cropEmoji} {spot.topCrop}
                            </text>
                            <text x={spot.svgX + 16} y={spot.svgY + 12} fill={z.stroke} fontSize="10" fontWeight="700">
                              {spot.state} · {z.badge} · {spot.expectedPrice}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                )}
              </div>

              {/* Legend */}
              <div className="ash-card flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="flex items-center gap-1.5 font-bold text-amber-300">
                    <span className="h-3 w-3 rounded-full bg-amber-400" /> High Loot Area
                  </span>
                  <span className="flex items-center gap-1.5 font-bold text-rose-300">
                    <span className="h-3 w-3 rounded-full bg-rose-400" /> High Prices Area
                  </span>
                  <span className="flex items-center gap-1.5 font-bold text-emerald-300">
                    <span className="h-3 w-3 rounded-full bg-emerald-400" /> Low Prices Bargain Area
                  </span>
                </div>
                <span className="text-[11px] text-[var(--text-muted)]">Click any pin to inspect stocks & rate</span>
              </div>
            </div>

            {/* Right Inspector Column */}
            <div className="space-y-4">
              {selectedSpot && (
                <div className="ash-card space-y-4 border border-indigo-400/40 p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-black ${
                          ZONE_META[selectedSpot.zoneType].bgClass
                        }`}
                      >
                        {ZONE_META[selectedSpot.zoneType].badge} · {selectedSpot.state.toUpperCase()}
                      </span>
                      <h3 className="mt-2 text-lg font-black">
                        {selectedSpot.cropEmoji} {selectedSpot.topCrop}
                      </h3>
                      <div className="text-xs text-[var(--text-muted)]">
                        📍 {selectedSpot.region} · {selectedSpot.mandi}
                      </div>
                    </div>
                    <div className="rounded-xl bg-indigo-500/20 px-3 py-2 text-center">
                      <div className="text-lg font-black text-[var(--accent-saffron-light)]">
                        {selectedSpot.demandScore}
                      </div>
                      <div className="text-[9px] font-bold uppercase text-[var(--text-muted)]">Score</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-xl bg-black/25 p-3">
                      <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Area Rate</div>
                      <div className="mt-0.5 text-sm font-black text-emerald-400">{selectedSpot.expectedPrice}</div>
                      <div className="text-[10px] text-[var(--text-muted)]">{selectedSpot.priceLevel}</div>
                    </div>
                    <div className="rounded-xl bg-black/25 p-3">
                      <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Available Loot</div>
                      <div className="mt-0.5 text-sm font-black text-amber-300">
                        {selectedSpot.lootVolumeQtl.toLocaleString('en-IN')} Qtl
                      </div>
                      <div className="text-[10px] text-[var(--text-muted)]">{selectedSpot.shortagePct}</div>
                    </div>
                    <div className="col-span-2 rounded-xl bg-black/25 p-3">
                      <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">
                        Live Farm2Fork Stock in {selectedSpot.state}
                      </div>
                      {selectedSpotStateStock ? (
                        <div className="mt-1 space-y-1">
                          <div className="text-sm font-extrabold text-indigo-300">
                            {selectedSpotStateStock.totalStockUnits.toLocaleString('en-IN')} total units across{' '}
                            {selectedSpotStateStock.productCount} product(s)
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {selectedSpotStateStock.products.map((sp) => (
                              <span key={sp.id} className="rounded bg-indigo-500/20 px-2 py-0.5 text-[10px] font-semibold">
                                {sp.emoji} {sp.name}: {sp.quantity} {sp.unit}
                              </span>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="mt-0.5 text-xs text-[var(--text-muted)]">
                          Open State Stocks tab to view all active state warehouses
                        </div>
                      )}
                    </div>
                  </div>

                  <p className="rounded-xl border border-[var(--border-subtle)] bg-indigo-500/5 p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                    <strong>Area Signal:</strong> {selectedSpot.whyWanted}
                  </p>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => navigateTo(currentUser?.role === 'buyer' ? 'marketplace' : 'my-products')}
                      className="ash-btn-saffron py-2.5 text-xs"
                    >
                      {currentUser?.role === 'buyer' ? '🛒 Buy from Area' : '+ List Produce'}
                    </button>
                    <button
                      onClick={() => openGoogleSearch(`${selectedSpot.topCrop} ${selectedSpot.state} price`)}
                      className="ash-btn-primary py-2.5 text-xs"
                    >
                      🔍 Search Details
                    </button>
                  </div>
                </div>
              )}

              {/* Quick List of All Regions in Current Season */}
              <div className="ash-card p-4">
                <h4 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                  {season.toUpperCase()} Areas ({spots.length})
                </h4>
                <div className="space-y-2">
                  {spots.map((spot) => {
                    const z = ZONE_META[spot.zoneType];
                    return (
                      <button
                        key={spot.id}
                        onClick={() => setSelectedSpot(spot)}
                        className={`flex w-full items-center justify-between rounded-xl border p-2.5 text-left text-xs transition ${
                          selectedSpot?.id === spot.id
                            ? 'border-amber-400/70 bg-indigo-500/20'
                            : 'border-[var(--border-subtle)] bg-black/20 hover:border-indigo-400/40'
                        }`}
                      >
                        <div>
                          <div className="font-extrabold">
                            {spot.cropEmoji} {spot.topCrop}
                          </div>
                          <div className="text-[10px] text-[var(--text-muted)]">
                            {spot.region}, {spot.state} · {spot.expectedPrice}
                          </div>
                        </div>
                        <span className={`rounded-full border px-2 py-0.5 text-[9px] font-black ${z.bgClass}`}>
                          {z.badge}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* STATE-BY-STATE STOCKS FOR EVERY PRODUCT (CRITICAL FOR ADMIN & BUYER SOURCING) */}
      {viewMode === 'state-stocks' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {analytics.stateStocks.map((st) => {
              const selected = activeStateStockRow?.state === st.state;
              return (
                <button
                  key={st.state}
                  onClick={() => setSelectedStateStock(st.state)}
                  className={`ash-card p-4 text-left transition ${
                    selected ? 'border-amber-400 bg-indigo-600/20' : 'hover:border-indigo-400/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-black">{st.state}</span>
                    <span className="rounded-full bg-indigo-500/20 px-2 py-0.5 text-[10px] font-bold text-indigo-200">
                      {st.productCount} products
                    </span>
                  </div>
                  <div className="mt-2 text-2xl font-black text-amber-300">
                    {st.totalStockUnits.toLocaleString('en-IN')}{' '}
                    <span className="text-xs font-normal text-[var(--text-muted)]">units</span>
                  </div>
                  <div className="mt-1 text-[11px] text-emerald-300">
                    Inventory Value: ₹{Math.round(st.inventoryValue).toLocaleString('en-IN')}
                  </div>
                </button>
              );
            })}
          </div>

          {activeStateStockRow && (
            <div className="ash-card p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-black">
                    📦 Live Product Stocks in {activeStateStockRow.state}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    Total real inventory across all listed farmers in {activeStateStockRow.state}
                  </p>
                </div>
                <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
                  {activeStateStockRow.totalStockUnits.toLocaleString('en-IN')} units ready
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] text-[10px] uppercase text-[var(--text-muted)]">
                      <th className="py-2 pr-3">Product</th>
                      <th className="py-2 pr-3">Category</th>
                      <th className="py-2 pr-3">Farmer</th>
                      <th className="py-2 pr-3">Hub Location</th>
                      <th className="py-2 pr-3">Rate</th>
                      <th className="py-2 pr-3">Available Stock</th>
                      <th className="py-2">Total Stock Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeStateStockRow.products.map((p) => (
                      <tr key={p.id} className="border-b border-[var(--border-subtle)]/50">
                        <td className="py-3 pr-3 font-extrabold">
                          {p.emoji} {p.name}
                        </td>
                        <td className="py-3 pr-3 capitalize">{p.category}</td>
                        <td className="py-3 pr-3 font-semibold">{p.farmer}</td>
                        <td className="py-3 pr-3 text-[var(--text-muted)]">{p.location}</td>
                        <td className="py-3 pr-3">
                          ₹{p.price}/{p.unit}
                        </td>
                        <td className="py-3 pr-3 font-black text-amber-300">
                          {p.quantity.toLocaleString('en-IN')} {p.unit}
                        </td>
                        <td className="py-3 font-bold text-emerald-300">
                          ₹{Math.round(p.quantity * p.price).toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Active Shipments */}
      {viewMode === 'shipments' && (
        <div className="ash-card p-5">
          <h3 className="mb-4 text-sm font-extrabold">🚛 Cold-Chain Farm2Fork Dispatch Timeline</h3>
          <div className="space-y-4">
            {SUPPLY_NODES.map((n) => (
              <div
                key={n.id}
                className="flex items-start gap-4 rounded-xl border border-[var(--border-subtle)] bg-indigo-500/5 p-3.5"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-600/30 text-lg">
                  {n.emoji}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-extrabold">{n.name}</div>
                  <div className="text-xs text-[var(--text-muted)]">📍 {n.location}</div>
                  <div className="mt-1 text-xs text-[var(--text-secondary)]">{n.note}</div>
                </div>
                <div className="text-right">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      n.status === 'done'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : n.status === 'active'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-indigo-500/20 text-indigo-300'
                    }`}
                  >
                    {n.status.toUpperCase()}
                  </span>
                  <div className="mt-1 text-[10px] text-[var(--text-muted)]">{n.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
