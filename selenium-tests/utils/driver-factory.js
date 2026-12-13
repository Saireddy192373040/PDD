import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { ROOT_DIR, seleniumConfig } from '../selenium.config.js';

const require = createRequire(import.meta.url);

function loadSeleniumModule(subpath = 'selenium-webdriver') {
  try {
    return require(subpath);
  } catch {
    const fallback = path.join(ROOT_DIR, 'selenium-web-tests', 'node_modules', subpath);
    return require(fallback);
  }
}

const sw = loadSeleniumModule('selenium-webdriver');
const chrome = loadSeleniumModule('selenium-webdriver/chrome.js');
const edge = loadSeleniumModule('selenium-webdriver/edge.js');

export const { Builder, By, Key, until } = sw;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
};

export function startAppServer() {
  const distDir = path.join(ROOT_DIR, 'dist');
  if (!fs.existsSync(path.join(distDir, 'index.html'))) {
    throw new Error('dist/index.html not found. Run `npm run build` before Selenium tests.');
  }

  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const reqPath = (req.url || '/').split('?')[0];
      if (reqPath === '/mobile-standalone') {
        const mobPath = path.join(ROOT_DIR, 'Farm2Fork_Mobile_App.html');
        if (fs.existsSync(mobPath)) {
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          fs.createReadStream(mobPath).pipe(res);
          return;
        }
      }
      let filePath = path.join(distDir, reqPath === '/' ? 'index.html' : reqPath);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(distDir, 'index.html');
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

function findCachedChromeDriver() {
  const platformDir = process.platform === 'win32' ? 'win64' : 'linux64';
  const exeName = process.platform === 'win32' ? 'chromedriver.exe' : 'chromedriver';
  const base = path.join(os.homedir(), '.cache', 'selenium', 'chromedriver', platformDir);
  if (!fs.existsSync(base)) return null;
  const dirs = fs.readdirSync(base).sort().reverse();
  for (const d of dirs) {
    const exe = path.join(base, d, exeName);
    if (fs.existsSync(exe)) return exe;
  }
  return null;
}

export async function createBrowserSession(preferredBrowser = seleniumConfig.browser) {
  const args = [
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--disable-gpu',
    `--window-size=${seleniumConfig.viewport.width},${seleniumConfig.viewport.height}`,
  ];
  if (seleniumConfig.headless) args.unshift('--headless=new');

  if (preferredBrowser === 'edge') {
    const opts = new edge.Options();
    opts.addArguments(...args);
    const driver = await new Builder().forBrowser('MicrosoftEdge').setEdgeOptions(opts).build();
    await configureTimeouts(driver);
    return { driver, browserName: 'Microsoft Edge (Headless)' };
  }

  try {
    const opts = new chrome.Options();
    opts.addArguments(...args);
    const cachedExe = findCachedChromeDriver();
    const builder = new Builder().forBrowser('chrome').setChromeOptions(opts);
    if (cachedExe) builder.setChromeService(new chrome.ServiceBuilder(cachedExe));
    const driver = await builder.build();
    await configureTimeouts(driver);
    return { driver, browserName: seleniumConfig.headless ? 'Chrome (Headless)' : 'Chrome' };
  } catch (chromeErr) {
    try {
      const opts = new edge.Options();
      opts.addArguments(...args);
      const driver = await new Builder().forBrowser('MicrosoftEdge').setEdgeOptions(opts).build();
      await configureTimeouts(driver);
      return { driver, browserName: 'Microsoft Edge (Fallback)' };
    } catch {
      throw chromeErr;
    }
  }
}

async function configureTimeouts(driver) {
  await driver.manage().setTimeouts({
    implicit: seleniumConfig.implicitWaitMs,
    pageLoad: seleniumConfig.pageLoadTimeoutMs,
  });
}

export async function checkEdgeAvailability() {
  try {
    const { driver, browserName } = await createBrowserSession('edge');
    await driver.quit();
    return { available: true, browserName };
  } catch (err) {
    return { available: false, reason: err instanceof Error ? err.message : String(err) };
  }
}
