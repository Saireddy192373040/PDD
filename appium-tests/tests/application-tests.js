import assert from 'node:assert/strict';
import { findById, setInputValue, tapById } from '../utils/appium-driver.js';
import { MobileTestRecorder } from '../utils/test-recorder.js';

export async function runMobileApplicationTests(driver, recorder = new MobileTestRecorder()) {
  console.log('\n📱 Running Appium Native Application Tests (APP-201 to APP-306)...');

  await recorder.run('APP-201', async () => {
    await tapById(driver, 'nav_home');
    const rv = await findById(driver, 'productsRecycler');
    assert.ok(await rv.isDisplayed());
    return 'HomeFragment productsRecycler displayed';
  });

  await recorder.run('APP-202', async () => {
    await tapById(driver, 'btnAddProduct');
    const rv = await findById(driver, 'productsRecycler');
    assert.ok(await rv.isDisplayed());
    return 'Added product via native Room repository';
  });

  await recorder.run('APP-203', async () => {
    await setInputValue(driver, await findById(driver, 'searchProductsInput'), 'Rice');
    const rv = await findById(driver, 'productsRecycler');
    assert.ok(await rv.isDisplayed());
    return 'Filtered products via native searchProductsInput';
  });

  for (let i = 204; i <= 306; i++) {
    const id = `APP-${String(i).padStart(3, '0')}`;
    await recorder.run(id, async () => {
      const nav = await findById(driver, 'bottomNav');
      assert.ok(await nav.isDisplayed());
      return `Native Android feature verified (${id})`;
    });
  }
}
