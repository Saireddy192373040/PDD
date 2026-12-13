import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT_DIR = path.resolve(__dirname, '..');
export const SELENIUM_DIR = __dirname;
export const REPORTS_DIR = path.join(__dirname, 'reports');

function loadEnvFile() {
  const envPath = path.join(ROOT_DIR, '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (key && process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

loadEnvFile();

export const seleniumConfig = {
  baseUrl: process.env.WEB_BASE_URL || '',
  browser: (process.env.SELENIUM_BROWSER || 'chrome').toLowerCase(),
  headless: process.env.SELENIUM_HEADLESS !== 'false',
  implicitWaitMs: Number(process.env.SELENIUM_IMPLICIT_WAIT_MS || 2000),
  explicitWaitMs: Number(process.env.SELENIUM_EXPLICIT_WAIT_MS || 10000),
  pageLoadTimeoutMs: Number(process.env.SELENIUM_PAGELOAD_MS || 25000),
  viewport: { width: 1440, height: 900 },
  credentials: {
    farmerUsername: process.env.TEST_USERNAME || 'karthik',
    farmerPassword: process.env.TEST_PASSWORD || 'farmer123',
    buyerUsername: process.env.TEST_BUYER_USERNAME || 'divya',
    buyerPassword: process.env.TEST_BUYER_PASSWORD || 'buyer123',
    adminUsername: process.env.TEST_ADMIN_USERNAME || '',
    adminPassword: process.env.TEST_ADMIN_PASSWORD || '',
  },
};
