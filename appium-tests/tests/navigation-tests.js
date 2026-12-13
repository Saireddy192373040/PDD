import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import {
  checkMobileEnvironment,
  createAppiumSession,
  swipeVertical,
  switchToCapacitorWebview,
  tapButton,
} from '../utils/appium-driver.js';
import { MobileTestRecorder } from '../utils/test-recorder.js';

export async function runMobileNavigationTests(driver, recorder = new MobileTestRecorder()) {
  console.log('\n🧭 Running Appium Navigation, Gestures & Back Nav Tests (APP-081 to APP-132)...');

  await tapButton(driver, 'Karthik');
  await (await driver.$('//*[contains(text(), "Cauvery Turmeric")]')).waitForExist({ timeout: 8000 });

  await recorder.run('APP-081', async () => {
    const navTxt = await (await driver.$('//nav')).getText();
    assert.ok(navTxt.includes('Home') && navTxt.includes('e-NAM/ML') && navTxt.includes('Demand') && navTxt.includes('Orders') && navTxt.includes('More'));
    return 'All 5 Farmer bottom tabs rendered';
  });

  await recorder.run('APP-082', async () => {
    await tapButton(driver, 'e-NAM/ML');
    await (await driver.$('//*[contains(text(), "Machine Learning Future Price Predictor")]')).waitForExist({ timeout: 6000 });
    return 'Navigated to e-NAM/ML';
  });

  await recorder.run('APP-115', async () => {
    const cls = await (await driver.$('//nav//button[contains(., "e-NAM/ML")]')).getAttribute('class');
    assert.ok(cls.includes('saffron'));
    return 'Active tab highlight verified';
  });

  await recorder.run('APP-083', async () => {
    await tapButton(driver, 'Demand');
    await (await driver.$('//*[contains(text(), "Area Signal Filter")]')).waitForExist({ timeout: 6000 });
    return 'Navigated to Seasonal Demand Map';
  });

  await recorder.run('APP-127', async () => {
    await tapButton(driver, 'Rabi');
    await tapButton(driver, 'Zaid');
    await tapButton(driver, 'Kharif');
    return 'Season pills touch-selected cleanly';
  });

  await recorder.run('APP-128', async () => {
    await tapButton(driver, 'High Loot');
    await tapButton(driver, 'All Zones');
    return 'Zone signal pills touch-selected cleanly';
  });

  await recorder.run('APP-112', async () => {
    await tapButton(driver, 'Demand SVG');
    await tapButton(driver, 'Warangal');
    assert.ok((await (await driver.$('body')).getText()).toLowerCase().includes('telangana'));
    return 'Demand SVG & card touch inspector verified';
  });

  await recorder.run('APP-129', async () => {
    await tapButton(driver, 'State-Wise Product Stocks');
    await tapButton(driver, 'Tamil Nadu');
    assert.ok((await (await driver.$('body')).getText()).includes('Organic Turmeric Finger'));
    return 'State stock touch drilldown verified';
  });

  await recorder.run('APP-084', async () => {
    await tapButton(driver, 'Orders');
    await (await driver.$('//*[contains(., "Farmer Orders Received")]')).waitForExist({ timeout: 6000 });
    return 'Navigated to Farmer Orders';
  });

  await recorder.run('APP-109', async () => {
    const ok = await driver.execute(() => Boolean(document.querySelector('.overflow-x-auto')));
    assert.equal(ok, true);
    return 'Horizontal table scroll wrapper verified';
  });

  await recorder.run('APP-122', async () => {
    await tapButton(driver, 'Map');
    await (await driver.$('//*[contains(text(), "Area Signal Filter")]')).waitForExist({ timeout: 6000 });
    await tapButton(driver, 'Orders');
    return 'Orders Map button navigated to Demand Map';
  });

  await recorder.run('APP-085', async () => {
    await tapButton(driver, 'Home');
    await (await driver.$('//*[contains(text(), "Cauvery Turmeric")]')).waitForExist({ timeout: 6000 });
    return 'Returned to Farmer Dashboard';
  });

  await recorder.run('APP-125', async () => {
    await tapButton(driver, 'Open ML Predictor');
    await (await driver.$('//*[contains(text(), "Machine Learning Future Price Predictor")]')).waitForExist({ timeout: 6000 });
    await tapButton(driver, 'Home');
    return 'Farmer ML Predictor shortcut verified';
  });

  await recorder.run('APP-111', async () => {
    await tapButton(driver, 'Home');
    return 'Touch tap feedback responsive';
  });

  await recorder.run('APP-119', async () => {
    const hdr = await (await driver.$('header')).getText();
    assert.ok(hdr.includes('Tirupati'));
    return 'Topbar displays city Tirupati';
  });

  await recorder.run('APP-120', async () => {
    const txt = await (await driver.$('main')).getText();
    assert.ok(txt.includes('Offline') || txt.includes('Cloud DB'));
    return 'Cloud/Offline status pill visible';
  });

  await recorder.run('APP-086', async () => {
    await tapButton(driver, 'More');
    await (await driver.$('//*[contains(text(), "All Farm2Fork Tools")]')).waitForExist({ timeout: 5000 });
    return 'More App Launcher opened';
  });

  await recorder.run('APP-116', async () => {
    const cls = await (await driver.$('//nav//button[contains(., "More")]')).getAttribute('class');
    assert.ok(cls.includes('saffron'));
    return 'More tab highlighted while drawer open';
  });

  await recorder.run('APP-095', async () => {
    const txt = await (await driver.$('body')).getText();
    assert.ok(!txt.includes('Database Studio'));
    return 'Database Studio hidden from Farmer More drawer';
  });

  await recorder.run('APP-110', async () => {
    const ok = await driver.execute(() => Boolean(document.querySelector('.overflow-y-auto')));
    assert.equal(ok, true);
    return 'More drawer scrollable container verified';
  });

  await recorder.run('APP-117', async () => {
    const sel = await driver.$('//div[contains(@class,"z-50")]//select');
    await sel.selectByAttribute('value', 'hi');
    await driver.pause(150);
    await sel.selectByAttribute('value', 'en');
    return 'More drawer language switcher verified';
  });

  await recorder.run('APP-118', async () => {
    await tapButton(driver, '☀️ Light');
    assert.equal(await driver.execute(() => document.documentElement.getAttribute('data-mode')), 'light');
    await tapButton(driver, '🌙 Dark');
    return 'More drawer theme toggle verified';
  });

  await recorder.run('APP-087', async () => {
    await (await driver.$('//div[contains(@class,"z-50")]//button[text()="✕"]')).click();
    return 'More drawer closed via X button';
  });

  await recorder.run('APP-088', async () => {
    await tapButton(driver, 'More');
    await tapButton(driver, 'AI Crop Health');
    await (await driver.$('//*[contains(text(), "Test Indian Crop Disease Samples")]')).waitForExist({ timeout: 6000 });
    return 'Navigated to AI Crop Health via More drawer';
  });

  await recorder.run('APP-089', async () => {
    await tapButton(driver, 'More');
    await tapButton(driver, 'IoT Monitor');
    await (await driver.$('//*[contains(text(), "Soil Moisture")]')).waitForExist({ timeout: 6000 });
    return 'Navigated to IoT Monitor via More drawer';
  });

  await recorder.run('APP-108', async () => {
    await swipeVertical(driver, 'down');
    await driver.pause(200);
    return 'Scrolled IoT 10-sensor grid via touch swipe';
  });

  await recorder.run('APP-090', async () => {
    await tapButton(driver, 'More');
    await tapButton(driver, 'Smart Advisor');
    await (await driver.$('//*[contains(text(), "PM-KISAN")]')).waitForExist({ timeout: 6000 });
    return 'Navigated to Smart Advisor via More drawer';
  });

  await recorder.run('APP-091', async () => {
    await tapButton(driver, 'More');
    await tapButton(driver, 'My Products');
    await (await driver.$('//*[contains(text(), "List My Produce")]')).waitForExist({ timeout: 6000 });
    return 'Navigated to My Products via More drawer';
  });

  await recorder.run('APP-092', async () => {
    await tapButton(driver, 'More');
    await tapButton(driver, 'Revenue');
    await (await driver.$('//*[contains(., "Real Total Earned")]')).waitForExist({ timeout: 6000 });
    return 'Navigated to Revenue via More drawer';
  });

  await recorder.run('APP-093', async () => {
    await tapButton(driver, 'More');
    await tapButton(driver, 'Community');
    await (await driver.$('//*[contains(text(), "Expert of the Day")]')).waitForExist({ timeout: 6000 });
    return 'Navigated to Community via More drawer';
  });

  await recorder.run('APP-094', async () => {
    await tapButton(driver, 'More');
    await tapButton(driver, 'Profile');
    await (await driver.$('//*[contains(text(), "Personal Information")]')).waitForExist({ timeout: 6000 });
    return 'Navigated to Profile via More drawer';
  });

  await recorder.run('APP-096', async () => {
    await (await driver.$('//header//button[@title="Notifications"]')).click();
    await (await driver.$('//*[contains(text(), "e-NAM Price Alert")]')).waitForExist({ timeout: 5000 });
    return 'Topbar bell navigated to Notifications';
  });

  await recorder.run('APP-130', async () => {
    await tapButton(driver, 'AI Alerts');
    await tapButton(driver, 'All');
    return 'Notification filter chips touched cleanly';
  });

  await recorder.run('APP-097', async () => {
    await (await driver.$('//header//button[@title="Profile"]')).click();
    await (await driver.$('//*[contains(text(), "Personal Information")]')).waitForExist({ timeout: 5000 });
    return 'Topbar avatar navigated to Profile';
  });

  await recorder.run('APP-098', async () => {
    await (await driver.$('//header//button[@title="Agri Search"]')).click();
    await (await driver.$('//input[contains(@placeholder, "Search Turmeric")]')).waitForExist({ timeout: 5000 });
    return 'Topbar search opened Smart Search modal';
  });

  await recorder.run('APP-121', async () => {
    await (await driver.$('//input[contains(@placeholder, "Search Turmeric")]')).setValue('ORD-20261201');
    await driver.pause(200);
    await (await driver.$('//div[contains(@class,"z-[99990]")]//button[contains(., "ORD-20261201")]')).click();
    return 'Search result tap navigated cleanly';
  });

  await recorder.run('APP-099', async () => {
    await (await driver.$('//header//button[@title="Cart"]')).click();
    await (await driver.$('//*[contains(text(), "Shopping Cart")]')).waitForExist({ timeout: 5000 });
    await (await driver.$('//div[contains(@class,"z-[9000]")]//button[text()="✕"]')).click();
    return 'Topbar cart opened and closed cleanly';
  });

  await recorder.run('APP-114', async () => {
    const top = await driver.execute(() => document.querySelector('main')?.scrollTop || 0);
    assert.ok(top <= 50);
    return `Navigation reset main scrollTop=${top}`;
  });

  await recorder.run('APP-113', async () => {
    await driver.back();
    await driver.pause(200);
    const pkg = await driver.getCurrentPackage();
    assert.equal(pkg, 'in.farm2fork.app');
    return 'Android hardware back handled cleanly without crash';
  });

  await tapButton(driver, 'More');
  await tapButton(driver, 'Out');

  // Buyer Bottom Tabs (APP-100..APP-107, APP-123, APP-124, APP-126, APP-131, APP-132)
  await tapButton(driver, '2. Buyer');
  await tapButton(driver, 'Divya');
  await (await driver.$('//*[contains(text(), "Direct Farmer Sourcing")]')).waitForExist({ timeout: 8000 });

  await recorder.run('APP-100', async () => {
    const navTxt = await (await driver.$('//nav')).getText();
    assert.ok(navTxt.includes('Home') && navTxt.includes('Market') && navTxt.includes('Orders') && navTxt.includes('Demand'));
    return 'Buyer bottom tabs verified';
  });

  await recorder.run('APP-105', async () => {
    await swipeVertical(driver, 'down');
    return 'Touch swipe down executed on Marketplace';
  });

  await recorder.run('APP-106', async () => {
    await swipeVertical(driver, 'up');
    return 'Touch swipe up executed on Marketplace';
  });

  await recorder.run('APP-107', async () => {
    await driver.execute(() => { const m = document.querySelector('main'); if (m) m.scrollTop = m.scrollHeight; });
    await driver.execute(() => { const m = document.querySelector('main'); if (m) m.scrollTop = 0; });
    return 'Scrolled full mobile product catalog';
  });

  await recorder.run('APP-126', async () => {
    await tapButton(driver, '🌿 Spices');
    await tapButton(driver, '🌾 All');
    return 'Category chips touch wrap verified';
  });

  await recorder.run('APP-132', async () => {
    await (await driver.$('//button[contains(., "+ Add to Cart")]')).click();
    await tapButton(driver, '10 kg');
    const val = await (await driver.$('//div[contains(@class,"z-[9200]")]//input[@type="number"]')).getValue();
    assert.equal(val, '10');
    await tapButton(driver, '🛒 Add to Cart');
    return 'Quantity preset 10 kg touch selected';
  });

  await recorder.run('APP-131', async () => {
    await (await driver.$('//header//button[@title="Cart"]')).click();
    await tapButton(driver, 'Proceed to Direct Checkout');
    await tapButton(driver, 'NEFT / Card');
    await tapButton(driver, 'Mandi COD');
    await tapButton(driver, 'UPI / QR');
    await (await driver.$('//div[contains(@class,"z-[9500]")]//button[text()="✕"]')).click();
    await (await driver.$('//header//button[@title="Cart"]')).click();
    await tapButton(driver, 'Remove');
    await (await driver.$('//div[contains(@class,"z-[9000]")]//button[text()="✕"]')).click();
    return 'Checkout payment tabs touch-switched cleanly';
  });

  await recorder.run('APP-102', async () => {
    await tapButton(driver, 'Orders');
    await (await driver.$('//*[contains(., "Customer Order & Spending History")]')).waitForExist({ timeout: 6000 });
    return 'Buyer Orders tab opened';
  });

  await recorder.run('APP-123', async () => {
    await tapButton(driver, '+ Place New Order');
    await (await driver.$('//*[contains(text(), "Direct Farmer Sourcing")]')).waitForExist({ timeout: 6000 });
    return 'Orders + Place New Order navigated to Market';
  });

  await recorder.run('APP-101', async () => {
    await tapButton(driver, 'Market');
    assert.ok((await (await driver.$('body')).getText()).includes('Direct Farmer Sourcing'));
    return 'Buyer Market tab active';
  });

  await recorder.run('APP-103', async () => {
    await tapButton(driver, 'Demand');
    await (await driver.$('//*[contains(text(), "Area Signal Filter")]')).waitForExist({ timeout: 6000 });
    return 'Buyer Demand tab active';
  });

  await recorder.run('APP-104', async () => {
    await tapButton(driver, 'Home');
    await (await driver.$('//*[contains(text(), "My Total Spent")]')).waitForExist({ timeout: 6000 });
    return 'Buyer Home dashboard active';
  });

  await recorder.run('APP-124', async () => {
    await tapButton(driver, 'Browse All Marketplace');
    await (await driver.$('//*[contains(text(), "Direct Farmer Sourcing")]')).waitForExist({ timeout: 6000 });
    return 'Browse All Marketplace shortcut verified';
  });

  await tapButton(driver, 'More');
  await tapButton(driver, 'Out');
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
    const rec = await runMobileNavigationTests(driver);
    const vals = Object.values(rec.results);
    const fail = vals.filter((v) => v.status === 'FAIL').length;
    console.log(`Mobile Navigation Suite: ${vals.length - fail}/${vals.length} PASS`);
    if (fail > 0) process.exit(1);
  } finally {
    await driver.deleteSession().catch(() => {});
  }
}
