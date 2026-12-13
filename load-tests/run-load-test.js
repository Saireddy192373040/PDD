import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const REPORTS_DIR = path.join(__dirname, 'reports');

function loadEnv() {
  const envPath = path.join(ROOT, '.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const eq = t.indexOf('=');
    if (eq === -1) continue;
    const k = t.slice(0, eq).trim();
    const v = t.slice(eq + 1).trim();
    if (k && process.env[k] === undefined) process.env[k] = v;
  }
}

loadEnv();

function preloadDistFiles(dir, baseDir = dir, cache = new Map()) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      preloadDistFiles(full, baseDir, cache);
    } else {
      const rel = '/' + path.relative(baseDir, full).replace(/\\/g, '/');
      cache.set(rel, fs.readFileSync(full));
    }
  }
  return cache;
}

function startLocalDistServer() {
  const distDir = path.join(ROOT, 'dist');
  if (!fs.existsSync(path.join(distDir, 'index.html'))) return null;
  const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.ico': 'image/x-icon',
  };
  const cache = preloadDistFiles(distDir);
  const indexBuf = cache.get('/index.html');
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const reqPath = (req.url || '/').split('?')[0];
      const normalized = reqPath === '/' ? '/index.html' : reqPath;
      const hit = cache.get(normalized);
      const buf = hit || indexBuf;
      const ext = path.extname(hit ? normalized : '/index.html').toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Content-Length': buf.length,
      });
      res.end(buf);
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, url: `http://127.0.0.1:${addr.port}` });
    });
  });
}

function runK6Async(scriptPath, env) {
  return new Promise((resolve, reject) => {
    const child = spawn(
      'k6',
      ['run', '--summary-trend-stats=avg,min,med,max,p(90),p(95),p(99)', scriptPath],
      {
        cwd: __dirname,
        stdio: 'inherit',
        env,
      }
    );
    child.on('error', reject);
    child.on('close', (code) => resolve({ status: code ?? 1 }));
  });
}

async function isReachable(url) {
  if (!url) return false;
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(2500) });
    return r.ok;
  } catch {
    return false;
  }
}

function hasK6Binary() {
  const res = spawnSync('k6', ['version'], { encoding: 'utf8' });
  return res.status === 0;
}

function writeMarkdownReport(payload) {
  const mdPath = path.join(REPORTS_DIR, 'load-test-report.md');
  const m = payload.metrics;
  const lines = [
    '# Farm2Fork Baseline & Load Test Report (K6)',
    '',
    `- **Generated At:** ${payload.executedAt}`,
    `- **Execution Status:** **${payload.status}**`,
    `- **Target URL:** ${payload.targetUrl || 'Not Configured'}`,
    `- **Virtual Users (VUs):** ${payload.virtualUsers}`,
    `- **Configured Duration:** ${payload.duration}`,
    `- **Reason / Notes:** ${payload.reason}`,
    '',
  ];

  if (payload.status === 'SKIPPED') {
    lines.push('## Skipped Execution Details', '', `> ${payload.reason}`, '', 'No synthetic load metrics were fabricated.');
  } else {
    lines.push(
      '## Measured Performance Metrics',
      '',
      '| Metric | Measured Value |',
      '| --- | --- |',
      `| Total Requests | ${m.totalRequests} |`,
      `| Requests Per Second (RPS) | ${m.rps} req/s |`,
      `| Average Response Time | ${m.avgResponseTimeMs} ms |`,
      `| Minimum Response Time | ${m.minResponseTimeMs} ms |`,
      `| Maximum Response Time | ${m.maxResponseTimeMs} ms |`,
      `| Median (p50) Response Time | ${m.medianResponseTimeMs} ms |`,
      `| 90th Percentile (p90) | ${m.p90ResponseTimeMs} ms |`,
      `| 95th Percentile (p95) | ${m.p95ResponseTimeMs} ms |`,
      `| 99th Percentile (p99) | ${m.p99ResponseTimeMs ?? 'N/A'} ms |`,
      `| Failed Requests | ${m.failedRequests} |`,
      `| Error Rate | ${m.errorRatePct}% |`,
      `| Data Received | ${m.dataReceivedBytes} bytes |`,
      `| Data Sent | ${m.dataSentBytes} bytes |`,
      '',
      '## HTTP Status Codes',
      '',
      '| Status Group | Count |',
      '| --- | --- |',
      ...Object.entries(payload.httpStatusCodes).map(([k, v]) => `| ${k} | ${v} |`),
      '',
      '## Threshold Results',
      '',
      '| Metric | Threshold | Result |',
      '| --- | --- | --- |',
      ...payload.thresholds.map((t) => `| ${t.metric} | ${t.threshold} | ${t.status} |`),
      ''
    );
  }

  fs.writeFileSync(mdPath, lines.join('\n'));
}

async function main() {
  fs.mkdirSync(REPORTS_DIR, { recursive: true });
  const vus = Number(process.env.K6_VUS || 100);
  const duration = process.env.K6_DURATION || '60s';

  let targetUrl = (process.env.API_BASE_URL || process.env.WEB_BASE_URL || '').trim();
  let localSrv = null;

  if (!targetUrl && process.env.LOAD_AUTO_SERVE === 'true') {
    localSrv = await startLocalDistServer();
    if (localSrv) targetUrl = localSrv.url;
  } else if (targetUrl && !(await isReachable(targetUrl)) && process.env.LOAD_AUTO_SERVE === 'true') {
    localSrv = await startLocalDistServer();
    if (localSrv) targetUrl = localSrv.url;
  }

  const k6Installed = hasK6Binary();
  let payload;

  try {
    if (!targetUrl) {
      payload = {
        status: 'SKIPPED',
        reason: 'SKIPPED: Neither API_BASE_URL nor WEB_BASE_URL is configured (and LOAD_AUTO_SERVE is not enabled).',
        targetUrl: '',
        virtualUsers: vus,
        duration,
        executedAt: new Date().toISOString(),
        metrics: {},
        httpStatusCodes: {},
        thresholds: [],
      };
      console.warn(`⚠️  ${payload.reason}`);
    } else if (!(await isReachable(targetUrl))) {
      payload = {
        status: 'SKIPPED',
        reason: `SKIPPED: Configured target URL (${targetUrl}) is unreachable.`,
        targetUrl,
        virtualUsers: vus,
        duration,
        executedAt: new Date().toISOString(),
        metrics: {},
        httpStatusCodes: {},
        thresholds: [],
      };
      console.warn(`⚠️  ${payload.reason}`);
    } else if (!k6Installed) {
      payload = {
        status: 'SKIPPED',
        reason: 'SKIPPED: k6 CLI binary is not installed in this local environment. K6 executes in GitHub Actions.',
        targetUrl,
        virtualUsers: vus,
        duration,
        executedAt: new Date().toISOString(),
        metrics: {},
        httpStatusCodes: {},
        thresholds: [],
      };
      console.warn(`⚠️  ${payload.reason}`);
    } else {
      console.log(`⚡ Running K6 Load Test: ${vus} VUs for ${duration} against ${targetUrl}...`);
      const summaryPath = path.join(REPORTS_DIR, 'k6-summary.json');
      const k6Run = await runK6Async(
        path.join(__dirname, 'tests', 'baseline-load-test.js'),
        {
          ...process.env,
          K6_TARGET_URL: targetUrl,
          K6_VUS: String(vus),
          K6_DURATION: duration,
          K6_SUMMARY_PATH: summaryPath,
        }
      );

      if (!fs.existsSync(summaryPath)) {
        throw new Error(`K6 exited with code ${k6Run.status} without producing k6-summary.json`);
      }

      const raw = JSON.parse(fs.readFileSync(summaryPath, 'utf8'));
      const m = raw.metrics || {};
      const reqs = m.http_reqs?.values || {};
      const dur = m.http_req_duration?.values || {};
      const failRate = m.http_req_failed?.values || {};
      const dataRecv = m.data_received?.values || {};
      const dataSent = m.data_sent?.values || {};

      const totalReqs = Number(reqs.count || 0);
      const failedCount = Number(failRate.passes || 0); // in k6 rate metric, passes = truthy failures
      const errorRatePct = Number(((failRate.rate || 0) * 100).toFixed(3));

      const thresholdRows = [];
      for (const [metricName, metricObj] of Object.entries(m)) {
        if (metricObj.thresholds) {
          for (const [expr, thObj] of Object.entries(metricObj.thresholds)) {
            thresholdRows.push({
              metric: metricName,
              threshold: expr,
              status: thObj.ok ? 'PASS' : 'FAIL',
            });
          }
        }
      }

      const allPassed = thresholdRows.every((t) => t.status === 'PASS') && k6Run.status === 0;
      payload = {
        status: allPassed ? 'PASS' : 'FAIL',
        reason: `Executed K6 ${vus} VUs for ${duration} against ${targetUrl}`,
        targetUrl,
        virtualUsers: vus,
        duration,
        executedAt: new Date().toISOString(),
        metrics: {
          totalRequests: totalReqs,
          rps: Number((reqs.rate || 0).toFixed(2)),
          avgResponseTimeMs: Number((dur.avg || 0).toFixed(2)),
          minResponseTimeMs: Number((dur.min || 0).toFixed(2)),
          maxResponseTimeMs: Number((dur.max || 0).toFixed(2)),
          medianResponseTimeMs: Number((dur.med || 0).toFixed(2)),
          p90ResponseTimeMs: Number((dur['p(90)'] || 0).toFixed(2)),
          p95ResponseTimeMs: Number((dur['p(95)'] || 0).toFixed(2)),
          p99ResponseTimeMs: Number((dur['p(99)'] || 0).toFixed(2)),
          failedRequests: failedCount,
          errorRatePct,
          dataReceivedBytes: Number(dataRecv.count || 0),
          dataSentBytes: Number(dataSent.count || 0),
        },
        httpStatusCodes: {
          '200 OK': Number(m.http_status_200?.values?.count || 0),
          '2xx Success': Number(m.http_status_2xx?.values?.count || 0),
          '3xx Redirect': Number(m.http_status_3xx?.values?.count || 0),
          '4xx Client Error': Number(m.http_status_4xx?.values?.count || 0),
          '5xx Server Error': Number(m.http_status_5xx?.values?.count || 0),
          Other: Number(m.http_status_other?.values?.count || 0),
        },
        thresholds: thresholdRows,
      };
    }
  } finally {
    if (localSrv) localSrv.server.close();
  }

  fs.writeFileSync(path.join(REPORTS_DIR, 'load-results.json'), JSON.stringify(payload, null, 2));
  writeMarkdownReport(payload);

  console.log('📊 Generating Load Test Excel Report via Python openpyxl...');
  spawnSync(
    process.platform === 'win32' ? 'python' : 'python3',
    [path.join(ROOT, 'scripts', 'generate-excel-reports.py'), '--target', 'load'],
    { stdio: 'inherit' }
  );

  if (payload.status === 'FAIL') process.exit(1);
}

await main();
