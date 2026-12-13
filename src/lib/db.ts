import {
  SEED_COMMUNITY_POSTS,
  SEED_CONSULTATIONS,
  SEED_FARMS,
  SEED_MARKET_PRICES,
  SEED_NOTIFICATIONS,
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_USERS,
} from '../data/seeds';
import type {
  AIScanRecord,
  AppUser,
  CommunityPost,
  Consultation,
  Farm,
  MarketPrice,
  NotificationItem,
  Order,
  Product,
} from '../types';
import { getSupabaseClient } from './supabase';
import { maskAadhaar, sanitizeUserForClientStorage } from './security';

const DB_PREFIX = 'ash_v4_db_';

export interface TableSchemaMap {
  users: AppUser;
  farms: Farm;
  products: Product;
  orders: Order;
  market_prices: MarketPrice;
  community_posts: CommunityPost;
  notifications: NotificationItem;
  consultations: Consultation;
  ai_scans: AIScanRecord;
}

export type TableName = keyof TableSchemaMap;

const DEFAULT_SEEDS: { [K in TableName]: TableSchemaMap[K][] } = {
  users: SEED_USERS,
  farms: SEED_FARMS,
  products: SEED_PRODUCTS,
  orders: SEED_ORDERS,
  market_prices: SEED_MARKET_PRICES,
  community_posts: SEED_COMMUNITY_POSTS,
  notifications: SEED_NOTIFICATIONS,
  consultations: SEED_CONSULTATIONS,
  ai_scans: [],
};

function readLocal<K extends TableName>(table: K): TableSchemaMap[K][] {
  try {
    const raw = localStorage.getItem(DB_PREFIX + table);
    if (raw) {
      return JSON.parse(raw) as TableSchemaMap[K][];
    }
  } catch {
    // ignore parse error
  }
  const seeded = [...DEFAULT_SEEDS[table]] as TableSchemaMap[K][];
  localStorage.setItem(DB_PREFIX + table, JSON.stringify(seeded));
  return seeded;
}

function writeLocal<K extends TableName>(table: K, rows: TableSchemaMap[K][]): void {
  try {
    const safeRows =
      table === 'users'
        ? (rows as AppUser[]).map((u) => sanitizeUserForClientStorage(u))
        : rows;
    localStorage.setItem(DB_PREFIX + table, JSON.stringify(safeRows));
  } catch {
    // ignore quota errors
  }
}

const SEED_VERSION = '2026-12-11-f2f-southindia-v2';

export function initLocalDatabase(): void {
  const savedVersion = localStorage.getItem('ash_v4_seed_version');
  if (savedVersion !== SEED_VERSION) {
    (Object.keys(DEFAULT_SEEDS) as TableName[]).forEach((tbl) => {
      writeLocal(tbl, DEFAULT_SEEDS[tbl]);
    });
    localStorage.setItem('ash_v4_seed_version', SEED_VERSION);
    return;
  }

  (Object.keys(DEFAULT_SEEDS) as TableName[]).forEach((tbl) => {
    const existing = localStorage.getItem(DB_PREFIX + tbl);
    if (!existing) {
      writeLocal(tbl, DEFAULT_SEEDS[tbl]);
    }
  });
}

function mapRowFromSupabase<K extends TableName>(table: K, row: Record<string, unknown>): TableSchemaMap[K] {
  if (table === 'users') {
    return {
      ...(row as unknown as AppUser),
      farmName: (row.farm_name as string) ?? (row.farmName as string),
      landSize: (row.land_size as string) ?? (row.landSize as string),
      soilType: (row.soil_type as string) ?? (row.soilType as string),
      irrigationType: (row.irrigation_type as string) ?? (row.irrigationType as string),
      primaryCrop: (row.primary_crop as string) ?? (row.primaryCrop as string),
      farmingType: (row.farming_type as string) ?? (row.farmingType as string),
      avatarColor: (row.avatar_color as string) ?? (row.avatarColor as string) ?? '#6366f1',
      totalSales: Number(row.total_sales ?? row.totalSales ?? 0),
    } as TableSchemaMap[K];
  }
  if (table === 'products') {
    return {
      ...(row as unknown as Product),
      desc: (row.description as string) ?? (row.desc as string) ?? '',
      price: Number(row.price ?? 0),
      quantity: Number(row.quantity ?? 0),
    } as TableSchemaMap[K];
  }
  if (table === 'orders') {
    return {
      ...(row as unknown as Order),
      date: (row.order_date as string) ?? (row.date as string),
      total_amount: Number(row.total_amount ?? 0),
    } as TableSchemaMap[K];
  }
  if (table === 'market_prices') {
    return {
      ...(row as unknown as MarketPrice),
      change: Number(row.change_pct ?? row.change ?? 0),
      price: Number(row.price ?? 0),
    } as TableSchemaMap[K];
  }
  if (table === 'community_posts') {
    return {
      ...(row as unknown as CommunityPost),
      avatarColor: (row.avatar_color as string) ?? (row.avatarColor as string) ?? '#6366f1',
      time: (row.time_label as string) ?? (row.time as string) ?? 'Just now',
    } as TableSchemaMap[K];
  }
  if (table === 'notifications') {
    return {
      ...(row as unknown as NotificationItem),
      desc: (row.description as string) ?? (row.desc as string),
      time: (row.time_label as string) ?? (row.time as string) ?? 'Just now',
    } as TableSchemaMap[K];
  }
  if (table === 'consultations') {
    return {
      ...(row as unknown as Consultation),
      time: (row.time_label as string) ?? (row.time as string) ?? 'Just now',
    } as TableSchemaMap[K];
  }
  return row as unknown as TableSchemaMap[K];
}

function mapRowToSupabase<K extends TableName>(table: K, record: TableSchemaMap[K]): Record<string, unknown> {
  const r = record as unknown as Record<string, unknown>;
  if (table === 'users') {
    return {
      id: r.id,
      farmer_id: r.farmer_id ?? null,
      username: r.username,
      name: r.name,
      email: r.email,
      mobile: r.mobile ?? null,
      role: r.role,
      state: r.state ?? 'Andhra Pradesh',
      district: r.district ?? '',
      aadhaar_masked: r.aadhaar ? maskAadhaar(String(r.aadhaar)) : null,
      farm_name: r.farmName ?? null,
      company: r.company ?? null,
      land_size: r.landSize ?? null,
      soil_type: r.soilType ?? null,
      irrigation_type: r.irrigationType ?? null,
      primary_crop: r.primaryCrop ?? null,
      farming_type: r.farmingType ?? null,
      specialization: r.specialization ?? null,
      qualification: r.qualification ?? null,
      gps: r.gps ?? null,
      rating: r.rating ?? 4.9,
      avatar: r.avatar ?? 'U',
      avatar_color: r.avatarColor ?? '#6366f1',
      total_sales: r.totalSales ?? 0,
      verified: r.verified ?? true,
      is_active: r.is_active ?? true,
    };
  }
  if (table === 'products') {
    return {
      id: r.id,
      emoji: r.emoji ?? '🌾',
      name: r.name,
      category: r.category,
      variety: r.variety ?? '',
      farmer: r.farmer,
      farmer_id: r.farmer_id ?? null,
      location: r.location,
      price: r.price,
      unit: r.unit,
      quantity: r.quantity,
      min_order: r.min_order ?? 1,
      grade: r.grade ?? 'A+',
      is_organic: r.is_organic ?? true,
      description: r.desc ?? r.description ?? '',
      image: r.image ?? null,
    };
  }
  if (table === 'orders') {
    return {
      id: r.id,
      order_id: r.order_id,
      product_name: r.product_name,
      farmer: r.farmer,
      buyer: r.buyer,
      buyer_id: r.buyer_id ?? null,
      quantity: r.quantity,
      total_amount: r.total_amount,
      status: r.status,
      status_label: r.status_label ?? '',
      order_date: r.date,
      payment: r.payment,
      delivery_address: r.delivery_address ?? '',
    };
  }
  if (table === 'community_posts') {
    return {
      id: r.id,
      author: r.author,
      role: r.role,
      avatar: r.avatar,
      avatar_color: r.avatarColor ?? '#6366f1',
      time_label: r.time ?? 'Just now',
      content: r.content,
      likes: r.likes ?? 0,
      replies: r.replies ?? 0,
      tags: r.tags ?? [],
    };
  }
  if (table === 'notifications') {
    return {
      id: r.id,
      icon: r.icon,
      title: r.title,
      description: r.desc,
      time_label: r.time,
      type: r.type,
      unread: r.unread,
    };
  }
  if (table === 'ai_scans') {
    return {
      id: r.id,
      crop_name: r.cropName,
      disease_name: r.diseaseName,
      severity: r.severity,
      confidence: r.confidence,
      health_score: r.healthScore,
      affected_area: r.affectedArea,
      medicine: r.medicine,
      fertilizer: r.fertilizer,
      water_advice: r.waterAdvice,
      image_preview: r.imagePreview ?? null,
      vision_labels: r.visionLabels ?? [],
    };
  }
  return r;
}

export const db = {
  getAll<K extends TableName>(table: K): TableSchemaMap[K][] {
    return readLocal(table);
  },

  async fetchRemote<K extends TableName>(table: K): Promise<TableSchemaMap[K][]> {
    const sb = getSupabaseClient();
    if (!sb) return readLocal(table);

    try {
      const { data, error } = await sb.from(table).select('*');
      if (!error && Array.isArray(data) && data.length > 0) {
        const mapped = data.map((row) => mapRowFromSupabase(table, row as Record<string, unknown>));
        writeLocal(table, mapped);
        return mapped;
      }
    } catch {
      // Fallback to local cache
    }
    return readLocal(table);
  },

  async insert<K extends TableName>(table: K, record: TableSchemaMap[K]): Promise<TableSchemaMap[K]> {
    const current = readLocal(table);
    const updated = [record, ...current];
    writeLocal(table, updated);

    const sb = getSupabaseClient();
    if (sb) {
      try {
        await sb.from(table).upsert([mapRowToSupabase(table, record)], { onConflict: 'id' });
      } catch {
        // Offline queue tolerant
      }
    }
    return record;
  },

  async update<K extends TableName>(
    table: K,
    id: string,
    patch: Partial<TableSchemaMap[K]>
  ): Promise<TableSchemaMap[K] | null> {
    const current = readLocal(table);
    let updatedItem: TableSchemaMap[K] | null = null;
    const next = current.map((item) => {
      const rec = item as unknown as Record<string, unknown>;
      if (rec.id === id || rec.order_id === id) {
        updatedItem = { ...item, ...patch };
        return updatedItem;
      }
      return item;
    });
    writeLocal(table, next);

    const sb = getSupabaseClient();
    if (sb && updatedItem) {
      try {
        await sb.from(table).upsert([mapRowToSupabase(table, updatedItem)], { onConflict: 'id' });
      } catch {
        // ignore network errors
      }
    }
    return updatedItem;
  },

  async remove<K extends TableName>(table: K, id: string): Promise<void> {
    const current = readLocal(table);
    const next = current.filter((item) => {
      const rec = item as unknown as Record<string, unknown>;
      return rec.id !== id && rec.order_id !== id;
    });
    writeLocal(table, next);

    const sb = getSupabaseClient();
    if (sb) {
      try {
        await sb.from(table).delete().eq('id', id);
      } catch {
        // ignore
      }
    }
  },

  async pushIoTReading(sensorType: string, value: number, unit: string, status: string): Promise<void> {
    const sb = getSupabaseClient();
    if (!sb) return;
    try {
      await sb.from('iot_readings').insert({
        sensor_type: sensorType,
        value,
        unit,
        status,
      });
    } catch {
      // ignore if table not ready
    }
  },

  resetToDefaults(): void {
    (Object.keys(DEFAULT_SEEDS) as TableName[]).forEach((tbl) => {
      writeLocal(tbl, [...DEFAULT_SEEDS[tbl]]);
    });
  },

  exportSnapshot(): string {
    const tables: Record<string, unknown[]> = {};
    (Object.keys(DEFAULT_SEEDS) as TableName[]).forEach((tbl) => {
      tables[tbl] = readLocal(tbl);
    });
    return JSON.stringify(
      {
        version: '4.0.0',
        exported_at: new Date().toISOString(),
        tables,
      },
      null,
      2
    );
  },

  importSnapshot(jsonStr: string): { success: boolean; count: number; error?: string } {
    try {
      const parsed = JSON.parse(jsonStr) as { tables?: Record<string, unknown[]> };
      if (!parsed.tables) {
        return { success: false, count: 0, error: 'Invalid database backup format.' };
      }
      let count = 0;
      for (const [tbl, rows] of Object.entries(parsed.tables)) {
        if (tbl in DEFAULT_SEEDS && Array.isArray(rows)) {
          writeLocal(tbl as TableName, rows as TableSchemaMap[TableName][]);
          count++;
        }
      }
      return { success: true, count };
    } catch (e) {
      return { success: false, count: 0, error: (e as Error).message };
    }
  },

  getStats(): Record<TableName, number> {
    const stats = {} as Record<TableName, number>;
    (Object.keys(DEFAULT_SEEDS) as TableName[]).forEach((tbl) => {
      stats[tbl] = readLocal(tbl).length;
    });
    return stats;
  },
};
