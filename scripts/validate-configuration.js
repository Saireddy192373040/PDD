import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const REQUIRED_PATHS = [
  '.env.example',
  '.github/workflows/complete-testing.yml',
  'selenium-tests/package.json',
  'selenium-tests/selenium.config.js',
  'selenium-tests/tests/login-tests.js',
  'selenium-tests/README.md',
  'appium-tests/package.json',
  'appium-tests/appium.config.js',
  'appium-tests/tests/login-tests.js',
  'appium-tests/tests/navigation-tests.js',
  'appium-tests/tests/registration-tests.js',
  'appium-tests/tests/profile-tests.js',
  'appium-tests/tests/application-tests.js',
  'appium-tests/README.md',
  'load-tests/package.json',
  'load-tests/tests/baseline-load-test.js',
  'load-tests/README.md',
  'scripts/detect-stack.js',
  'scripts/generate-excel-reports.py',
  'scripts/generate-security-report.py',
  'scripts/validate-configuration.js',
];

const REQUIRED_ENV_KEYS = [
  'WEB_BASE_URL',
  'API_BASE_URL',
  'ANDROID_APP_PATH',
  'ANDROID_PACKAGE',
  'ANDROID_ACTIVITY',
  'TEST_USERNAME',
  'TEST_PASSWORD',
];

export function validateConfiguration() {
  const errors = [];
  const warnings = [];

  for (const rel of REQUIRED_PATHS) {
    if (!fs.existsSync(path.join(ROOT, rel))) {
      errors.push(`Missing required file: ${rel}`);
    }
  }

  const envExPath = path.join(ROOT, '.env.example');
  if (fs.existsSync(envExPath)) {
    const content = fs.readFileSync(envExPath, 'utf8');
    for (const k of REQUIRED_ENV_KEYS) {
      if (!content.includes(`${k}=`)) {
        errors.push(`.env.example missing key: ${k}`);
      }
    }
  }

  // Ensure no real service_role or live secrets committed in .env.example or workflows
  const checkFiles = ['.env.example', '.github/workflows/complete-testing.yml'];
  for (const rel of checkFiles) {
    const p = path.join(ROOT, rel);
    if (!fs.existsSync(p)) continue;
    const text = fs.readFileSync(p, 'utf8');
    if (/eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9\.[A-Za-z0-9_-]{20,}/.test(text)) {
      errors.push(`Potential JWT token committed in ${rel}`);
    }
    if (/Saireddy@720/.test(text)) {
      errors.push(`Hardcoded admin password found in ${rel}`);
    }
  }

  const gitignorePath = path.join(ROOT, '.gitignore');
  if (fs.existsSync(gitignorePath)) {
    const gi = fs.readFileSync(gitignorePath, 'utf8');
    if (!gi.includes('.env')) {
      warnings.push('.gitignore does not explicitly ignore .env');
    }
  }

  return { ok: errors.length === 0, errors, warnings };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const res = validateConfiguration();
  console.log('=== Farm2Fork Configuration Validation ===');
  if (res.warnings.length) {
    res.warnings.forEach((w) => console.warn(`⚠️  ${w}`));
  }
  if (res.errors.length) {
    res.errors.forEach((e) => console.error(`❌ ${e}`));
    process.exit(1);
  }
  console.log('✅ All configuration files and environment templates validated cleanly.');
}
