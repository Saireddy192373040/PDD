# Farm2Fork K6 Baseline & Load Testing Suite

Non-destructive **K6** performance & baseline load test running **100 concurrent Virtual Users for 60 seconds** (`100 VUs x 60s`).

## Measured Metrics
1. Total Requests & Requests Per Second (RPS)
2. Average, Minimum, Maximum, Median, 90th Percentile, and 95th Percentile Response Time
3. Failed Requests, Error Rate %, and HTTP Status Codes
4. Data Received & Data Sent
5. Configurable K6 Threshold Results (`http_req_failed < 1%`, `avg < 500ms`, `p(95) < 1000ms`)

## Reports Generated
- `load-tests/reports/load-test-report.xlsx` (`Performance Summary`, `Request Metrics`, `Response Time Metrics`, `HTTP Status Codes`, `Threshold Results`)
- `load-tests/reports/load-test-report.md`

## Running Locally
```bash
# Requires k6 installed (https://k6.io/docs/get-started/installation/)
# Target WEB_BASE_URL or API_BASE_URL from .env, or pass LOAD_AUTO_SERVE=true after npm run build:
cd load-tests
LOAD_AUTO_SERVE=true npm test
```
If no target URL is reachable or `k6` is unavailable locally, the runner marks the execution as `SKIPPED` without fabricating metrics.
