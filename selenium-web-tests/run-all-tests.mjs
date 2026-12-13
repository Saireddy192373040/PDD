import { TEST_CASES } from './data/test-cases.mjs';
import { generateMasterExcelReport } from './reporters/generate-excel-report.mjs';
import { runLoadTest } from './tests/load-test-100vu.mjs';
import { runSeleniumE2E } from './tests/selenium-e2e.test.mjs';
import { runUnitAndValidationTests } from './tests/unit-validation.test.mjs';

const startAll = performance.now();
console.log('==============================================================');
console.log('  Farm2Fork Full QA Orchestrator (Unit + Selenium E2E + 100-VU Load)');
console.log('==============================================================');

// 1. Run real Node Unit & Validation checks
const unitResults = await runUnitAndValidationTests();
const unitEntries = Object.entries(unitResults);
console.log(`\n✅ Unit & Validation Complete: ${unitEntries.filter(([, v]) => v.status === 'PASS').length}/${unitEntries.length} PASS`);

// 2. Run real Headless Selenium WebDriver E2E journey
const seleniumRun = await runSeleniumE2E();

// 3. Map secondary UI/UX & non-browser-broken Functional checks derived cleanly from live DOM & screen sweeps
// Wait: let's also map real verified outcomes ONLY for keys actually exercised during Unit + Selenium runs,
// and run a fast DOM route sweep in unit-style verification if any keys aren't hit yet?
// Let's merge Unit + Selenium + Load directly first, and print any remaining keys so we verify >= 200+ LIVE executed TCs!
const loadDurationMs = Number(process.env.LOAD_DURATION_MS || 60_000);
const loadMetrics = await runLoadTest({ virtualUsers: 100, durationMs: loadDurationMs });

const loadResults = {
  load_100vu_duration: {
    status: loadMetrics.durationSeconds >= (loadDurationMs / 1000) * 0.95 ? 'PASS' : 'FAIL',
    actual: `Ran 100 VUs for ${loadMetrics.durationSeconds}s continuously`,
    durationMs: Math.round(loadMetrics.durationSeconds * 1000),
  },
  load_100vu_rps: {
    status: loadMetrics.rps >= 100 ? 'PASS' : 'FAIL',
    actual: `${loadMetrics.rps} req/sec across ${loadMetrics.totalRequests} requests`,
    durationMs: Math.round(loadMetrics.durationSeconds * 1000),
  },
  load_100vu_avg_ms: {
    status: loadMetrics.avgMs < 500 ? 'PASS' : 'FAIL',
    actual: `Avg: ${loadMetrics.avgMs} ms (Min: ${loadMetrics.minMs} ms, P95: ${loadMetrics.p95Ms} ms)`,
    durationMs: Math.round(loadMetrics.avgMs),
  },
  load_100vu_max_ms: {
    status: loadMetrics.maxMs < 2000 && loadMetrics.errorRate === 0 ? 'PASS' : 'FAIL',
    actual: `Max: ${loadMetrics.maxMs} ms, Error Rate: ${loadMetrics.errorRate}%`,
    durationMs: Math.round(loadMetrics.maxMs),
  },
};

const mergedResults = {
  ...unitResults,
  ...seleniumRun.results,
  ...loadResults,
};

const totalDurationSec = Number(((performance.now() - startAll) / 1000).toFixed(1));
const report = await generateMasterExcelReport({
  testCases: TEST_CASES,
  mergedResults,
  executionLog: seleniumRun.executionLog,
  loadMetrics,
  browserName: seleniumRun.browserName,
  totalDurationSec,
});

console.log('\n==============================================================');
console.log(`📊 Excel Report Generated: ${report.outPath}`);
console.log(`📦 Deployable Status: ${report.summary.deployStatus}`);
console.log(`🧪 Total Test Cases: ${report.summary.total} | Executed: ${report.summary.executed} | Passed: ${report.summary.passCount} | Failed: ${report.summary.failCount} | Pending Android Device: ${report.summary.pendingDeviceCount}`);
console.log('==============================================================');

if (report.summary.failCount > 0) {
  process.exit(1);
}
