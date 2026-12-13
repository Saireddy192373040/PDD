-- ============================================================
-- Farm2Fork — Complete Supabase PostgreSQL Schema
-- Run this in your Supabase Dashboard -> SQL Editor
-- ============================================================

-- 1. USERS & PROFILES (Passwords handled by Supabase Auth auth.users; never stored plaintext)
CREATE TABLE IF NOT EXISTS public.users (
  id TEXT PRIMARY KEY,
  farmer_id TEXT,
  username TEXT UNIQUE,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  mobile TEXT,
  role TEXT NOT NULL DEFAULT 'farmer' CHECK (role IN ('farmer', 'buyer', 'admin', 'expert')),
  state TEXT DEFAULT 'Andhra Pradesh',
  district TEXT DEFAULT '',
  aadhaar_masked TEXT,
  farm_name TEXT,
  company TEXT,
  land_size TEXT,
  soil_type TEXT,
  irrigation_type TEXT,
  primary_crop TEXT,
  farming_type TEXT,
  specialization TEXT,
  qualification TEXT,
  gps TEXT,
  rating NUMERIC(3,2) DEFAULT 4.90,
  avatar TEXT,
  avatar_color TEXT DEFAULT '#6366f1',
  cert_count INTEGER DEFAULT 0,
  total_sales NUMERIC(12,2) DEFAULT 0,
  verified BOOLEAN DEFAULT TRUE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. FARMS & LAND HOLDINGS
CREATE TABLE IF NOT EXISTS public.farms (
  id TEXT PRIMARY KEY,
  farmer_id TEXT REFERENCES public.users(id) ON DELETE SET NULL,
  farm_name TEXT NOT NULL,
  total_land NUMERIC(10,2) DEFAULT 10.0,
  land_unit TEXT DEFAULT 'acres',
  soil_type TEXT,
  irrigation_type TEXT,
  water_source TEXT,
  primary_crop TEXT,
  farming_type TEXT,
  latitude NUMERIC(9,6),
  longitude NUMERIC(9,6),
  gps_location TEXT,
  is_organic BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. MARKETPLACE PRODUCTS
CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  emoji TEXT DEFAULT '🌾',
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'vegetables',
  variety TEXT,
  farmer TEXT NOT NULL,
  farmer_id TEXT,
  location TEXT,
  price NUMERIC(10,2) NOT NULL,
  unit TEXT DEFAULT 'kg',
  quantity NUMERIC(10,2) DEFAULT 100,
  min_order NUMERIC(10,2) DEFAULT 1,
  grade TEXT DEFAULT 'A+',
  is_organic BOOLEAN DEFAULT TRUE,
  description TEXT,
  image TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. TRADE ORDERS
CREATE TABLE IF NOT EXISTS public.orders (
  id TEXT PRIMARY KEY,
  order_id TEXT UNIQUE NOT NULL,
  product_name TEXT NOT NULL,
  farmer TEXT NOT NULL,
  buyer TEXT NOT NULL,
  buyer_id TEXT,
  quantity TEXT NOT NULL,
  total_amount NUMERIC(12,2) NOT NULL,
  status TEXT DEFAULT 'confirmed' CHECK (status IN ('pending', 'confirmed', 'in_transit', 'delivered', 'cancelled')),
  status_label TEXT,
  order_date TEXT,
  payment TEXT,
  delivery_address TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. APMC MANDI MARKET PRICES
CREATE TABLE IF NOT EXISTS public.market_prices (
  id TEXT PRIMARY KEY,
  crop TEXT NOT NULL,
  emoji TEXT DEFAULT '🌾',
  price NUMERIC(10,2) NOT NULL,
  change_pct NUMERIC(5,2) DEFAULT 0,
  unit TEXT DEFAULT 'per quintal',
  market TEXT NOT NULL,
  state TEXT NOT NULL,
  trend TEXT DEFAULT 'up',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. IOT REALTIME SENSOR READINGS
CREATE TABLE IF NOT EXISTS public.iot_readings (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  farm_id TEXT,
  sensor_id TEXT,
  sensor_type TEXT NOT NULL,
  value NUMERIC(10,2) NOT NULL,
  unit TEXT NOT NULL,
  status TEXT DEFAULT 'ok',
  recorded_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. AI CROP DIAGNOSTIC SCANS
CREATE TABLE IF NOT EXISTS public.ai_scans (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  crop_name TEXT,
  disease_name TEXT NOT NULL,
  severity TEXT NOT NULL,
  confidence NUMERIC(5,2),
  health_score NUMERIC(5,2),
  affected_area TEXT,
  medicine TEXT,
  fertilizer TEXT,
  water_advice TEXT,
  image_preview TEXT,
  vision_labels JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. COMMUNITY POSTS
CREATE TABLE IF NOT EXISTS public.community_posts (
  id TEXT PRIMARY KEY,
  author TEXT NOT NULL,
  role TEXT DEFAULT 'Farmer',
  avatar TEXT,
  avatar_color TEXT DEFAULT '#6366f1',
  time_label TEXT DEFAULT 'Just now',
  content TEXT NOT NULL,
  likes INTEGER DEFAULT 0,
  replies INTEGER DEFAULT 0,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  icon TEXT DEFAULT '🔔',
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  time_label TEXT DEFAULT 'Just now',
  type TEXT DEFAULT 'system',
  unread BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. EXPERT CONSULTATIONS
CREATE TABLE IF NOT EXISTS public.consultations (
  id TEXT PRIMARY KEY,
  farmer TEXT NOT NULL,
  crop TEXT NOT NULL,
  issue TEXT NOT NULL,
  time_label TEXT DEFAULT 'Just now',
  urgent BOOLEAN DEFAULT FALSE,
  status TEXT DEFAULT 'pending',
  expert_reply TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.farms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.market_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.iot_readings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consultations ENABLE ROW LEVEL SECURITY;

-- Least-Privilege Row Level Security Policies
-- Public read-only catalog & feed tables (no anonymous writes/deletes)
DO $$
DECLARE
  pub_tbl TEXT;
BEGIN
  FOREACH pub_tbl IN ARRAY ARRAY['products','market_prices','community_posts']
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS "Allow all read %I" ON public.%I', pub_tbl, pub_tbl);
    EXECUTE format('DROP POLICY IF EXISTS "Allow all insert %I" ON public.%I', pub_tbl, pub_tbl);
    EXECUTE format('DROP POLICY IF EXISTS "Allow all update %I" ON public.%I', pub_tbl, pub_tbl);
    EXECUTE format('DROP POLICY IF EXISTS "Allow all delete %I" ON public.%I', pub_tbl, pub_tbl);
    EXECUTE format('DROP POLICY IF EXISTS "Public read %I" ON public.%I', pub_tbl, pub_tbl);
    EXECUTE format('CREATE POLICY "Public read %I" ON public.%I FOR SELECT USING (true)', pub_tbl, pub_tbl);
    EXECUTE format('DROP POLICY IF EXISTS "Authenticated insert %I" ON public.%I', pub_tbl, pub_tbl);
    EXECUTE format('CREATE POLICY "Authenticated insert %I" ON public.%I FOR INSERT WITH CHECK (auth.role() = ''authenticated'')', pub_tbl, pub_tbl);
    EXECUTE format('DROP POLICY IF EXISTS "Authenticated update %I" ON public.%I', pub_tbl, pub_tbl);
    EXECUTE format('CREATE POLICY "Authenticated update %I" ON public.%I FOR UPDATE USING (auth.role() = ''authenticated'')', pub_tbl, pub_tbl);
  END LOOP;
END $$;

-- Users: self-profile read/update or Admin JWT claim only; delete Admin only
DROP POLICY IF EXISTS "Allow all read users" ON public.users;
DROP POLICY IF EXISTS "Allow all insert users" ON public.users;
DROP POLICY IF EXISTS "Allow all update users" ON public.users;
DROP POLICY IF EXISTS "Allow all delete users" ON public.users;
DROP POLICY IF EXISTS "Users self or admin read" ON public.users;
CREATE POLICY "Users self or admin read" ON public.users FOR SELECT
  USING (auth.uid()::text = id OR (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');
DROP POLICY IF EXISTS "Users self insert" ON public.users;
CREATE POLICY "Users self insert" ON public.users FOR INSERT
  WITH CHECK (auth.uid()::text = id AND role IN ('farmer', 'buyer'));
DROP POLICY IF EXISTS "Users self or admin update" ON public.users;
CREATE POLICY "Users self or admin update" ON public.users FOR UPDATE
  USING (auth.uid()::text = id OR (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');
DROP POLICY IF EXISTS "Users admin delete" ON public.users;
CREATE POLICY "Users admin delete" ON public.users FOR DELETE
  USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

-- Products, Market Prices, Community Posts: public catalog read, owner/admin write
DROP POLICY IF EXISTS "Authenticated update products" ON public.products;
CREATE POLICY "Owner or admin update products" ON public.products FOR UPDATE
  USING (auth.uid()::text = farmer_id OR (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');
DROP POLICY IF EXISTS "Owner or admin delete products" ON public.products;
CREATE POLICY "Owner or admin delete products" ON public.products FOR DELETE
  USING (auth.uid()::text = farmer_id OR (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

-- Orders: strict buyer-self or admin access (prevents cross-user IDOR)
DROP POLICY IF EXISTS "Allow all read orders" ON public.orders;
DROP POLICY IF EXISTS "Allow all insert orders" ON public.orders;
DROP POLICY IF EXISTS "Allow all update orders" ON public.orders;
DROP POLICY IF EXISTS "Allow all delete orders" ON public.orders;
DROP POLICY IF EXISTS "Orders authenticated read" ON public.orders;
CREATE POLICY "Orders authenticated read" ON public.orders FOR SELECT
  USING (auth.uid()::text = buyer_id OR (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');
DROP POLICY IF EXISTS "Orders authenticated insert" ON public.orders;
CREATE POLICY "Orders authenticated insert" ON public.orders FOR INSERT
  WITH CHECK (auth.uid()::text = buyer_id);
DROP POLICY IF EXISTS "Orders admin update" ON public.orders;
CREATE POLICY "Orders admin update" ON public.orders FOR UPDATE
  USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');
DROP POLICY IF EXISTS "Orders admin delete" ON public.orders;
CREATE POLICY "Orders admin delete" ON public.orders FOR DELETE
  USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

-- Owner-scoped private tables (farms, ai_scans, notifications, iot_readings, consultations)
DROP POLICY IF EXISTS "Authenticated access farms" ON public.farms;
CREATE POLICY "Farms owner or admin access" ON public.farms FOR ALL
  USING (auth.uid()::text = farmer_id OR (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin')
  WITH CHECK (auth.uid()::text = farmer_id OR (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

DROP POLICY IF EXISTS "Authenticated access ai_scans" ON public.ai_scans;
CREATE POLICY "AI scans owner or admin access" ON public.ai_scans FOR ALL
  USING (auth.uid()::text = user_id OR (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin')
  WITH CHECK (auth.uid()::text = user_id OR (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

DROP POLICY IF EXISTS "Authenticated access notifications" ON public.notifications;
CREATE POLICY "Notifications owner or admin access" ON public.notifications FOR ALL
  USING (auth.uid()::text = user_id OR (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin')
  WITH CHECK (auth.uid()::text = user_id OR (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

DROP POLICY IF EXISTS "Authenticated access iot_readings" ON public.iot_readings;
CREATE POLICY "IoT readings owner or admin access" ON public.iot_readings FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.farms f WHERE f.id = farm_id AND f.farmer_id = auth.uid()::text)
    OR (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.farms f WHERE f.id = farm_id AND f.farmer_id = auth.uid()::text)
    OR (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
  );

DROP POLICY IF EXISTS "Authenticated access consultations" ON public.consultations;
CREATE POLICY "Consultations authenticated access" ON public.consultations FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- ============================================================
-- ENABLE SUPABASE REALTIME (Safe idempotent block)
-- ============================================================
DO $$
DECLARE
  rt_tbl TEXT;
BEGIN
  FOREACH rt_tbl IN ARRAY ARRAY['products','orders','iot_readings','community_posts','notifications']
  LOOP
    BEGIN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', rt_tbl);
    EXCEPTION WHEN duplicate_object THEN
      NULL;
    END;
  END LOOP;
END $$;
