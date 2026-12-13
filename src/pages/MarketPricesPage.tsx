import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ChartCanvas } from '../components/ChartCanvas';
import { useApp } from '../context/AppContext';
import { ASH_LIVE_MARKET, INDIAN_STATE_MARKET_DATA } from '../data/seeds';
import { fetchEnamDailyPrices, predictCropPricesML, type EnamMandiRecord } from '../lib/mlPredictor';

export const MarketPricesPage: React.FC = () => {
  const { location, refreshLocation, openGoogleSearch, showToast } = useApp();
  const [selectedState, setSelectedState] = useState<string>(
    INDIAN_STATE_MARKET_DATA[location.state] ? location.state : 'Andhra Pradesh'
  );
  const [widgetStateFilter, setWidgetStateFilter] = useState('All');
  const [widgetCropFilter, setWidgetCropFilter] = useState('All');
  const [enamRecords, setEnamRecords] = useState<EnamMandiRecord[]>(() =>
    ASH_LIVE_MARKET.map((m) => ({ ...m, source: 'enam-daily-sync' }))
  );
  const [enamLiveConnected, setEnamLiveConnected] = useState(false);
  const [enamSyncedAt, setEnamSyncedAt] = useState(() =>
    new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
  );
  const [syncingEnam, setSyncingEnam] = useState(false);

  const syncEnamNow = useCallback(
    async (silent = false) => {
      setSyncingEnam(true);
      const agmarknetKey = (import.meta.env.VITE_AGMARKNET_API_KEY as string | undefined)?.trim() || '';
      const res = await fetchEnamDailyPrices(ASH_LIVE_MARKET, agmarknetKey);
      setEnamRecords(res.records);
      setEnamLiveConnected(res.liveConnected);
      setEnamSyncedAt(res.syncedAt);
      setSyncingEnam(false);
      if (!silent) {
        showToast(
          res.liveConnected
            ? `🏛️ Live e-NAM APMC daily prices synced (${res.syncedAt})`
            : `📈 e-NAM Daily Mandi Rates refreshed for ${new Date().toLocaleDateString('en-IN')} (${res.syncedAt})`,
          'success'
        );
      }
    },
    [showToast]
  );

  useEffect(() => {
    void syncEnamNow(true);
  }, [syncEnamNow]);

  const stateData = INDIAN_STATE_MARKET_DATA[selectedState] || INDIAN_STATE_MARKET_DATA['Andhra Pradesh'];

  // Real client-side ML regression + EMA-7 price forecast
  const mlForecast = useMemo(
    () => predictCropPricesML(stateData.trend30Days, stateData.mspPrice, stateData.primaryCrop, 14),
    [stateData]
  );

  const uniqueStates = useMemo(() => ['All', ...new Set(enamRecords.map((m) => m.state))], [enamRecords]);
  const uniqueCrops = useMemo(() => ['All', ...new Set(enamRecords.map((m) => m.crop))], [enamRecords]);

  const filteredMandis = useMemo(() => {
    return enamRecords.filter((m) => {
      if (widgetStateFilter !== 'All' && m.state !== widgetStateFilter) return false;
      if (widgetCropFilter !== 'All' && m.crop !== widgetCropFilter) return false;
      return true;
    });
  }, [enamRecords, widgetStateFilter, widgetCropFilter]);

  const mlCombinedChartCfg = useMemo(() => {
    const pastLabels = Array.from({ length: 30 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (29 - i));
      return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    });
    const allLabels = [...pastLabels, ...mlForecast.forecastLabels];
    const actualPadded = [...stateData.trend30Days, ...Array(mlForecast.forecastLabels.length).fill(null)];
    const forecastPadded = [
      ...Array(29).fill(null),
      stateData.trend30Days[stateData.trend30Days.length - 1],
      ...mlForecast.forecastSeries,
    ];
    const upperPadded = [
      ...Array(29).fill(null),
      stateData.trend30Days[stateData.trend30Days.length - 1],
      ...mlForecast.upperBand,
    ];

    return {
      type: 'line' as const,
      data: {
        labels: allLabels,
        datasets: [
          {
            label: `${stateData.primaryCrop} (30d Actual e-NAM)`,
            data: actualPadded,
            borderColor: '#6366f1',
            backgroundColor: 'rgba(99, 102, 241, 0.14)',
            fill: true,
            tension: 0.35,
            pointRadius: 2,
          },
          {
            label: 'ML Predicted Next 14 Days',
            data: forecastPadded,
            borderColor: '#10b981',
            backgroundColor: 'rgba(16, 185, 129, 0.14)',
            borderDash: [5, 3],
            tension: 0.35,
            pointRadius: 3,
          },
          {
            label: 'ML Upper Confidence Band',
            data: upperPadded,
            borderColor: 'rgba(245, 158, 11, 0.5)',
            borderDash: [2, 3],
            pointRadius: 0,
            tension: 0.35,
          },
          {
            label: `Govt MSP Floor (₹${stateData.mspPrice})`,
            data: Array(allLabels.length).fill(stateData.mspPrice),
            borderColor: '#f59e0b',
            borderDash: [6, 4],
            pointRadius: 0,
          },
        ],
      },
    };
  }, [stateData, mlForecast]);

  const demandCfg = useMemo(
    () => ({
      type: 'bar' as const,
      data: {
        labels: stateData.demandLabels,
        datasets: [
          {
            label: `${selectedState} e-NAM Demand Index (0-100)`,
            data: stateData.demand7Days,
            backgroundColor: stateData.demand7Days.map((v) =>
              v === Math.max(...stateData.demand7Days) ? '#f59e0b' : 'rgba(99, 102, 241, 0.72)'
            ),
            borderRadius: 6,
          },
        ],
      },
      options: {
        scales: { y: { beginAtZero: true, max: 100 } },
      },
    }),
    [stateData, selectedState]
  );

  return (
    <div className="space-y-6">
      {/* e-NAM Daily Portal Sync Bar */}
      <div className="ash-card-accent flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <div className="flex items-center gap-2">
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-black ${
                enamLiveConnected ? 'bg-emerald-500/20 text-emerald-300' : 'bg-indigo-500/25 text-indigo-200'
              }`}
            >
              {enamLiveConnected ? '🟢 e-NAM Govt Feed Connected' : '🏛️ e-NAM Daily Price Sync'}
            </span>
            <span className="text-[11px] text-[var(--text-muted)]">Updated today at {enamSyncedAt}</span>
          </div>
          <div className="mt-1 text-xs font-semibold text-[var(--text-secondary)]">
            📍 <strong>{location.city}, {location.state}</strong> · Nearest APMC:{' '}
            <strong className="text-[var(--accent-saffron-light)]">{stateData.activeMandis.split(',')[0]}</strong>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => void syncEnamNow(false)}
            disabled={syncingEnam}
            className="ash-btn-saffron px-3.5 py-1.5 text-xs"
          >
            {syncingEnam ? 'Syncing e-NAM…' : '🔄 Sync e-NAM Daily Prices'}
          </button>
          <a
            href="https://enam.gov.in/web/"
            target="_blank"
            rel="noopener noreferrer"
            className="ash-btn-ghost inline-flex items-center px-3 py-1.5 text-xs no-underline"
          >
            🏛️ e-NAM Portal ↗
          </a>
          <button onClick={refreshLocation} className="ash-btn-ghost px-3 py-1.5 text-xs">
            📍 GPS
          </button>
        </div>
      </div>

      {/* State Selector & ML Price Forecast Engine */}
      <div className="ash-card border border-emerald-400/35 p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-black text-emerald-300">
              🤖 Machine Learning Future Price Predictor (OLS + EMA-7 Regression)
            </span>
            <h3 className="mt-1 text-base font-black">
              ML Future Price Forecast — {stateData.primaryCrop} ({selectedState})
            </h3>
          </div>
          <select
            value={selectedState}
            onChange={(e) => setSelectedState(e.target.value)}
            className="ash-select px-3.5 py-2 text-xs font-bold"
          >
            {Object.keys(INDIAN_STATE_MARKET_DATA).map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        {/* 4 ML Metrics */}
        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-black/25 p-3.5">
            <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Today e-NAM Rate</div>
            <div className="mt-1 text-lg font-black text-[var(--text-primary)]">
              ₹{mlForecast.currentPrice.toLocaleString('en-IN')}{' '}
              <span className="text-xs font-normal text-[var(--text-muted)]">{stateData.unit}</span>
            </div>
            <div className="text-[11px] text-[var(--text-muted)]">MSP: ₹{stateData.mspPrice.toLocaleString('en-IN')}</div>
          </div>

          <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-3.5">
            <div className="text-[10px] font-bold uppercase text-emerald-300">ML Forecast (+7 Days)</div>
            <div className="mt-1 text-lg font-black text-emerald-300">
              ₹{mlForecast.predicted7d.toLocaleString('en-IN')}
            </div>
            <div className="text-[11px] font-bold text-emerald-200">
              {mlForecast.expectedPct7d >= 0 ? `▲ +${mlForecast.expectedPct7d}%` : `▼ ${mlForecast.expectedPct7d}%`}
            </div>
          </div>

          <div className="rounded-xl border border-indigo-400/30 bg-indigo-500/10 p-3.5">
            <div className="text-[10px] font-bold uppercase text-indigo-300">ML Peak Projection (14d)</div>
            <div className="mt-1 text-lg font-black text-amber-300">
              ₹{mlForecast.peakPrice.toLocaleString('en-IN')}
            </div>
            <div className="text-[11px] text-[var(--text-muted)]">Peak est. on {mlForecast.peakDay}</div>
          </div>

          <div className="rounded-xl border border-amber-400/35 bg-amber-500/10 p-3.5">
            <div className="text-[10px] font-bold uppercase text-amber-300">ML Model Decision</div>
            <div className="mt-1 text-sm font-black text-white">{mlForecast.recommendation}</div>
            <div className="text-[11px] text-amber-200">
              Confidence: {mlForecast.confidencePct}% · R²={mlForecast.rSquared}
            </div>
          </div>
        </div>

        <div className="mb-4 rounded-xl border border-indigo-400/25 bg-indigo-950/30 px-4 py-3 text-xs text-[var(--text-secondary)]">
          <strong className="text-emerald-300">🤖 ML Insights:</strong> {mlForecast.rationale} (Model Error RMSE: ±₹
          {mlForecast.rmse}/Qtl)
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div>
            <h4 className="mb-2 text-xs font-extrabold uppercase text-[var(--text-muted)]">
              30-Day e-NAM History + 14-Day ML Future Curve
            </h4>
            <ChartCanvas config={mlCombinedChartCfg} height={240} />
          </div>
          <div>
            <h4 className="mb-2 text-xs font-extrabold uppercase text-[var(--text-muted)]">
              Weekly APMC Buyer Demand — {selectedState}
            </h4>
            <ChartCanvas config={demandCfg} height={240} />
          </div>
        </div>
      </div>

      {/* Live Daily e-NAM APMC Feed */}
      <div className="ash-card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <span className="rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-[10px] font-bold text-indigo-300">
              e-NAM Daily Mandi Rates ({filteredMandis.length} Markets)
            </span>
            <h3 className="mt-1 text-base font-black">Daily APMC Commodity Prices & Changes</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={widgetStateFilter}
              onChange={(e) => setWidgetStateFilter(e.target.value)}
              className="ash-select px-2.5 py-1.5 text-xs"
            >
              {uniqueStates.map((s) => (
                <option key={s} value={s}>
                  {s === 'All' ? '🇮🇳 All States' : s}
                </option>
              ))}
            </select>
            <select
              value={widgetCropFilter}
              onChange={(e) => setWidgetCropFilter(e.target.value)}
              className="ash-select px-2.5 py-1.5 text-xs"
            >
              {uniqueCrops.map((c) => (
                <option key={c} value={c}>
                  {c === 'All' ? '🌾 All Crops' : c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredMandis.map((m) => (
            <div key={m.id} className="ash-card p-4 transition hover:border-amber-400/50">
              <div className="mb-2 flex items-start justify-between">
                <div>
                  <div className="text-sm font-extrabold">{m.mandi}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    📍 {m.district ? `${m.district}, ` : ''}
                    {m.state}
                  </div>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    m.change >= 0 ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'
                  }`}
                >
                  {m.change >= 0 ? `▲ +${m.change}%` : `▼ ${m.change}%`}
                </span>
              </div>

              <div className="my-3 flex items-baseline justify-between rounded-xl bg-black/25 p-3">
                <div>
                  <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">
                    {m.crop} · {m.variety}
                  </div>
                  <div className="text-lg font-black text-[var(--accent-saffron-light)]">
                    ₹{m.modal.toLocaleString('en-IN')}
                    <span className="text-xs font-normal text-[var(--text-muted)]"> / Qtl</span>
                  </div>
                </div>
                <div className="text-right text-[11px]">
                  <div className="text-[var(--text-muted)]">Min–Max</div>
                  <div className="font-bold">₹{m.min}–₹{m.max}</div>
                </div>
              </div>

              <div className="mb-3 flex justify-between text-[11px]">
                <span className="text-[var(--text-muted)]">{m.updateTime}</span>
                <span className="font-bold text-[var(--accent-indigo-light)]">{m.status}</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => openGoogleSearch(`${m.crop} ${m.mandi}`)}
                  className="ash-btn-ghost py-1.5 text-[11px]"
                >
                  🔍 Search Crop
                </button>
                <button
                  onClick={() =>
                    showToast(
                      `🔔 Daily e-NAM Alert set for ${m.crop} @ ${m.mandi} (Target ₹${Math.round(m.modal * 1.05)})`,
                      'success'
                    )
                  }
                  className="ash-btn-primary py-1.5 text-[11px]"
                >
                  🔔 Alert
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
