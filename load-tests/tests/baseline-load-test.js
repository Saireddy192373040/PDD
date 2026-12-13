import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter } from 'k6/metrics';

const TARGET_URL = (__ENV.K6_TARGET_URL || __ENV.API_BASE_URL || __ENV.WEB_BASE_URL || '').replace(/\/+$/, '');
const IS_API_TARGET = Boolean(__ENV.API_BASE_URL && TARGET_URL === __ENV.API_BASE_URL.replace(/\/+$/, ''));
const API_ANON_KEY = __ENV.API_ANON_KEY || __ENV.VITE_SUPABASE_ANON_KEY || '';
const VUS = Number(__ENV.K6_VUS || 100);
const DURATION = __ENV.K6_DURATION || '60s';

// Track HTTP status codes cleanly
const status200 = new Counter('http_status_200');
const status2xx = new Counter('http_status_2xx');
const status3xx = new Counter('http_status_3xx');
const status4xx = new Counter('http_status_4xx');
const status5xx = new Counter('http_status_5xx');
const statusOther = new Counter('http_status_other');

export const options = {
  vus: VUS,
  duration: DURATION,
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['avg<500', 'p(95)<1000'],
  },
};

const WEB_ROUTES = ['/', '/index.html', '/manifest.json', '/sw.js'];
const API_ROUTES = [
  '/rest/v1/products?select=id,name,price&limit=10',
  '/rest/v1/market_prices?select=id,crop,price&limit=10',
  '/rest/v1/community_posts?select=id,author,likes&limit=10',
];

export default function () {
  if (!TARGET_URL) {
    throw new Error('K6_TARGET_URL / API_BASE_URL / WEB_BASE_URL is not configured.');
  }

  const routes = IS_API_TARGET ? API_ROUTES : WEB_ROUTES;
  const route = routes[__ITER % routes.length];
  const headers = API_ANON_KEY
    ? { apikey: API_ANON_KEY, Authorization: `Bearer ${API_ANON_KEY}` }
    : {};

  const res = http.get(`${TARGET_URL}${route}`, {
    headers,
    tags: { endpoint: route },
    timeout: '10s',
  });

  if (res.status === 200) status200.add(1);
  if (res.status >= 200 && res.status < 300) status2xx.add(1);
  else if (res.status >= 300 && res.status < 400) status3xx.add(1);
  else if (res.status >= 400 && res.status < 500) status4xx.add(1);
  else if (res.status >= 500) status5xx.add(1);
  else statusOther.add(1);

  check(res, {
    'status is 2xx': (r) => r.status >= 200 && r.status < 300,
    'body is non-empty': (r) => Boolean(r.body && r.body.length > 0),
  });

  sleep(0.05);
}

export function handleSummary(data) {
  const outPath = __ENV.K6_SUMMARY_PATH || 'reports/k6-summary.json';
  return {
    [outPath]: JSON.stringify(data, null, 2),
  };
}
