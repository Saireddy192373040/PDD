# Native Android Migration Report

**Project:** Farm2Fork (`in.farm2fork.app`)  
**Branch:** `feat/native-android-java`

## Architecture Change
- **Old:** React 19 + Vite + Capacitor 7 (`BridgeActivity` WebView)
- **New:** Pure Native Android (Java + XML Layouts + MVVM + ViewBinding)
  - `activities/`: `SplashActivity`, `AuthActivity`
  - `MainActivity`: Native `BottomNavigationView` + `Fragment` container (5 tabs: Home, Market Prices, Demand Map, Alerts, Profile)
  - `fragments/`: `HomeFragment`, `MarketPricesFragment`, `DemandMapFragment` (Google Maps SDK), `AlertsFragment`, `ProfileFragment`
  - `models/`, `database/` (Room + `EncryptedSharedPreferences`), `network/` (Retrofit2 + OkHttp3 + Gson), `repositories/`, `viewmodels/`, `utils/` (`PriceForecastEngine` OLS+EMA-7, `LocaleHelper`)
  - Multi-language `strings.xml` for `en`, `ta`, `hi`, `te`, `kn`.
