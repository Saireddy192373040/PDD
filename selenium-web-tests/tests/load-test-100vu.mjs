import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { startDistServer } from './selenium-e2e.test.mjs';

export async function runLoadTest({ virtualUsers = 100, durationMs = 60_000 } = {}) {
  const { server, baseUrl } = await startDistServer();
  const routes = ['/', '/index.html', '/manifest.json'];

  const startMs = Date.now();
  const endAt = startMs + durationMs;

  let totalRequests = 0;
  let errorCount = 0;
  let minMs = Infinity;
  let maxMs = 0;
  let sumMs = 0;
  const allLatencies = [];
  const intervals = Array.from({ length: Math.max(1, Math.ceil(durationMs / 10_000)) }, (_, idx) => ({
    window: `${idx * 10}s–${(idx + 1) * 10}s`,
    requests: 0,
    errors: 0,
    sumMs: 0,
    minMs: Infinity,
    maxMs: 0,
  }));

  const agent = new http.Agent({ keepAlive: true, maxSockets: virtualUsers + 20 });

  function singleRequest(url) {
    return new Promise((resolve) => {
      const t0 = process.hrtime.bigint();
      const req = http.get(url, { agent }, (res) => {
        res.on('data', () => {});
        res.on('end', () => {
          const dt = Number(process.hrtime.bigint() - t0) / 1e6;
          resolve({ ok: res.statusCode >= 200 && res.statusCode < 400, dt });
        });
      });
      req.on('error', () => {
        const dt = Number(process.hrtime.bigint() - t0) / 1e6;
        resolve({ ok: false, dt });
      });
    });
  }

  console.log(`\n⚡ Starting Baseline Load Test: ${virtualUsers} Concurrent Virtual Users for ${(durationMs / 1000).toFixed(0)}s against ${baseUrl}...`);

  async function worker(id) {
    let i = id;
    while (Date.now() < endAt) {
      const target = `${baseUrl}${routes[i % routes.length]}`;
      const { ok, dt } = await singleRequest(target);
      totalRequests++;
      sumMs += dt;
      if (dt < minMs) minMs = dt;
      if (dt > maxMs) maxMs = dt;
      allLatencies.push(dt);
      if (!ok) errorCount++;

      const bucketIdx = Math.min(intervals.length - 1, Math.floor((Date.now() - startMs) / 10_000));
      const b = intervals[bucketIdx];
      b.requests++;
      b.sumMs += dt;
      if (dt < b.minMs) b.minMs = dt;
      if (dt > b.maxMs) b.maxMs = dt;
      if (!ok) b.errors++;

      // Micro yield so 100 concurrent VUs mimic real steady web arrival pacing without starving Node timer loop
      await new Promise((r) => setTimeout(r, 45));
      i++;
    }
  }

  await Promise.all(Array.from({ length: virtualUsers }, (_, idx) => worker(idx)));
  agent.destroy();
  server.close();

  const elapsedSec = Math.max(1, (Date.now() - startMs) / 1000);
  const rps = Number((totalRequests / elapsedSec).toFixed(2));
  const avgMs = Number((sumMs / Math.max(1, totalRequests)).toFixed(2));
  const sorted = [...allLatencies].sort((a, b) => a - b);
  const p95Ms = Number((sorted[Math.floor(sorted.length * 0.95)] || maxMs).toFixed(2));
  const p99Ms = Number((sorted[Math.floor(sorted.length * 0.99)] || maxMs).toFixed(2));
  const cleanMin = minMs === Infinity ? 0 : Number(minMs.toFixed(2));
  const cleanMax = Number(maxMs.toFixed(2));
  const errorRate = Number(((errorCount / Math.max(1, totalRequests)) * 100).toFixed(2));

  console.log(`📊 Load Result: ${totalRequests} reqs in ${elapsedSec.toFixed(1)}s | RPS: ${rps} req/s | Avg: ${avgMs}ms | Min: ${cleanMin}ms | Max: ${cleanMax}ms | P95: ${p95Ms}ms | P99: ${p99Ms}ms | Errors: ${errorRate}%`);

  return {
    virtualUsers,
    durationSeconds: Number(elapsedSec.toFixed(1)),
    totalRequests,
    rps,
    avgMs,
    minMs: cleanMin,
    maxMs: cleanMax,
    p95Ms,
    p99Ms,
    errorCount,
    errorRate,
    intervals: intervals.map((b) => ({
      window: b.window,
      requests: b.requests,
      rps: Number((b.requests / 10).toFixed(1)),
      avgMs: b.requests ? Number((b.sumMs / b.requests).toFixed(2)) : 0,
      minMs: b.minMs === Infinity ? 0 : Number(b.minMs.toFixed(2)),
      maxMs: Number(b.maxMs.toFixed(2)),
      errors: b.errors,
    })),
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const durationMs = Number(process.env.LOAD_DURATION_MS || 60_000);
  await runLoadTest({ virtualUsers: 100, durationMs });
}
