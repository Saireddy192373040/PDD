# Farm2Fork 🇮🇳 — Web & Mobile Application

A complete **Royal Indigo & Saffron Amber** themed agriculture platform built with **React 19 + TypeScript + Vite + Tailwind CSS + Capacitor (Android & iOS) + Supabase**.

## Features
- **Multi-Role Authentication**: Sign In, Register (Farmer, Buyer, Expert, Admin), Forgot Password, Google OAuth, and 1-Click Demo Access.
- **Role-Specific Dashboards**:
  - **Farmer**: Weather advisory, 6 KPIs, 7-day Revenue & Crop Health charts, Quick Actions, Notifications, Market Prices preview.
  - **Admin**: Platform KPIs, Growth & Revenue charts, Farmers & Buyers management, Reports.
  - **Buyer**: Spend/Order KPIs, Featured Produce catalog, Shopping Cart & Direct APMC UPI/NEFT/COD Checkout.
  - **Expert**: Farmer consultation queue & Community advisory.
- **AI Crop Disease Clinic**: Real photo upload, Capacitor native Camera capture, 8 Indian crop samples, HTML5 Canvas chlorophyll & lesion pixel analysis, bounding box HUD, ICAR prescriptions, and Google Agri-Search.
- **Real-Time IoT Monitor**: 10 farm & soil telemetry sensors, Supabase Realtime `iot_readings` stream, Smart Drip Irrigation Pump controller, 24h charts, CSV export.
- **Smart AI Advisor & Govt Schemes**: Personalized recommendations + PM-KISAN, PMFBY, KCC, Soil Health Card, and e-NAM links.
- **Marketplace & Orders**: Category/organic filters, quantity & APMC Mandi Cess calculator, Slide-over Cart, UPI QR checkout, Orders tracking.
- **Live India Market & Supply Chain Map**: 9-state APMC benchmark filter, 30-day Price Trend & 7-day e-NAM Demand charts, Interactive Leaflet India Map with 10 Mandi Hubs & 5 Interstate Corridors.
- **Kisan Chaupal Community & Database Studio**: Community posts & likes, runtime Supabase connector, JSON snapshot export/import, live table inspector.
- **6 Indian Languages**: English, हिन्दी, తెలుగు, தமிழ், मराठी, ಕನ್ನಡ + Dark/Light mode toggle.

---

## 1. Supabase Database Setup
1. Create a new project in [Supabase](https://supabase.com).
2. Open **SQL Editor** in your Supabase Dashboard.
3. Run [`supabase/schema.sql`](supabase/schema.sql) to create all 10 tables, Row Level Security policies, and Realtime publications.
4. Run [`supabase/seed.sql`](supabase/seed.sql) to insert initial demo data.
5. Copy your **Project URL** and **Anon/Public Key** into `.env`:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   ```
   *(You can also connect directly inside the app via **Database Studio** without editing `.env`.)*

---

## 2. Run Web Application
```bash
npm install
npm run dev       # Start local dev server (http://localhost:5173)
npm run build     # Type-check & build production bundle to dist/
```

---

## 3. Build Mobile App (Android & iOS via Capacitor)
```bash
npm run cap:sync      # Build web assets & sync into android/ and ios/
npm run cap:android   # Open Android project in Android Studio
npm run cap:ios       # Open iOS project in Xcode (macOS)
```
