# Farm2Fork 🇮🇳 — Web & Mobile Application

A complete **Royal Indigo & Saffron Amber** themed agriculture platform built with **React 19 + TypeScript + Vite + Tailwind CSS + Capacitor (Android & iOS) + Supabase**.

## Features
- **Multi-Role Authentication**: Sign In, Register (Farmer, Buyer), Forgot Password, Google OAuth, and 1-Click Demo Access.
- **Role-Specific Dashboards**:
  - **Farmer**: Weather advisory, KPIs, Revenue & Crop Health charts, Quick Actions, Notifications, Market Prices preview.
  - **Admin**: Platform KPIs, Growth & Revenue charts, Farmers & Buyers management, Tally Reconciliation, Reports, Database Studio.
  - **Buyer**: Spend/Order KPIs, Featured Produce catalog, Shopping Cart & Direct APMC UPI/NEFT/COD Checkout.
- **AI Crop Disease Clinic**: Real photo upload, Capacitor native Camera capture, Indian crop samples, HTML5 Canvas chlorophyll & lesion pixel analysis, bounding box HUD, ICAR prescriptions, and Smart Search.
- **Real-Time IoT Monitor**: 10 farm & soil telemetry sensors, Supabase Realtime `iot_readings` stream, Smart Drip Irrigation Pump controller, 24h charts, CSV export.
- **Smart AI Advisor & Govt Schemes**: Personalized recommendations + PM-KISAN, PMFBY, KCC, Soil Health Card, and e-NAM links.
- **Marketplace & Orders**: Category/organic filters, quantity calculator, Slide-over Cart, UPI QR checkout, Orders tracking.
- **Live India Market & Supply Chain Map**: APMC benchmark rates, 14-day ML Price Predictor, Interactive Leaflet/SVG India Seasonal Demand Map & State Stock matrix.
- **Kisan Chaupal Community & Database Studio**: Community posts & likes, runtime Supabase connector, JSON snapshot export/import, live table inspector.
- **6 Indian Languages**: English, हिन्दी, తెలుగు, தமிழ், मराठी, ಕನ್ನಡ + Dark/Light mode toggle.

---

## 1. Supabase Database Setup
1. Create a new project in [Supabase](https://supabase.com).
2. Open **SQL Editor** in your Supabase Dashboard.
3. Run [`supabase/schema.sql`](supabase/schema.sql) to create all 10 tables, Row Level Security policies, and Realtime publications.
4. Run [`supabase/seed.sql`](supabase/seed.sql) to insert initial demo data.
5. Copy `.env.example` to `.env` (never commit `.env`!) and set your credentials.

---

## 2. Run Web & Mobile Applications
```bash
npm install
npm run dev           # Start local dev server (http://localhost:5173)
npm run build         # Type-check & build production bundle to dist/
npm run build:html    # Build standalone HTML bundles
npm run cap:sync      # Build web assets & sync into android/ and ios/
npm run cap:android   # Open Android project in Android Studio
npm run cap:ios       # Open iOS project in Xcode (macOS)
```

---

## 3. Automated Testing, Security Audit & DevSecOps Pipeline

### Prerequisites
- **Node.js 20+** and **Python 3.11+** with `openpyxl` & `pyyaml`:
  ```bash
  pip install openpyxl pyyaml
  ```
- Optional CLI tools for local runs (auto-installed in GitHub Actions): `k6`, `semgrep`, `trivy`, `gitleaks`, `appium`.

### Environment & GitHub Secrets Setup
Copy `.env.example` to `.env` for local runs. In GitHub (`Settings -> Secrets and variables -> Actions`), configure:
- **Secrets:** `TEST_USERNAME`, `TEST_PASSWORD`, `TEST_BUYER_USERNAME`, `TEST_BUYER_PASSWORD`, `TEST_ADMIN_USERNAME`, `TEST_ADMIN_PASSWORD`, `API_BASE_URL` (optional).
- **Variables:** `WEB_BASE_URL` (optional; CI automatically serves the built app if unset).

### Run Individual Suites Locally
```bash
# Stack Detection & Config Validation
node scripts/detect-stack.js
node scripts/validate-configuration.js

# 1. Selenium Web E2E Suite (318 Test Cases -> selenium-tests/reports/selenium-test-report.xlsx)
cd selenium-tests && npm install && npm test

# 2. Appium Mobile E2E Suite (306 Test Cases -> appium-tests/reports/appium-test-report.xlsx)
# Skips gracefully without fabricating PASS if no Appium server/Android emulator is attached
cd appium-tests && npm install && npm test

# 3. Backend & App Security Assessment (-> Vulnerability Test Results/*.xlsx & *.md)
node scripts/run-security-audit.js

# 4. K6 Baseline Load Test (100 VUs x 60s -> load-tests/reports/load-test-report.xlsx & .md)
cd load-tests && LOAD_AUTO_SERVE=true npm test
```

### GitHub Actions Pipeline
Workflow [`.github/workflows/complete-testing.yml`](.github/workflows/complete-testing.yml) runs on every `push`, `pull_request`, and manual `workflow_dispatch`:
1. **Repository Inspection** (`detect-stack.js`, `validate-configuration.js`, production build)
2. **Selenium Web E2E Testing** (Chrome Headless, 318 test cases)
3. **Appium Mobile E2E Testing** (Android Emulator API 34, 306 test cases)
4. **Backend Security Audit** (Semgrep, Trivy, Gitleaks, `npm audit`, non-destructive DAST; fails gate only on confirmed Critical vulnerabilities)
5. **K6 Load Testing** (100 VUs for 60s)
6. **Report Collection** (Uploads unified `complete-testing-reports` artifact containing all Excel & Markdown reports)
7. **GitHub Actions Summary** (Publishes summary table to `GITHUB_STEP_SUMMARY`)
