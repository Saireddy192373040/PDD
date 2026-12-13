import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { db, type TableName } from '../lib/db';
import { capitalize, genId, getUserInitials } from '../lib/format';
import { clearSupabaseRuntimeConfig, getSupabaseConfig, saveSupabaseRuntimeConfig } from '../lib/supabase';
import type { CommunityPost, NotificationItem } from '../types';

// ── COMMUNITY PAGE ──
export const CommunityPage: React.FC = () => {
  const { currentUser, showToast } = useApp();
  const [posts, setPosts] = useState<CommunityPost[]>(() => db.getAll('community_posts'));
  const [newPost, setNewPost] = useState('');
  const [tagFilter, setTagFilter] = useState<string | null>(null);

  const handlePublish = async () => {
    if (!newPost.trim()) {
      showToast('Write something to post!', 'error');
      return;
    }
    const post: CommunityPost = {
      id: genId('cp'),
      author: currentUser?.name || 'Farmer',
      role: capitalize(currentUser?.role || 'farmer'),
      avatar: getUserInitials(currentUser?.name || 'U'),
      avatarColor: currentUser?.avatarColor || '#6366f1',
      time: 'Just now',
      content: newPost.trim(),
      likes: 0,
      replies: 0,
      tags: ['community'],
    };
    await db.insert('community_posts', post);
    setPosts(db.getAll('community_posts'));
    setNewPost('');
    showToast('Post published to Kisan Chaupal! 🌾', 'success');
  };

  const handleLike = async (post: CommunityPost) => {
    await db.update('community_posts', post.id, { likes: post.likes + 1 });
    setPosts(db.getAll('community_posts'));
  };

  const visiblePosts = tagFilter
    ? posts.filter((p) => p.tags.some((t) => t.toLowerCase().includes(tagFilter.toLowerCase())))
    : posts;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        {/* New Post */}
        <div className="ash-card p-5">
          <div className="flex gap-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-black text-white"
              style={{ background: currentUser?.avatarColor || '#6366f1' }}
            >
              {getUserInitials(currentUser?.name || 'U')}
            </div>
            <div className="flex-1">
              <textarea
                rows={3}
                value={newPost}
                onChange={(e) => setNewPost(e.target.value)}
                placeholder="Share your farming experience, ask an expert, or post an update…"
                className="ash-input w-full p-3 text-xs"
              />
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <button onClick={handlePublish} className="ash-btn-primary px-5 py-2 text-xs">
                  Post →
                </button>
                <button onClick={() => showToast('Expert tagged for review!', 'info')} className="ash-btn-ghost px-3 py-2 text-xs">
                  🏷️ Tag Expert
                </button>
              </div>
            </div>
          </div>
        </div>

        {tagFilter && (
          <div className="flex items-center justify-between rounded-xl border border-indigo-400/30 bg-indigo-500/10 px-4 py-2 text-xs">
            <span>Filtering topic: <strong>#{tagFilter}</strong></span>
            <button onClick={() => setTagFilter(null)} className="font-bold text-[var(--accent-saffron-light)]">
              Clear Filter ✕
            </button>
          </div>
        )}

        {/* Posts Feed */}
        {visiblePosts.map((p) => (
          <div key={p.id} className="ash-card p-5">
            <div className="mb-3 flex items-center gap-3">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-full text-xs font-black text-white"
                style={{ background: p.avatarColor || '#6366f1' }}
              >
                {p.avatar}
              </div>
              <div className="flex-1">
                <div className="text-sm font-extrabold">
                  {p.author}{' '}
                  <span className="ml-1 rounded-full bg-indigo-500/15 px-2 py-0.5 text-[10px] font-bold text-indigo-300">
                    {p.role}
                  </span>
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">{p.time}</div>
              </div>
            </div>
            <p className="mb-3 text-xs leading-relaxed text-[var(--text-secondary)]">{p.content}</p>
            <div className="mb-3 flex flex-wrap gap-1.5">
              {p.tags.map((tag) => (
                <span key={tag} className="rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-[10px] font-bold text-indigo-300">
                  #{tag}
                </span>
              ))}
            </div>
            <div className="flex gap-4 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-muted)]">
              <button onClick={() => handleLike(p)} className="font-bold hover:text-[var(--accent-saffron-light)]">
                👍 {p.likes}
              </button>
              <button onClick={() => showToast(`${p.replies} replies in thread`, 'info')} className="hover:text-[var(--text-primary)]">
                💬 {p.replies} Replies
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Right Sidebar */}
      <div className="space-y-4">
        <div className="ash-card-accent p-5">
          <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-[var(--accent-saffron-light)]">
            🔬 Expert of the Day
          </h3>
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-amber-500 text-sm font-black text-white">
              SP
            </div>
            <div>
              <div className="text-sm font-extrabold">Dr. Suresh Patel</div>
              <div className="text-[11px] text-[var(--text-muted)]">PhD Agriculture · IARI, New Delhi</div>
              <div className="text-[11px] font-bold text-[var(--accent-saffron-light)]">⭐ 4.95 · 342 consultations</div>
            </div>
          </div>
          <p className="mb-3 text-xs text-[var(--text-secondary)]">
            Specialist in Soil Science, Crop Pathology & Organic Farming.
          </p>
          <button onClick={() => showToast('Consultation request sent to Dr. Patel!', 'success')} className="ash-btn-primary w-full py-2 text-xs">
            💬 Consult Now
          </button>
        </div>

        <div className="ash-card p-5">
          <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
            📹 Training Videos
          </h3>
          <div className="space-y-2.5">
            {[
              { title: 'Drip Irrigation Setup Guide', duration: '12:34', views: '8.4K' },
              { title: 'Organic Pest Management', duration: '18:22', views: '12.1K' },
              { title: 'Soil pH Testing & Correction', duration: '9:45', views: '6.2K' },
              { title: 'Using AI Crop Scanner', duration: '5:18', views: '24.8K' },
            ].map((v) => (
              <button
                key={v.title}
                onClick={() => showToast(`Playing: ${v.title}`, 'info')}
                className="flex w-full items-center gap-3 rounded-xl bg-indigo-500/5 p-2 text-left hover:bg-indigo-500/15"
              >
                <span className="flex h-8 w-10 items-center justify-center rounded-lg bg-black/40 text-sm">▶️</span>
                <div>
                  <div className="text-xs font-bold">{v.title}</div>
                  <div className="text-[10px] text-[var(--text-muted)]">{v.duration} · {v.views} views</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="ash-card p-5">
          <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
            🏷️ Trending Topics
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {['tomato', 'paddy', 'earlyBlight', 'PM-Kisan', 'IoT', 'AI', 'nutrition'].map((tag) => (
              <button
                key={tag}
                onClick={() => setTagFilter(tag)}
                className="rounded-full border border-[var(--border-subtle)] bg-indigo-500/10 px-3 py-1 text-[11px] font-bold text-indigo-300 hover:bg-indigo-500/20"
              >
                #{tag}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ── DATABASE STUDIO PAGE (WITH SUPABASE CREDENTIALS CONNECTOR) ──
export const DatabaseStudioPage: React.FC = () => {
  const { showToast, supabaseConnected, refreshSupabaseStatus } = useApp();
  const [activeTable, setActiveTable] = useState<TableName>('products');
  const [searchQuery, setSearchQuery] = useState('');
  const [stats, setStats] = useState(() => db.getStats());

  const initialCfg = getSupabaseConfig();
  const defaultSbUrl =
    (import.meta.env.VITE_DEFAULT_SUPABASE_URL as string | undefined)?.trim() ||
    'https://wfdnopywcyaxunbjnwah.supabase.co';
  const [sbUrl, setSbUrl] = useState(initialCfg.url || defaultSbUrl);
  const [sbAnon, setSbAnon] = useState(initialCfg.anonKey);

  const records = db.getAll(activeTable) as unknown as Record<string, unknown>[];
  const visibleKeys = records[0]
    ? Object.keys(records[0])
        .filter((k) => k !== 'image' && k !== 'desc' && k !== 'content' && k !== 'imagePreview')
        .slice(0, 6)
    : [];

  const filteredRows = records.filter((row) =>
    !searchQuery.trim() ? true : JSON.stringify(row).toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSaveSupabase = async () => {
    if (!sbUrl.startsWith('https://') || sbAnon.length < 20) {
      showToast('Enter a valid Supabase Project URL (https://...) and Anon Key', 'error');
      return;
    }
    saveSupabaseRuntimeConfig(sbUrl, sbAnon);
    refreshSupabaseStatus();
    await db.fetchRemote(activeTable);
    setStats(db.getStats());
    showToast('✅ Connected to your Supabase project! Syncing tables…', 'success');
  };

  const handleDisconnectSupabase = () => {
    clearSupabaseRuntimeConfig();
    setSbUrl('');
    setSbAnon('');
    refreshSupabaseStatus();
    showToast('Switched to Offline Cache mode', 'info');
  };

  const handleExport = () => {
    const json = db.exportSnapshot();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Farm2Fork_Backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Database snapshot exported! 📥', 'success');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const res = db.importSnapshot(String(ev.target?.result || ''));
      if (res.success) {
        setStats(db.getStats());
        showToast(`Restored ${res.count} tables from backup! 📤`, 'success');
      } else {
        showToast(res.error || 'Import failed', 'error');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      {/* Supabase Connection Manager */}
      <div className="ash-card-accent space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl">🗄️</span>
              <h2 className="text-lg font-black">Farm2Fork Database Studio</h2>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                  supabaseConnected ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                }`}
              >
                {supabaseConnected ? 'PostgreSQL Connected' : 'Local Cache Mode'}
              </span>
            </div>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Connect your new Supabase project URL & Anon Key below (or set <code className="font-mono-code">VITE_SUPABASE_URL</code> & <code className="font-mono-code">VITE_SUPABASE_ANON_KEY</code> in <code className="font-mono-code">.env</code>).
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button onClick={handleExport} className="ash-btn-primary px-3.5 py-2 text-xs">
              📥 Export JSON
            </button>
            <label className="ash-btn-ghost cursor-pointer px-3.5 py-2 text-xs">
              📤 Import JSON
              <input type="file" accept=".json" onChange={handleImport} className="hidden" />
            </label>
            <button
              onClick={() => {
                db.resetToDefaults();
                setStats(db.getStats());
                showToast('Canonical seeds restored! 🌱', 'success');
              }}
              className="ash-btn-ghost px-3.5 py-2 text-xs"
            >
              🔄 Reset Seeds
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <input
            type="text"
            placeholder="Supabase URL (https://xxxx.supabase.co)"
            value={sbUrl}
            onChange={(e) => setSbUrl(e.target.value)}
            className="ash-input px-3 py-2 text-xs"
          />
          <input
            type="password"
            placeholder="Supabase Anon / Public Key (eyJ...)"
            value={sbAnon}
            onChange={(e) => setSbAnon(e.target.value)}
            className="ash-input px-3 py-2 text-xs"
          />
          <div className="flex gap-2">
            <button onClick={handleSaveSupabase} className="ash-btn-saffron flex-1 py-2 text-xs">
              ⚡ Connect Supabase
            </button>
            {supabaseConnected && (
              <button onClick={handleDisconnectSupabase} className="ash-btn-ghost px-3 py-2 text-xs">
                Disconnect
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Table Selector Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {(
          [
            { key: 'users', label: 'Users & Farmers', icon: '👥' },
            { key: 'farms', label: 'Farms & Land', icon: '🌾' },
            { key: 'products', label: 'Produce Catalog', icon: '🌽' },
            { key: 'orders', label: 'Trade Orders', icon: '📦' },
            { key: 'market_prices', label: 'APMC Rates', icon: '📈' },
            { key: 'community_posts', label: 'Community', icon: '💬' },
          ] as { key: TableName; label: string; icon: string }[]
        ).map((item) => (
          <button
            key={item.key}
            onClick={() => setActiveTable(item.key)}
            className={`ash-card p-4 text-left transition ${
              activeTable === item.key ? 'border-amber-400/70 bg-indigo-500/20' : 'hover:border-indigo-400/40'
            }`}
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xl">{item.icon}</span>
              <span className="text-lg font-black">{stats[item.key] || 0}</span>
            </div>
            <div className="text-xs font-extrabold">{item.label}</div>
            <div className="font-mono-code text-[10px] text-[var(--text-muted)]">public.{item.key}</div>
          </button>
        ))}
      </div>

      {/* Live Table Browser */}
      <div className="ash-card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-black">
              📋 Table: <span className="font-mono-code text-[var(--accent-saffron-light)]">public.{activeTable}</span>
            </h3>
            <p className="text-[11px] text-[var(--text-muted)]">
              SQL Schema & Seed scripts ready at <code className="font-mono-code">supabase/schema.sql</code> & <code className="font-mono-code">supabase/seed.sql</code>
            </p>
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter rows…"
            className="ash-input px-3 py-1.5 text-xs"
          />
        </div>

        <div className="overflow-x-auto">
          {filteredRows.length === 0 ? (
            <div className="py-10 text-center text-xs text-[var(--text-muted)]">No records found.</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[10px] uppercase text-[var(--accent-saffron-light)]">
                  {visibleKeys.map((k) => (
                    <th key={k} className="font-mono-code py-2 pr-3">{k}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((row, idx) => (
                  <tr key={String(row.id || idx)} className="border-b border-[var(--border-subtle)]/50">
                    {visibleKeys.map((k) => {
                      const val = row[k];
                      const display =
                        typeof val === 'boolean'
                          ? val
                            ? '✅ Yes'
                            : '❌ No'
                          : typeof val === 'object' && val !== null
                            ? JSON.stringify(val)
                            : String(val ?? '—');
                      return (
                        <td key={k} className="max-w-[200px] truncate py-2.5 pr-3">
                          {display}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

// ── NOTIFICATIONS PAGE ──
export const NotificationsPage: React.FC = () => {
  const { showToast, setUnreadNotifsCount } = useApp();
  const [notifs, setNotifs] = useState<NotificationItem[]>(() => db.getAll('notifications'));
  const [filter, setFilter] = useState('all');

  const markAllRead = async () => {
    for (const n of notifs) {
      if (n.unread) await db.update('notifications', n.id, { unread: false });
    }
    const updated = db.getAll('notifications');
    setNotifs(updated);
    setUnreadNotifsCount(0);
    showToast('All notifications marked as read ✓', 'success');
  };

  const filtered = filter === 'all' ? notifs : notifs.filter((n) => n.type === filter);

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: 'All' },
            { id: 'ai', label: 'AI Alerts' },
            { id: 'order', label: 'Orders' },
            { id: 'weather', label: 'Weather' },
            { id: 'payment', label: 'Payments' },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                filter === f.id ? 'ash-btn-primary' : 'ash-btn-ghost'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <button onClick={markAllRead} className="text-xs font-bold text-[var(--accent-saffron-light)]">
          Mark all read ✓
        </button>
      </div>

      <div className="space-y-2.5">
        {filtered.map((n) => (
          <div key={n.id} className="ash-card flex items-start gap-3.5 p-4">
            <span className="text-2xl">{n.icon}</span>
            <div className="flex-1">
              <div className="text-sm font-extrabold">{n.title}</div>
              <div className="text-xs text-[var(--text-muted)]">{n.desc}</div>
              <div className="mt-1 text-[10px] font-semibold text-[var(--accent-indigo-light)]">{n.time}</div>
            </div>
            {n.unread && <span className="mt-1.5 h-2.5 w-2.5 rounded-full bg-amber-400" />}
          </div>
        ))}
      </div>
    </div>
  );
};
