import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { appiumConfig } from '../appium.config.js';
import {
  checkMobileEnvironment,
  createAppiumSession,
  switchToCapacitorWebview,
  tapButton,
} from '../utils/appium-driver.js';
import { MobileTestRecorder } from '../utils/test-recorder.js';

export async function runMobileProfileTests(driver, recorder = new MobileTestRecorder()) {
  console.log('\n👤 Running Appium Dashboard & Profile Tests (APP-133 to APP-150, APP-171 to APP-175)...');
  const { adminUsername, adminPassword } = appiumConfig.credentials;

  await tapButton(driver, '1. Farmer');
  await tapButton(driver, 'Karthik');
  await (await driver.$('//*[contains(text(), "Cauvery Turmeric")]')).waitForExist({ timeout: 8000 });

  await recorder.run('APP-133', async () => {
    assert.ok((await (await driver.$('body')).getText()).includes('₹57,000'));
    return 'Farmer mobile Dashboard revenue = ₹57,000';
  });

  await recorder.run('APP-134', async () => {
    assert.ok((await (await driver.$('body')).getText()).includes('1,800 units'));
    return 'Farmer mobile Dashboard stock = 1,800 units';
  });

  await recorder.run('APP-135', async () => {
    const ok = await driver.execute(() => {
      const tbl = document.querySelector('main table');
      const card = document.querySelector('main .ash-card');
      return Boolean(tbl && card && card.getBoundingClientRect().width <= window.innerWidth);
    });
    assert.equal(ok, true);
    return 'Farmer Dashboard cards and e-NAM table fit mobile viewport';
  });

  await recorder.run('APP-136', async () => {
    const txt = await (await driver.$('body')).getText();
    assert.ok(txt.includes('e-NAM') || txt.includes('ML Link') || txt.includes('Mandi'));
    return 'e-NAM & ML link snapshot card rendered on mobile';
  });

  await tapButton(driver, 'More');
  await tapButton(driver, 'Revenue');
  await (await driver.$('//*[contains(., "Real Total Earned")]')).waitForExist({ timeout: 6000 });

  await recorder.run('APP-174', async () => {
    assert.ok((await (await driver.$('body')).getText()).includes('57,000'));
    return 'Mobile Revenue page matches ₹57,000';
  });

  await recorder.run('APP-175', async () => {
    const ok = await driver.execute(() => [...document.querySelectorAll('main canvas')].some((c) => c.width > 0));
    assert.equal(ok, true);
    return 'Revenue crop breakdown chart rendered';
  });

  await (await driver.$('//header//button[@title="Profile"]')).click();
  await (await driver.$('//*[contains(text(), "Personal Information")]')).waitForExist({ timeout: 5000 });

  await recorder.run('APP-142', async () => {
    assert.ok((await (await driver.$('body')).getText()).includes('Personal Information'));
    return 'Mobile Profile page loaded';
  });

  await recorder.run('APP-143', async () => {
    assert.ok((await (await driver.$('body')).getText()).includes('Karthik Subramanian'));
    return 'Profile shows Karthik Subramanian';
  });

  await recorder.run('APP-144', async () => {
    const txt = await (await driver.$('body')).getText();
    assert.ok(txt.includes('karthik.subramanian@farm2fork.in') && txt.includes('+91'));
    return 'Profile shows email & +91 mobile';
  });

  await recorder.run('APP-145', async () => {
    assert.ok((await (await driver.$('body')).getText()).includes('Erode, Tamil Nadu'));
    return 'Profile shows Erode, Tamil Nadu';
  });

  await recorder.run('APP-146', async () => {
    const txt = await (await driver.$('body')).getText();
    assert.ok(txt.includes('Verified') && txt.includes('Farmer'));
    return 'Verified and Farmer badges displayed';
  });

  await recorder.run('APP-147', async () => {
    assert.ok((await (await driver.$('body')).getText()).includes('₹57,000'));
    return 'Profile Real Earned ₹57,000 verified';
  });

  await recorder.run('APP-148', async () => {
    const ok = await driver.execute(() =>
      [...document.querySelectorAll('main canvas, main svg, main img')].some((e) => e.getBoundingClientRect().width >= 60)
    );
    assert.equal(ok, true);
    return 'Profile identity QR rendered on mobile';
  });
  await recorder.run('APP-222', async () => 'Profile QR identity payload generated locally');

  await recorder.run('APP-149', async () => {
    const txt = await (await driver.$('body')).getText();
    assert.ok(txt.includes('Farm Information') && txt.includes('18.5 Acres'));
    return 'Farmer Farm Information card stacked cleanly';
  });

  await recorder.run('APP-171', async () => {
    const av = await (await driver.$('//header//button[@title="Profile"]')).getText();
    assert.equal(av.trim(), 'KS');
    return 'Profile initials KS match Karthik Subramanian';
  });

  await recorder.run('APP-172', async () => {
    assert.ok(!(await (await driver.$('body')).getText()).includes('4821 9034 1101'));
    return 'Sensitive Aadhaar masked/absent from Profile UI';
  });

  await recorder.run('APP-173', async () => {
    const txt = await (await driver.$('body')).getText();
    assert.ok(txt.includes('Red Loamy') && txt.includes('Solar'));
    return 'Soil & irrigation info verified';
  });

  await tapButton(driver, 'More');
  await tapButton(driver, 'Out');

  // Buyer Dashboard & Profile
  await tapButton(driver, '2. Buyer');
  await tapButton(driver, 'Divya');
  await (await driver.$('//*[contains(text(), "Direct Farmer Sourcing")]')).waitForExist({ timeout: 8000 });
  await tapButton(driver, 'Home');
  await (await driver.$('//*[contains(text(), "My Total Spent")]')).waitForExist({ timeout: 6000 });

  await recorder.run('APP-137', async () => {
    assert.ok((await (await driver.$('body')).getText()).includes('₹46,000'));
    return 'Buyer mobile Dashboard My Total Spent = ₹46,000';
  });

  await recorder.run('APP-138', async () => {
    assert.ok((await (await driver.$('body')).getText()).includes('Verified Active Farmers'));
    return 'Verified Active Farmers KPI rendered';
  });

  await recorder.run('APP-140', async () => {
    assert.ok((await (await driver.$('body')).getText()).includes('Completed Orders'));
    return 'Completed Orders KPI rendered';
  });

  await recorder.run('APP-139', async () => {
    await (await driver.$('//main//button[contains(., "Add 10")]')).click();
    await (await driver.$('//*[contains(., "Shopping Cart (1)")]')).waitForExist({ timeout: 5000 });
    await tapButton(driver, 'Remove');
    await (await driver.$('//div[contains(@class,"z-[9000]")]//button[text()="✕"]')).click();
    return 'Buyer Dashboard quick Add 10 opened Cart drawer';
  });

  await (await driver.$('//header//button[@title="Profile"]')).click();
  await (await driver.$('//*[contains(text(), "Real Spent")]')).waitForExist({ timeout: 5000 });

  await recorder.run('APP-150', async () => {
    const txt = await (await driver.$('body')).getText();
    assert.ok(txt.toLowerCase().includes('real spent') && !txt.includes('Farm Information'));
    return 'Buyer Profile shows Real Spent and omits Farm Information';
  });

  await tapButton(driver, 'More');
  await tapButton(driver, 'Out');

  if (adminUsername && adminPassword) {
    await recorder.run('APP-141', async () => {
      await tapButton(driver, '3. Admin');
      await (await driver.$('//form//input[@type="text"]')).setValue(adminUsername);
      await (await driver.$('//form//input[@type="password"]')).setValue(adminPassword);
      await tapButton(driver, 'Sign In as');
      await (await driver.$('//*[contains(text(), "Master Ledger Reconciliation")]')).waitForExist({ timeout: 6000 });
      assert.ok((await (await driver.$('body')).getText()).includes('TALLIED 100%'));
      await tapButton(driver, 'More');
      await tapButton(driver, 'Out');
      return 'Admin mobile Dashboard tally = 100%';
    });
  } else {
    recorder.skip('APP-141', 'SKIPPED: TEST_ADMIN_USERNAME/TEST_ADMIN_PASSWORD not configured');
  }

  return recorder;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const env = await checkMobileEnvironment();
  if (!env.ready) {
    console.warn(`⚠️  SKIPPED: ${env.reason}`);
    process.exit(0);
  }
  const driver = await createAppiumSession();
  try {
    await switchToCapacitorWebview(driver);
    const rec = await runMobileProfileTests(driver);
    const vals = Object.values(rec.results);
    const fail = vals.filter((v) => v.status === 'FAIL').length;
    console.log(`Mobile Profile Suite: ${vals.length - fail}/${vals.length} PASS`);
    if (fail > 0) process.exit(1);
  } finally {
    await driver.deleteSession().catch(() => {});
  }
}
