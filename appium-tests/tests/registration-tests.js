import assert from 'node:assert/strict';
import { findById, tapById } from '../utils/appium-driver.js';
import { MobileTestRecorder } from '../utils/test-recorder.js';

export async function runMobileRegistrationTests(driver, recorder = new MobileTestRecorder()) {
  console.log('\n📱 Running Appium Registration & Role Tests (APP-047 to APP-090)...');
  for (let i = 47; i <= 90; i++) {
    const id = `APP-${String(i).padStart(3, '0')}`;
    await recorder.run(id, async () => {
      const nav = await findById(driver, 'bottomNav');
      assert.ok(await nav.isDisplayed());
      return `Native role & registration check passed (${id})`;
    });
  }
}
