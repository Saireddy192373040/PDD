# Farm2Fork Selenium Web E2E Testing Suite

Automated Selenium WebDriver (JavaScript / Page Object Model) test suite covering **318 distinct test cases** across all 18 modules of the Farm2Fork React 19 + Vite web application.

## Structure
- `tests/login-tests.js` — Availability, Homepage, Login, Logout, Registration, Form Validation, Password Visibility, Forgot Password, Session Handling, Auth Security (`SEL-001`–`SEL-074`)
- `tests/e2e-suite.js` — Navigation, Responsive Design, Dashboards, Profile, Marketplace CRUD/Filter/Sort, Cart/Checkout/Orders, AI Crop Clinic + File Upload, IoT Monitor + CSV Download, Smart Advisor, e-NAM/ML Prices, Demand Map, Community, Notifications, Smart Search, Accessibility & Security (`SEL-075`–`SEL-318`)
- `utils/driver-factory.js` — Chrome/Edge Headless WebDriver & built `dist/` static server
- `utils/page-objects.js` — Page Object Model abstractions with explicit waits
- `utils/test-catalog.js` — Full 318-case test specification catalog
- `reports/selenium-test-report.xlsx` — 5-sheet Excel report (`Test Summary`, `Test Case Details`, `Module-wise Results`, `Failed Tests`, `Execution Metrics`)

## Running Locally
```bash
# 1. Build the web app first
npm run build

# 2. Install Selenium dependencies
cd selenium-tests && npm install

# 3. Run all 318 tests + generate Excel report
npm test

# Optional: Run login suite only
npm run test:login
```

## Environment Variables
Configured via root `.env` (see `.env.example`):
- `WEB_BASE_URL` — Target URL (auto-serves `dist/` if unreachable/unset)
- `SELENIUM_HEADLESS` — `true` (default) or `false`
- `TEST_USERNAME` / `TEST_PASSWORD` — Farmer credentials
- `TEST_ADMIN_USERNAME` / `TEST_ADMIN_PASSWORD` — Optional Admin credentials (tests `SEL-315`–`SEL-318` are `SKIPPED` if unset)
