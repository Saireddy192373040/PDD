# Capacitor Removal Report

- Removed all `@capacitor/*` dependencies from `package.json` and `src/lib/capacitor.ts`.
- Removed `:capacitor-android`, `:capacitor-cordova-android-plugins`, `capacitor.build.gradle`, and `capacitor.settings.gradle` from `android/`.
- Replaced `BridgeActivity` with native `AppCompatActivity` + `BottomNavigationView` + `Fragment`s in `MainActivity.java`.
- Replaced `npx cap sync android` in `.github/workflows/*.yml` with `npm run sync:android`.
