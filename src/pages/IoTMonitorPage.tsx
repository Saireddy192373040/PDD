import React, { useEffect, useMemo, useState } from 'react';
import { ChartCanvas } from '../components/ChartCanvas';
import { useApp } from '../context/AppContext';
import { SEED_SENSORS } from '../data/seeds';
import { db } from '../lib/db';
import { randomBetween } from '../lib/format';
import { getSupabaseClient } from '../lib/supabase';
import type { IoTSensor } from '../types';

function getSensorStatus(s: IoTSensor): 'ok' | 'low' | 'high' {
  if (s.value < s.normal[0]) return 'low';
  if (s.value > s.normal[1]) return 'high';
  return 'ok';
}

export const IoTMonitorPage: React.FC = () => {
  const { currentUser, showToast, supabaseConnected } = useApp();
  const [sensors, setSensors] = useState<IoTSensor[]>(() => SEED_SENSORS.map((s) => ({ ...s })));
  const [pumpActive, setPumpActive] = useState(false);
  const [dispensedLiters, setDispensedLiters] = useState(1420);
  const [alertsCleared, setAlertsCleared] = useState(false);
  const [lastTick, setLastTick] = useState(() => new Date().toLocaleTimeString());

  useEffect(() => {
    const interval = setInterval(() => {
      setSensors((prev) => {
        const next = prev.map((s) => {
          const delta = (Math.random() - 0.5) * ((s.max - s.min) * 0.035);
          const val = Math.max(s.min, Math.min(s.max, s.value + delta));
          return { ...s, value: Number(val.toFixed(1)) };
        });
        const sample = next[Math.floor(Math.random() * next.length)];
        void db.pushIoTReading(sample.label, sample.value, sample.unit, getSensorStatus(sample));
        return next;
      });
      setLastTick(new Date().toLocaleTimeString());
      setAlertsCleared(false);
    }, 3500);

    const sb = getSupabaseClient();
    let channel: ReturnType<NonNullable<typeof sb>['channel']> | null = null;
    if (sb) {
      channel = sb
        .channel('iot_readings_live_v4')
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'iot_readings' }, (payload) => {
          const row = payload.new as { sensor_type?: string; value?: number };
          if (row?.sensor_type && row?.value != null) {
            setSensors((prev) =>
              prev.map((s) =>
                s.label.toLowerCase() === row.sensor_type?.toLowerCase()
                  ? { ...s, value: Number(row.value) }
                  : s
              )
            );
          }
        })
        .subscribe();
    }

    return () => {
      clearInterval(interval);
      if (sb && channel) void sb.removeChannel(channel);
    };
  }, []);

  const togglePump = () => {
    const next = !pumpActive;
    setPumpActive(next);
    if (next) {
      setDispensedLiters((d) => d + 25);
      setSensors((prev) =>
        prev.map((s) =>
          s.id === 'soil_moisture_root' ? { ...s, value: Math.min(82, Number((s.value + 4.2).toFixed(1))) } : s
        )
      );
      showToast('Drip Irrigation Pump #1 ACTIVATED at 45 L/min 💧', 'success');
    } else {
      showToast('Drip Irrigation Pump #1 STOPPED.', 'info');
    }
  };

  const exportCsv = () => {
    const rows = ['Sensor,Value,Unit,Status,Time'];
    sensors.forEach((s) => {
      rows.push(`"${s.label}",${s.value},${s.unit},${getSensorStatus(s)},${new Date().toISOString()}`);
    });
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `iot-sensors-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Sensor telemetry exported to CSV! 📥', 'success');
  };

  const alerts = sensors.filter((s) => getSensorStatus(s) !== 'ok');

  const tempChartCfg = useMemo(() => {
    const labels = Array.from({ length: 12 }, (_, i) => `${(11 - i) * 2}h ago`);
    return {
      type: 'line' as const,
      data: {
        labels,
        datasets: [
          {
            label: 'Temp (°C)',
            data: labels.map(() => Number(randomBetween(24, 34).toFixed(1))),
            borderColor: '#f59e0b',
            backgroundColor: 'rgba(245, 158, 11, 0.12)',
            fill: true,
            tension: 0.4,
          },
          {
            label: 'Humidity (%)',
            data: labels.map(() => Number(randomBetween(52, 82).toFixed(1))),
            borderColor: '#6366f1',
            backgroundColor: 'rgba(99, 102, 241, 0.12)',
            fill: true,
            tension: 0.4,
          },
        ],
      },
    };
  }, []);

  const soilChartCfg = useMemo(() => {
    const labels = Array.from({ length: 12 }, (_, i) => `${(11 - i) * 2}h ago`);
    return {
      type: 'line' as const,
      data: {
        labels,
        datasets: [
          {
            label: 'Soil Moisture (%)',
            data: labels.map(() => Number(randomBetween(40, 72).toFixed(1))),
            borderColor: '#10b981',
            backgroundColor: 'rgba(16, 185, 129, 0.12)',
            fill: true,
            tension: 0.4,
          },
          {
            label: 'Soil pH',
            data: labels.map(() => Number(randomBetween(6.2, 7.1).toFixed(1))),
            borderColor: '#818cf8',
            tension: 0.4,
            yAxisID: 'y1',
          },
        ],
      },
      options: {
        scales: {
          y1: { position: 'right' as const, suggestedMin: 5, suggestedMax: 9, grid: { display: false } },
        },
      },
    };
  }, []);

  return (
    <div className="space-y-6">
      {/* Top Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-full border border-indigo-400/35 bg-indigo-500/15 px-3.5 py-1.5 text-xs font-bold text-indigo-200">
            <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse-glow" />
            {supabaseConnected ? 'LIVE — Supabase Realtime' : 'LIVE — 3.5s Telemetry Stream'}
          </div>
          <span className="text-xs text-[var(--text-muted)]">
            Gateway: <strong className="text-[var(--text-primary)]">LoRaWAN-GW-AP01 (865 MHz)</strong> · Farm:{' '}
            <strong className="text-[var(--accent-saffron-light)]">
              {currentUser?.farmName || 'Reddy Precision Estate'}
            </strong>
          </span>
        </div>

        <div className="flex gap-2">
          <button onClick={exportCsv} className="ash-btn-ghost px-3.5 py-1.5 text-xs">
            📥 Export CSV
          </button>
          <button
            onClick={() => {
              setAlertsCleared(true);
              showToast('Alerts acknowledged', 'info');
            }}
            className="rounded-xl border border-amber-400/30 bg-amber-500/10 px-3.5 py-1.5 text-xs font-bold text-amber-300"
          >
            🔕 Clear Alerts
          </button>
        </div>
      </div>

      {/* Smart Irrigation Pump Controller */}
      <div className="ash-card-accent flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex items-center gap-4">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-amber-500 text-2xl shadow-lg ${
              pumpActive ? 'animate-pulse' : ''
            }`}
          >
            💧
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-black">Smart Drip Irrigation Controller</h3>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                  pumpActive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-indigo-500/20 text-indigo-200'
                }`}
              >
                {pumpActive ? 'RUNNING (45 L/min)' : 'STANDBY'}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Mode: <strong className="text-[var(--accent-saffron-light)]">Automated Smart Mode</strong> (Triggers when Soil Moisture &lt; 40%)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <div className="text-right">
            <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Flow Rate</div>
            <div className="text-sm font-black">{pumpActive ? '45 L/min' : '0 L/min'}</div>
          </div>
          <div className="text-right">
            <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Today Dispensed</div>
            <div className="text-sm font-black text-[var(--accent-saffron-light)]">{dispensedLiters.toLocaleString()} L</div>
          </div>
          <button
            onClick={togglePump}
            className={pumpActive ? 'ash-btn-saffron px-5 py-2.5 text-xs' : 'ash-btn-primary px-5 py-2.5 text-xs'}
          >
            {pumpActive ? '⏹ Stop Water Pump' : '⚡ Start Water Pump'}
          </button>
        </div>
      </div>

      {/* Alert Banner */}
      {!alertsCleared && (
        <div
          className={`ash-card flex items-center gap-3 px-4 py-3 text-xs font-bold ${
            alerts.length > 0 ? 'border-amber-400/50 text-amber-300' : 'border-emerald-400/35 text-emerald-300'
          }`}
        >
          {alerts.length > 0
            ? `⚠️ Active Threshold Notice: ${alerts[0].emoji} ${alerts[0].label} is ${alerts[0].value}${alerts[0].unit} (${getSensorStatus(alerts[0]).toUpperCase()})`
            : '✅ All 10 IoT Sensors Calibrated & Normal · LoRaWAN RSSI -72 dBm'}
        </div>
      )}

      {/* 10 Sensor Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {sensors.map((s) => {
          const status = getSensorStatus(s);
          const pct = Math.max(0, Math.min(100, ((s.value - s.min) / (s.max - s.min)) * 100));
          return (
            <div key={s.id} className="ash-card p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-2xl">{s.emoji}</span>
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    status === 'ok' ? 'bg-emerald-400' : status === 'high' ? 'bg-rose-400' : 'bg-amber-400'
                  }`}
                />
              </div>
              <div className="text-xl font-black text-[var(--text-primary)]">
                {s.value}
                <span className="ml-1 text-xs font-normal text-[var(--text-muted)]">{s.unit}</span>
              </div>
              <div className="mt-1 line-clamp-2 text-[11px] font-semibold text-[var(--text-secondary)]">
                {s.label}
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-black/30">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    status === 'high'
                      ? 'bg-rose-400'
                      : status === 'low'
                        ? 'bg-amber-400'
                        : 'bg-gradient-to-r from-indigo-500 to-amber-400'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="ash-card p-5">
          <h3 className="mb-3 text-sm font-extrabold">🌡️ Temperature & Humidity (24h)</h3>
          <ChartCanvas config={tempChartCfg} height={210} />
        </div>
        <div className="ash-card p-5">
          <h3 className="mb-3 text-sm font-extrabold">🌱 Soil Moisture & pH Trend</h3>
          <ChartCanvas config={soilChartCfg} height={210} />
        </div>
      </div>

      {/* Readings Table */}
      <div className="ash-card p-5">
        <h3 className="mb-4 text-sm font-extrabold">📊 Live Sensor Readings</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[10px] uppercase text-[var(--text-muted)]">
                <th className="py-2 pr-3">Sensor</th>
                <th className="py-2 pr-3">Current Value</th>
                <th className="py-2 pr-3">Normal Min</th>
                <th className="py-2 pr-3">Normal Max</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2">Last Update</th>
              </tr>
            </thead>
            <tbody>
              {sensors.map((s) => {
                const st = getSensorStatus(s);
                return (
                  <tr key={s.id} className="border-b border-[var(--border-subtle)]/50">
                    <td className="py-2.5 pr-3 font-semibold">{s.emoji} {s.label}</td>
                    <td className="py-2.5 pr-3 font-extrabold">{s.value} {s.unit}</td>
                    <td className="py-2.5 pr-3 text-[var(--text-muted)]">{s.normal[0]} {s.unit}</td>
                    <td className="py-2.5 pr-3 text-[var(--text-muted)]">{s.normal[1]} {s.unit}</td>
                    <td className="py-2.5 pr-3 font-bold">
                      {st === 'ok' ? (
                        <span className="text-emerald-400">✅ Normal</span>
                      ) : st === 'high' ? (
                        <span className="text-rose-400">🔴 High</span>
                      ) : (
                        <span className="text-amber-400">🟡 Low</span>
                      )}
                    </td>
                    <td className="font-mono-code py-2.5 text-[11px] text-[var(--text-muted)]">{lastTick}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
