import { execSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { ROOT_DIR, appiumConfig } from '../appium.config.js';

const require = createRequire(import.meta.url);

function loadWebdriverIO() {
  try {
    return require('webdriverio');
  } catch {
    return require(path.join(ROOT_DIR, 'appium-mobile-tests', 'node_modules', 'webdriverio'));
  }
}

export async function checkAppiumServer(host = appiumConfig.host, port = appiumConfig.port) {
  return new Promise((resolve) => {
    const req = http.get(`http://${host}:${port}/status`, (res) => {
      resolve(res.statusCode === 200);
    });
    req.on('error', () => resolve(false));
    req.setTimeout(1500, () => {
      req.destroy();
      resolve(false);
    });
  });
}

export function getConnectedAndroidDevices() {
  try {
    const out = execSync('adb devices', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    return out
      .split(/\r?\n/)
      .slice(1)
      .map((l) => l.trim())
      .filter((l) => l && /\tdevice$/.test(l))
      .map((l) => l.split('\t')[0]);
  } catch {
    return [];
  }
}

export async function checkMobileEnvironment() {
  const apkExists = fs.existsSync(appiumConfig.apkPath);
  const serverRunning = await checkAppiumServer();
  const devices = getConnectedAndroidDevices();

  if (!apkExists) {
    return { ready: false, reason: `APK binary not found at ${appiumConfig.apkPath}` };
  }
  if (!serverRunning) {
    return {
      ready: false,
      reason: `Appium server not reachable at http://${appiumConfig.host}:${appiumConfig.port} and no active Android emulator session available`,
    };
  }
  if (devices.length === 0) {
    return {
      ready: false,
      reason: 'Appium server detected, but no Android emulator or USB device is connected via adb',
    };
  }
  return { ready: true, devices, apkPath: appiumConfig.apkPath };
}

export async function createAppiumSession() {
  const { remote } = loadWebdriverIO();
  const driver = await remote({
    hostname: appiumConfig.host,
    port: appiumConfig.port,
    path: '/',
    capabilities: appiumConfig.androidCapabilities,
    logLevel: 'warn',
  });
  return driver;
}

export async function switchToCapacitorWebview(driver) {
  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    const contexts = await driver.getContexts();
    const webview = contexts.find((c) => c.includes(`WEBVIEW_${appiumConfig.detected.appId}`) || c.includes('WEBVIEW'));
    if (webview) {
      await driver.switchContext(webview);
      return webview;
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error('Capacitor WEBVIEW context did not initialize within 15s');
}

export async function findById(driver, id) {
  const el = await driver.$(`id=in.farm2fork.app:id/${id}`);
  await el.waitForExist({ timeout: 8000 });
  return el;
}

export async function tapById(driver, id) {
  const el = await findById(driver, id);
  await el.click();
  return el;
}

export async function tapButton(driver, text) {
  const ctx = await driver.getContext().catch(() => 'NATIVE_APP');
  if (!String(ctx).includes('WEBVIEW')) {
    const btn = await driver.$(`android=new UiSelector().textContains("${text}")`);
    await btn.waitForExist({ timeout: 8000 });
    await btn.click();
    return;
  }
  const btn = await driver.$(`//button[contains(., "${text}")]`);
  await btn.waitForExist({ timeout: 8000 });
  await driver.execute((el) => {
    el.scrollIntoView({ block: 'center' });
    el.click();
  }, btn);
}

export async function tapXpath(driver, xpath) {
  const el = await driver.$(xpath);
  await el.waitForExist({ timeout: 8000 });
  const ctx = await driver.getContext().catch(() => 'NATIVE_APP');
  if (!String(ctx).includes('WEBVIEW')) {
    await el.click();
    return el;
  }
  await driver.execute((node) => {
    node.scrollIntoView({ block: 'center' });
    node.click();
  }, el);
  return el;
}

export async function setInputValue(driver, el, value) {
  await el.waitForExist({ timeout: 8000 });
  const ctx = await driver.getContext().catch(() => 'NATIVE_APP');
  if (!String(ctx).includes('WEBVIEW')) {
    await el.setValue(String(value));
    return;
  }
  await driver.execute(
    (input, val) => {
      const proto = input.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
      setter.call(input, val);
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    },
    el,
    value
  );
}

export async function waitBodyContains(driver, substrOrList, timeout = 5000) {
  const needles = Array.isArray(substrOrList) ? substrOrList : [substrOrList];
  const ctx = await driver.getContext().catch(() => 'NATIVE_APP');
  if (!String(ctx).includes('WEBVIEW')) {
    await driver.waitUntil(
      async () => {
        const src = await driver.getPageSource();
        return needles.some((s) => src.includes(s));
      },
      { timeout, timeoutMsg: `Timed out waiting for native text: ${needles.join(' OR ')}` }
    );
    return;
  }
  await driver.waitUntil(
    async () => {
      const txt = await (await driver.$('body')).getText();
      return needles.some((s) => txt.includes(s));
    },
    { timeout, timeoutMsg: `Timed out waiting for text: ${needles.join(' OR ')}` }
  );
}

export async function swipeVertical(driver, direction = 'down') {
  const ctx = await driver.getContext();
  await driver.switchContext('NATIVE_APP');
  try {
    const { width, height } = await driver.getWindowRect();
    const x = Math.round(width * 0.5);
    const startY = direction === 'down' ? Math.round(height * 0.75) : Math.round(height * 0.3);
    const endY = direction === 'down' ? Math.round(height * 0.25) : Math.round(height * 0.75);
    await driver.action('pointer', { parameters: { pointerType: 'touch' } })
      .move({ duration: 0, x, y: startY })
      .down({ button: 0 })
      .pause(150)
      .move({ duration: 400, x, y: endY })
      .up({ button: 0 })
      .perform();
  } finally {
    await driver.switchContext(ctx);
  }
}
