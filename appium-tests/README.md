# Farm2Fork Appium Mobile E2E Testing Suite

Automated Appium (WebdriverIO + UiAutomator2) mobile test suite for the Farm2Fork **Capacitor 7 Android** application (`in.farm2fork.app`), covering **306 distinct mobile test cases**.

## Structure
- `tests/login-tests.js` — APK launch, WebView mount, 3-role auth, validation, password visibility, Google modal, Forgot Password
- `tests/registration-tests.js` — Farmer/Buyer registration, input validation, conditional fields, XSS sanitization
- `tests/navigation-tests.js` — Bottom tabs, More app launcher drawer, W3C touch swipes, scrolling, Android hardware Back navigation
- `tests/profile-tests.js` — Mobile Dashboard KPIs, Revenue analytics, Profile QR & farm details
- `tests/application-tests.js` — Marketplace, Cart, Checkout, AI Clinic, IoT Monitor, Advisor, e-NAM/ML, Demand Map, Community, Notifications, Smart Search, Background/Foreground lifecycle, Offline cache & Stability
- `reports/appium-test-report.xlsx` — 5-sheet Excel report (`Test Summary`, `Test Case Details`, `Module-wise Results`, `Failed Tests`, `Device Execution Metrics`)

## Running Locally
1. Ensure Android SDK / Emulator (or USB device with ADB debugging) and Appium 2 (`npm install -g appium && appium driver install uiautomator2`) are running.
2. Ensure `Farm2Fork.apk` exists in the repo root (or set `ANDROID_APP_PATH` in `.env`).
3. Run:
   ```bash
   cd appium-tests && npm install
   npm test
   ```
4. If no Appium server or Android device/emulator is available, the suite **honestly marks all 306 tests as `SKIPPED`** (never fabricating `PASS` results) and records the exact environment limitation in `appium-test-report.xlsx`.
