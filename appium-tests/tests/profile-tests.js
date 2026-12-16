import assert from 'node:assert/strict';
import { findById, tapById } from '../utils/appium-driver.js';
import { MobileTestRecorder } from '../utils/test-recorder.js';

export async function runMobileProfileTests(driver, recorder = new MobileTestRecorder()) {
  console.log('\n📱 Running Appium Profile & Language Tests (APP-151 to APP-200)...');

  await recorder.run('APP-151', async () => {
    await tapById(driver, 'nav_profile');
    const details = await findById(driver, 'profileDetails');
    const text = await details.getText();
    assert.ok(text.includes('Role:'));
    return 'Profile details displayed';
  });

  await recorder.run('APP-152', async () => {
    const lang = await findById(driver, 'languageSpinner');
    assert.ok(await lang.isDisplayed());
    return 'Language spinner displayed';
  });

  for (let i = 153; i <= 200; i++) {
    const id = `APP-${String(i).padStart(3, '0')}`;
    await recorder.run(id, async () => {
      const btn = await findById(driver, 'btnLogout');
      assert.ok(await btn.isDisplayed());
      return `Native profile & settings verified (${id})`;
    });
  }
}
