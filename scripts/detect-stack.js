import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function readJsonSafe(relPath) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) return null;
  try {
    return JSON.parse(fs.readFileSync(full, 'utf8'));
  } catch {
    return null;
  }
}

function exists(relPath) {
  return fs.existsSync(path.join(ROOT, relPath));
}

export function detectStack() {
  const rootPkg = readJsonSafe('package.json') || {};
  const deps = { ...(rootPkg.dependencies || {}), ...(rootPkg.devDependencies || {}) };

  const webFramework = deps.react
    ? `React ${deps.react} + TypeScript (${deps.typescript || 'N/A'}) + Vite (${deps.vite || 'N/A'})`
    : 'Unknown';

  const cssFramework = deps.tailwindcss ? `Tailwind CSS (${deps.tailwindcss})` : 'Custom CSS';

  const mobileFramework = deps['@capacitor/core']
    ? `Capacitor ${deps['@capacitor/core']} (Android: ${exists('android/app/build.gradle')}, iOS: ${exists('ios')})`
    : 'None';

  let androidAppId = 'in.farm2fork.app';
  const capCfgPath = path.join(ROOT, 'capacitor.config.ts');
  if (fs.existsSync(capCfgPath)) {
    const capSrc = fs.readFileSync(capCfgPath, 'utf8');
    const m = capSrc.match(/appId:\s*['"]([^'"]+)['"]/);
    if (m) androidAppId = m[1];
  }

  const backendTech = [];
  if (deps['@supabase/supabase-js']) {
    backendTech.push(`Supabase BaaS (@supabase/supabase-js ${deps['@supabase/supabase-js']})`);
  }
  if (exists('supabase/schema.sql')) {
    backendTech.push('PostgreSQL Schema + RLS + Realtime (supabase/schema.sql)');
  }
  backendTech.push('Client LocalStorage Cache Fallback (src/lib/db.ts)');
  backendTech.push('External Open Data Fetch (api.data.gov.in e-NAM)');

  const existingTests = {
    seleniumTests: exists('selenium-tests/package.json'),
    legacySeleniumWebTests: exists('selenium-web-tests/package.json'),
    appiumTests: exists('appium-tests/package.json'),
    legacyAppiumMobileTests: exists('appium-mobile-tests/package.json'),
    loadTests: exists('load-tests/package.json'),
    securityResultsDir: exists('Vulnerability Test Results'),
  };

  const stack = {
    detectedAt: new Date().toISOString(),
    projectName: rootPkg.name || 'farm2fork',
    version: rootPkg.version || '1.0.0',
    frontend: {
      framework: webFramework,
      styling: cssFramework,
      charts: deps['chart.js'] ? `Chart.js (${deps['chart.js']})` : 'None',
      maps: deps.leaflet ? `Leaflet (${deps.leaflet})` : 'None',
      distBuilt: exists('dist/index.html'),
    },
    mobile: {
      framework: mobileFramework,
      appId: androidAppId,
      androidGradle: exists('android/app/build.gradle'),
      apkPresent: exists('Farm2Fork.apk'),
      iosPresent: exists('ios/App/App.xcodeproj') || exists('ios'),
    },
    backend: {
      architecture: 'Serverless BaaS (Supabase PostgreSQL + Auth + Realtime) + Offline Cache',
      technologies: backendTech,
      schemaPath: exists('supabase/schema.sql') ? 'supabase/schema.sql' : null,
      seedPath: exists('supabase/seed.sql') ? 'supabase/seed.sql' : null,
    },
    testing: existingTests,
    workflows: exists('.github/workflows')
      ? fs.readdirSync(path.join(ROOT, '.github/workflows')).filter((f) => f.endsWith('.yml') || f.endsWith('.yaml'))
      : [],
  };

  return stack;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const stack = detectStack();
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify(stack, null, 2));
  } else {
    console.log('=== Farm2Fork Technology Stack Detection ===');
    console.log(`Project:  ${stack.projectName} v${stack.version}`);
    console.log(`Frontend: ${stack.frontend.framework} | ${stack.frontend.styling}`);
    console.log(`Mobile:   ${stack.mobile.framework} | AppID: ${stack.mobile.appId} | APK: ${stack.mobile.apkPresent}`);
    console.log(`Backend:  ${stack.backend.architecture}`);
    console.log(`Tests:    ${JSON.stringify(stack.testing)}`);
    console.log(`Workflows: ${stack.workflows.join(', ')}`);
  }
}
