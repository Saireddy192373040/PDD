-- ============================================================
-- Farm2Fork — Complete Supabase PostgreSQL Schema
-- Run this in your Supabase Dashboard -> SQL Editor
-- ============================================================

-- 1. USERS & PROFILES
CREATE TABLE IF NOT EXISTS public.users (
  id TEXT PRIMARY KEY,
  farmer_id TEXT,
  username TEXT UNIQUE,
  password TEXT,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  mobile TEXT,
  role TEXT NOT NULL DEFAULT 'farmer' CHECK (role IN ('farmer', 'buyer', 'admin', 'expert')),
  state TEXT DEFAULT 'Andhra Pradesh',
  district TEXT DEFAULT '',
  aadhaar TEXT,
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

-- Permissive policies for seamless Web + Mobile client & demo usage
-- Tighten these in production using auth.uid() checks as needed
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'users','farms','products','orders',
    'market_prices','iot_readings','ai_scans',
    'community_posts','notifications','consultations'
  ]
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS "Allow all read %I" ON public.%I', tbl, tbl);
    EXECUTE format('CREATE POLICY "Allow all read %I" ON public.%I FOR SELECT USING (true)', tbl, tbl);
    EXECUTE format('DROP POLICY IF EXISTS "Allow all insert %I" ON public.%I', tbl, tbl);
    EXECUTE format('CREATE POLICY "Allow all insert %I" ON public.%I FOR INSERT WITH CHECK (true)', tbl, tbl);
    EXECUTE format('DROP POLICY IF EXISTS "Allow all update %I" ON public.%I', tbl, tbl);
    EXECUTE format('CREATE POLICY "Allow all update %I" ON public.%I FOR UPDATE USING (true)', tbl, tbl);
    EXECUTE format('DROP POLICY IF EXISTS "Allow all delete %I" ON public.%I', tbl, tbl);
    EXECUTE format('CREATE POLICY "Allow all delete %I" ON public.%I FOR DELETE USING (true)', tbl, tbl);
  END LOOP;
END $$;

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
