import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT_DIR = path.resolve(__dirname, '..');
export const APPIUM_DIR = __dirname;
export const REPORTS_DIR = path.join(__dirname, 'reports');

function loadEnvFile() {
  const envPath = path.join(ROOT_DIR, '.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const idx = t.indexOf('=');
    if (idx === -1) continue;
    const k = t.slice(0, idx).trim();
    const v = t.slice(idx + 1).trim();
    if (k && process.env[k] === undefined) process.env[k] = v;
  }
}

loadEnvFile();

export function detectMobileFramework() {
  const pkgPath = path.join(ROOT_DIR, 'package.json');
  const capPath = path.join(ROOT_DIR, 'capacitor.config.ts');
  const androidGradle = path.join(ROOT_DIR, 'android', 'app', 'build.gradle');
  const iosDir = path.join(ROOT_DIR, 'ios');

  let framework = 'Unknown';
  let appId = 'in.farm2fork.app';
  let appName = 'Farm2Fork';

  if (fs.existsSync(pkgPath)) {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
    if (deps['@capacitor/core']) {
      framework = `Capacitor ${deps['@capacitor/core']} (React WebView Hybrid)`;
    } else if (deps['react-native']) {
      framework = `React Native ${deps['react-native']}`;
    }
  }

  if (fs.existsSync(capPath)) {
    const capSrc = fs.readFileSync(capPath, 'utf8');
    const idMatch = capSrc.match(/appId:\s*['"]([^'"]+)['"]/);
    const nameMatch = capSrc.match(/appName:\s*['"]([^'"]+)['"]/);
    if (idMatch) appId = idMatch[1];
    if (nameMatch) appName = nameMatch[1];
  }

  return {
    framework,
    appId,
    appName,
    androidSupported: fs.existsSync(androidGradle),
    iosSupported: process.platform === 'darwin' && fs.existsSync(iosDir),
  };
}

function resolveApkPath() {
  const configured = process.env.ANDROID_APP_PATH || 'Farm2Fork.apk';
  const candidates = [
    path.isAbsolute(configured) ? configured : path.join(ROOT_DIR, configured),
    path.join(ROOT_DIR, 'Farm2Fork.apk'),
    path.join(ROOT_DIR, 'android', 'app', 'build', 'outputs', 'apk', 'debug', 'app-debug.apk'),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return candidates[0];
}

const detected = detectMobileFramework();

export const appiumConfig = {
  detected,
  host: process.env.APPIUM_HOST || '127.0.0.1',
  port: Number(process.env.APPIUM_PORT || 4723),
  platform: (process.env.MOBILE_PLATFORM || 'android').toLowerCase(),
  apkPath: resolveApkPath(),
  androidCapabilities: {
    platformName: 'Android',
    'appium:automationName': 'UiAutomator2',
    'appium:deviceName': process.env.ANDROID_DEVICE_NAME || 'Android Emulator',
    'appium:app': resolveApkPath(),
    'appium:appPackage': process.env.ANDROID_PACKAGE || detected.appId,
    'appium:appActivity': process.env.ANDROID_ACTIVITY || `${detected.appId}.MainActivity`,
    'appium:autoGrantPermissions': true,
    'appium:noReset': false,
    'appium:newCommandTimeout': 180,
    'appium:ensureWebviewsHavePages': true,
  },
  credentials: {
    farmerUsername: process.env.TEST_USERNAME || 'karthik',
    farmerPassword: process.env.TEST_PASSWORD || 'farmer123',
    buyerUsername: process.env.TEST_BUYER_USERNAME || 'divya',
    buyerPassword: process.env.TEST_BUYER_PASSWORD || 'buyer123',
    adminUsername: process.env.TEST_ADMIN_USERNAME || '',
    adminPassword: process.env.TEST_ADMIN_PASSWORD || '',
  },
};
