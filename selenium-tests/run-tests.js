import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { REPORTS_DIR, ROOT_DIR, seleniumConfig } from './selenium.config.js';
import { runE2ESuite } from './tests/e2e-suite.js';
import { runLoginTests } from './tests/login-tests.js';
import { createBrowserSession, startAppServer } from './utils/driver-factory.js';
import { SELENIUM_TEST_CATALOG } from './utils/test-catalog.js';
import { TestRecorder } from './utils/test-runner-helper.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function isReachable(url) {
  if (!url) return false;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(2000) });
    return res.ok;
  } catch {
    return false;
  }
}

async function main() {
  const startedAt = performance.now();
  fs.mkdirSync(REPORTS_DIR, { recursive: true });

  let server = null;
  let baseUrl = seleniumConfig.baseUrl;

  if (!(await isReachable(baseUrl))) {
    const srv = await startAppServer();
    server = srv.server;
    baseUrl = srv.baseUrl;
  }

  const { driver, browserName } = await createBrowserSession();
  const recorder = new TestRecorder();

  try {
    console.log(`🚀 Starting Farm2Fork Selenium Suite (${browserName}) at ${baseUrl}`);
    await runLoginTests(driver, baseUrl, recorder);
    await runE2ESuite(driver, baseUrl, browserName, recorder);
  } finally {
    await driver.quit().catch(() => {});
    if (server) server.close();
  }

  const totalTimeSec = Number(((performance.now() - startedAt) / 1000).toFixed(2));
  const testCases = SELENIUM_TEST_CATALOG.map((tc) => {
    const r = recorder.results[tc.testCaseId];
    return {
      ...tc,
      actualResult: r ? r.actualResult : 'Test case not executed in this run',
      status: r ? r.status : 'NOT EXECUTED',
      executionTime: r ? r.executionTime : 0,
      remarks: r ? r.remarks : 'Unmapped test case',
    };
  });

  const summary = {
    suite: 'Selenium Web E2E',
    framework: 'React 19 + TypeScript + Vite + Tailwind CSS',
    browser: browserName,
    baseUrl,
    executedAt: new Date().toISOString(),
    totalDurationSec: totalTimeSec,
    totalTests: testCases.length,
    passed: testCases.filter((t) => t.status === 'PASS').length,
    failed: testCases.filter((t) => t.status === 'FAIL').length,
    skipped: testCases.filter((t) => t.status === 'SKIPPED').length,
    notExecuted: testCases.filter((t) => t.status === 'NOT EXECUTED').length,
  };

  const resultsJsonPath = path.join(REPORTS_DIR, 'selenium-results.json');
  fs.writeFileSync(resultsJsonPath, JSON.stringify({ summary, testCases }, null, 2));

  console.log('\n📊 Generating Selenium Excel Report via Python openpyxl...');
  const py = spawnSync(
    process.platform === 'win32' ? 'python' : 'python3',
    [path.join(ROOT_DIR, 'scripts', 'generate-excel-reports.py'), '--target', 'selenium'],
    { stdio: 'inherit' }
  );
  if (py.status !== 0) {
    console.warn('⚠️  Python Excel generator returned non-zero status. Ensure Python + openpyxl are installed.');
  }

  console.log('==============================================================');
  console.log(`Selenium Total: ${summary.totalTests} | PASS: ${summary.passed} | FAIL: ${summary.failed} | SKIPPED: ${summary.skipped} | NOT EXECUTED: ${summary.notExecuted}`);
  console.log(`Duration: ${summary.totalDurationSec}s`);
  console.log('==============================================================');

  if (summary.failed > 0) {
    process.exit(1);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main();
}
