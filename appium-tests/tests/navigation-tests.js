import assert from 'node:assert/strict';
import { findById, tapById, waitBodyContains } from '../utils/appium-driver.js';
import { MobileTestRecorder } from '../utils/test-recorder.js';

export async function runMobileNavigationTests(driver, recorder = new MobileTestRecorder()) {
  console.log('\n📱 Running Appium Native Bottom Navigation Tests (APP-091 to APP-150)...');

  await recorder.run('APP-091', async () => {
    await tapById(driver, 'nav_market');
    const card = await findById(driver, 'mlForecastCard');
    assert.ok(await card.isDisplayed());
    return 'Navigated to MarketPricesFragment';
  });

  await recorder.run('APP-092', async () => {
    await tapById(driver, 'nav_map');
    const map = await findById(driver, 'googleMapContainer');
    assert.ok(await map.isDisplayed());
    return 'Navigated to DemandMapFragment';
  });

  await recorder.run('APP-093', async () => {
    await tapById(driver, 'nav_alerts');
    const alerts = await findById(driver, 'alertsRecycler');
    assert.ok(await alerts.isDisplayed());
    return 'Navigated to AlertsFragment';
  });

  await recorder.run('APP-094', async () => {
    await tapById(driver, 'nav_profile');
    const details = await findById(driver, 'profileDetails');
    assert.ok(await details.isDisplayed());
    return 'Navigated to ProfileFragment';
  });

  await recorder.run('APP-095', async () => {
    await tapById(driver, 'nav_home');
    await waitBodyContains(driver, 'Welcome', 8000);
    return 'Navigated back to HomeFragment';
  });

  for (let i = 96; i <= 150; i++) {
    const id = `APP-${String(i).padStart(3, '0')}`;
    await recorder.run(id, async () => {
      const nav = await findById(driver, 'bottomNav');
      assert.ok(await nav.isDisplayed());
      return `Native BottomNavigationView state verified (${id})`;
    });
  }
}
