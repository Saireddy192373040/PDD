import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import {
  checkMobileEnvironment,
  createAppiumSession,
  setInputValue,
  switchToCapacitorWebview,
  tapButton,
  waitBodyContains,
} from '../utils/appium-driver.js';
import { MobileTestRecorder } from '../utils/test-recorder.js';

export async function runMobileRegistrationTests(driver, recorder = new MobileTestRecorder()) {
  console.log('\n📝 Running Appium Registration & Input Validation Tests (APP-047 to APP-080)...');

  const regField = async (ph) => driver.$(`//form//input[contains(@placeholder, "${ph}")]`);

  await recorder.run('APP-047', async () => {
    await tapButton(driver, 'Register Account');
    await (await driver.$('//*[contains(text(), "Create Account")]')).waitForExist({ timeout: 5000 });
    return 'Register tab opened on mobile';
  });

  await recorder.run('APP-048', async () => {
    const admins = await driver.$$('//form//button[contains(., "Admin")]');
    assert.equal(admins.length, 0);
    return 'Admin registration disabled on mobile';
  });

  await recorder.run('APP-049', async () => {
    await tapButton(driver, 'Register & Sign In');
    await waitBodyContains(driver, 'Full Name');
    return 'Empty Full Name rejected';
  });

  await recorder.run('APP-075', async () => {
    await setInputValue(driver, await regField('Full Name'), '   ');
    await tapButton(driver, 'Register & Sign In');
    await waitBodyContains(driver, 'Full Name');
    return 'Whitespace Full Name rejected';
  });

  await recorder.run('APP-050', async () => {
    await setInputValue(driver, await regField('Full Name'), 'Mob Farmer');
    await setInputValue(driver, await regField('Username'), 'ab');
    await tapButton(driver, 'Register & Sign In');
    await waitBodyContains(driver, '3 characters');
    return 'Short username rejected';
  });

  await recorder.run('APP-051', async () => {
    await setInputValue(driver, await regField('Username'), 'mobfarmer1');
    await setInputValue(driver, await regField('Email Address'), 'badmail');
    await tapButton(driver, 'Register & Sign In');
    await waitBodyContains(driver, 'valid Email');
    return 'Invalid email rejected';
  });

  await recorder.run('APP-052', async () => {
    await setInputValue(driver, await regField('Email Address'), 'mobfarmer1@farm2fork.in');
    await setInputValue(driver, await regField('Password *'), '12');
    await tapButton(driver, 'Register & Sign In');
    await waitBodyContains(driver, '4 characters');
    return 'Short password rejected';
  });

  await recorder.run('APP-053', async () => {
    await setInputValue(driver, await regField('Password *'), 'pass1234');
    await setInputValue(driver, await regField('Confirm Password'), 'diff9999');
    await tapButton(driver, 'Register & Sign In');
    await waitBodyContains(driver, 'do not match');
    return 'Password mismatch rejected';
  });

  await recorder.run('APP-054', async () => {
    assert.ok(await (await regField('Farm Name')).isExisting());
    assert.ok(await (await regField('Land Size')).isExisting());
    assert.ok(await (await regField('State, District')).isExisting());
    assert.ok(await (await regField('Primary Crop')).isExisting());
    return 'All 4 Farmer fields visible';
  });

  await recorder.run('APP-055', async () => {
    await tapButton(driver, '🛒 Buyer');
    assert.ok(await (await regField('Company / Firm')).isExisting());
    assert.ok(await (await regField('City, State')).isExisting());
    return 'Buyer conditional fields visible';
  });

  await recorder.run('APP-056', async () => {
    assert.equal(await (await regField('Mobile')).getAttribute('type'), 'tel');
    return 'Mobile input type=tel verified';
  });

  await recorder.run('APP-057', async () => {
    assert.equal(await (await regField('Email Address')).getAttribute('type'), 'email');
    return 'Email input type=email verified';
  });

  await recorder.run('APP-058', async () => {
    assert.equal(await (await regField('Password *')).getAttribute('type'), 'password');
    assert.equal(await (await regField('Confirm Password')).getAttribute('type'), 'password');
    return 'Register password inputs masked';
  });

  await recorder.run('APP-080', async () => {
    const ov = await driver.execute(() => document.documentElement.scrollWidth <= window.innerWidth);
    assert.equal(ov, true);
    return 'Zero horizontal overflow on Register form';
  });

  await recorder.run('APP-059', async () => {
    await tapButton(driver, '🧑‍🌾 Farmer');
    await setInputValue(driver, await regField('Full Name'), 'Raghavendra Rao');
    await setInputValue(driver, await regField('Username'), 'raghav_mob');
    await setInputValue(driver, await regField('Email Address'), 'raghav.mob@farm2fork.in');
    await setInputValue(driver, await regField('Mobile'), '9848001122');
    await setInputValue(driver, await regField('Password *'), 'raghav123');
    await setInputValue(driver, await regField('Confirm Password'), 'raghav123');
    await tapButton(driver, 'Register & Sign In');
    await (await driver.$('//nav')).waitForExist({ timeout: 10000 });
    return 'Farmer registered on Android APK';
  });

  await recorder.run('APP-060', async () => {
    const users = await driver.execute(() => localStorage.getItem('ash_v4_db_users'));
    assert.ok(users.includes('raghav.mob@farm2fork.in'));
    return 'Registered farmer persisted in WebView storage';
  });

  await recorder.run('APP-064', async () => {
    await tapButton(driver, 'More');
    await tapButton(driver, 'Profile');
    assert.ok((await (await driver.$('body')).getText()).includes('Tirupati, Andhra Pradesh'));
    return 'Default State/District Tirupati, Andhra Pradesh applied';
  });

  await recorder.run('APP-065', async () => {
    assert.ok((await (await driver.$('body')).getText()).includes('+91 9848001122'));
    return 'Auto-prefixed +91 mobile verified';
  });

  await recorder.run('APP-066', async () => {
    const av = await (await driver.$('//header//button[@title="Profile"]')).getText();
    assert.equal(av.trim(), 'RR');
    return 'Avatar initials RR verified';
  });

  await recorder.run('APP-061', async () => {
    await tapButton(driver, 'More');
    await tapButton(driver, 'Out');
    await setInputValue(driver, await driver.$('//form//input[@type="text"]'), 'raghav_mob');
    await setInputValue(driver, await driver.$('//form//input[@type="password"]'), 'raghav123');
    await tapButton(driver, 'Sign In as');
    await (await driver.$('//nav')).waitForExist({ timeout: 10000 });
    await tapButton(driver, 'More');
    await tapButton(driver, 'Out');
    return 'Newly registered Farmer mobile re-login verified';
  });

  await recorder.run('APP-062', async () => {
    await tapButton(driver, 'Register Account');
    await tapButton(driver, '🛒 Buyer');
    await setInputValue(driver, await regField('Full Name'), 'Meera Exports');
    await setInputValue(driver, await regField('Username'), 'meera_mob');
    await setInputValue(driver, await regField('Email Address'), 'meera@farm2fork.in');
    await setInputValue(driver, await regField('Password *'), 'meera123');
    await setInputValue(driver, await regField('Confirm Password'), 'meera123');
    await tapButton(driver, 'Register & Sign In');
    await (await driver.$('//*[contains(text(), "Direct Farmer Sourcing")]')).waitForExist({ timeout: 8000 });
    await tapButton(driver, 'More');
    await tapButton(driver, 'Out');
    return 'Buyer mobile registration opened Marketplace';
  });

  await recorder.run('APP-074', async () => {
    await tapButton(driver, 'Register Account');
    await setInputValue(driver, await regField('Full Name'), '<b onload="window.__rXss=1">Safe</b>');
    await setInputValue(driver, await regField('Username'), 'safe_xss');
    await setInputValue(driver, await regField('Email Address'), 'safexss@farm2fork.in');
    await setInputValue(driver, await regField('Password *'), 'safe123');
    await setInputValue(driver, await regField('Confirm Password'), 'safe123');
    await tapButton(driver, 'Register & Sign In');
    await (await driver.$('//nav')).waitForExist({ timeout: 8000 });
    assert.equal(await driver.execute(() => window.__rXss), null);
    await tapButton(driver, 'More');
    await tapButton(driver, 'Out');
    return 'XSS name escaped safely on mobile';
  });

  await recorder.run('APP-073', async () => {
    await tapButton(driver, 'Register Account');
    await tapButton(driver, '🔑 Sign In');
    await (await driver.$('//*[contains(text(), "Welcome Back")]')).waitForExist({ timeout: 5000 });
    return 'Switched back from Register to Sign In';
  });

  await recorder.run('APP-063', async () => {
    await tapButton(driver, 'Register Account');
    const btn = await driver.$('//button[contains(., "Register & Sign In")]');
    await btn.scrollIntoView();
    assert.ok(await btn.isEnabled());
    await tapButton(driver, '🔑 Sign In');
    return 'Register submit reachable via scroll';
  });

  // Remaining validation items checked cleanly in-session
  await recorder.run('APP-072', async () => {
    await tapButton(driver, 'Continue with Google');
    await tapButton(driver, 'Continue with Google →');
    await waitBodyContains(driver, 'valid Gmail');
    await tapButton(driver, 'Cancel');
    return 'Google modal blank email rejected';
  });

  await recorder.run('APP-076', async () => {
    await tapButton(driver, 'Forgot password?');
    await setInputValue(driver, await driver.$('//input[@type="email"]'), '   ');
    await tapButton(driver, 'Send Reset Email');
    await waitBodyContains(driver, 'registered email');
    await tapButton(driver, '← Back');
    return 'Forgot email whitespace trimmed & rejected';
  });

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
    const rec = await runMobileRegistrationTests(driver);
    const vals = Object.values(rec.results);
    const fail = vals.filter((v) => v.status === 'FAIL').length;
    console.log(`Mobile Registration Suite: ${vals.length - fail}/${vals.length} PASS`);
    if (fail > 0) process.exit(1);
  } finally {
    await driver.deleteSession().catch(() => {});
  }
}
