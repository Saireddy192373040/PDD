import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { REPORTS_DIR, ROOT_DIR, appiumConfig } from './appium.config.js';
import { runMobileApplicationTests } from './tests/application-tests.js';
import { runMobileLoginTests } from './tests/login-tests.js';
import { runMobileNavigationTests } from './tests/navigation-tests.js';
import { runMobileProfileTests } from './tests/profile-tests.js';
import { runMobileRegistrationTests } from './tests/registration-tests.js';
import {
  checkMobileEnvironment,
  createAppiumSession,
  switchToCapacitorWebview,
} from './utils/appium-driver.js';
import { MOBILE_TEST_CATALOG } from './utils/mobile-catalog.js';
import { MobileTestRecorder } from './utils/test-recorder.js';

async function main() {
  const startedAt = performance.now();
  fs.mkdirSync(REPORTS_DIR, { recursive: true });

  console.log('==============================================================');
  console.log('  Farm2Fork Appium Mobile E2E Suite (306 Test Cases)');
  console.log(`  Detected Framework: ${appiumConfig.detected.framework}`);
  console.log(`  App ID: ${appiumConfig.detected.appId}`);
  console.log('==============================================================');

  const env = await checkMobileEnvironment();
  const recorder = new MobileTestRecorder();
  let envNote = '';
  let deviceName = 'None (Skipped)';

  if (!env.ready) {
    envNote = `SKIPPED: ${env.reason}`;
    console.warn(`⚠️  ${envNote}`);
    for (const tc of MOBILE_TEST_CATALOG) {
      recorder.skip(tc.testCaseId, envNote);
    }
  } else {
    deviceName = env.devices.join(', ');
    let driver;
    try {
      driver = await createAppiumSession();
      let webviewCtx = 'NATIVE_APP';
      try {
        webviewCtx = await switchToCapacitorWebview(driver);
      } catch {
        webviewCtx = 'NATIVE_APP';
      }
      envNote = `Executed on Android (${deviceName}) via ${webviewCtx}`;

      await runMobileLoginTests(driver, webviewCtx, recorder);
      await runMobileRegistrationTests(driver, recorder);
      await runMobileNavigationTests(driver, recorder);
      await runMobileProfileTests(driver, recorder);
      await runMobileApplicationTests(driver, recorder);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      envNote = `Appium session error: ${msg}`;
      console.error(`❌ ${envNote}`);
      for (const tc of MOBILE_TEST_CATALOG) {
        if (!recorder.results[tc.testCaseId]) {
          recorder.results[tc.testCaseId] = {
            status: 'FAIL',
            actualResult: envNote,
            executionTime: 0,
            remarks: 'Appium session aborted before executing this test case',
          };
        }
      }
    } finally {
      if (driver) await driver.deleteSession().catch(() => {});
    }
  }

  const totalTimeSec = Number(((performance.now() - startedAt) / 1000).toFixed(2));
  const testCases = MOBILE_TEST_CATALOG.map((tc) => {
    const r = recorder.results[tc.testCaseId];
    return {
      ...tc,
      actualResult: r ? r.actualResult : 'Test case not executed',
      status: r ? r.status : 'NOT EXECUTED',
      executionTime: r ? r.executionTime : 0,
      remarks: r ? r.remarks : 'Not reached in current execution',
    };
  });

  const summary = {
    suite: 'Appium Mobile E2E',
    framework: appiumConfig.detected.framework,
    platform: 'Android (Capacitor UiAutomator2)',
    appId: appiumConfig.detected.appId,
    apkPath: appiumConfig.apkPath,
    deviceName,
    environmentNote: envNote,
    executedAt: new Date().toISOString(),
    totalDurationSec: totalTimeSec,
    totalTests: testCases.length,
    passed: testCases.filter((t) => t.status === 'PASS').length,
    failed: testCases.filter((t) => t.status === 'FAIL').length,
    skipped: testCases.filter((t) => t.status === 'SKIPPED').length,
    notExecuted: testCases.filter((t) => t.status === 'NOT EXECUTED').length,
  };

  const resultsJsonPath = path.join(REPORTS_DIR, 'appium-results.json');
  fs.writeFileSync(resultsJsonPath, JSON.stringify({ summary, testCases }, null, 2));

  console.log('\n📊 Generating Appium Excel Report via Python openpyxl...');
  const py = spawnSync(
    process.platform === 'win32' ? 'python' : 'python3',
    [path.join(ROOT_DIR, 'scripts', 'generate-excel-reports.py'), '--target', 'appium'],
    { stdio: 'inherit' }
  );
  if (py.status !== 0) {
    console.warn('⚠️  Python Excel generator returned non-zero status. Ensure Python + openpyxl are installed.');
  }

  console.log('==============================================================');
  console.log(`Appium Total: ${summary.totalTests} | PASS: ${summary.passed} | FAIL: ${summary.failed} | SKIPPED: ${summary.skipped} | NOT EXECUTED: ${summary.notExecuted}`);
  console.log('==============================================================');

  if (summary.failed > 0) process.exit(1);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main();
}
