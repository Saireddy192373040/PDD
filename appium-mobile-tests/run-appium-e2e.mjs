import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { remote } from 'webdriverio';
import { TEST_CASES } from '../selenium-web-tests/data/test-cases.mjs';
import { generateAppiumExcelReport } from './reporters/generate-appium-excel.mjs';
import { runAndroidAppiumSpecs } from './specs/farm2fork.android.e2e.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const caps = JSON.parse(fs.readFileSync(path.join(__dirname, 'capabilities.android.json'), 'utf8'));
const mobileCases = TEST_CASES.filter((t) => t.category === 'Appium E2E');

function checkAppiumServer(port = 4723) {
  return new Promise((resolve) => {
    const req = http.get(`http://127.0.0.1:${port}/status`, (res) => {
      resolve(res.statusCode === 200);
    });
    req.on('error', () => resolve(false));
    req.setTimeout(1500, () => {
      req.destroy();
      resolve(false);
    });
  });
}

console.log('==============================================================');
console.log('  Farm2Fork Android Appium UiAutomator2 Mobile QA Runner');
console.log('==============================================================');

const serverUp = await checkAppiumServer(4723);
let results = {};
let executionLog = [];
let envNote = '';

if (!serverUp) {
  envNote = 'Appium server not running on 127.0.0.1:4723 or no Android emulator/USB device attached. Start `npx appium` with Android Emulator/Phone connected, or run `.github/workflows/qa-appium-android.yml`.';
  console.warn(`⚠️  ${envNote}`);
  executionLog.push({ step: 'Check Appium Server (127.0.0.1:4723)', status: 'SKIPPED', ms: 0, detail: envNote });
} else {
  let browser;
  try {
    const absApk = path.resolve(__dirname, caps['appium:app']);
    browser = await remote({
      hostname: '127.0.0.1',
      port: 4723,
      path: '/',
      capabilities: {
        ...caps,
        'appium:app': absApk,
      },
    });
    const run = await runAndroidAppiumSpecs(browser);
    results = run.results;
    executionLog = run.executionLog;
    envNote = `Executed cleanly on Android WebView (${run.webviewCtx})`;
  } catch (err) {
    envNote = `Appium session error: ${err instanceof Error ? err.message : String(err)}`;
    executionLog.push({ step: 'Launch Appium Session', status: 'FAIL', ms: 0, detail: envNote });
  } finally {
    if (browser) await browser.deleteSession().catch(() => {});
  }
}

const report = await generateAppiumExcelReport({ mobileCases, results, executionLog, environmentNote: envNote });
console.log(`📊 Appium Excel Report Generated: ${report.outPath}`);
console.log(`📱 Mobile TCs: ${report.total} | Passed: ${report.passCount} | Failed: ${report.failCount} | Pending Device: ${report.skipCount}`);

if (report.failCount > 0) process.exit(1);
