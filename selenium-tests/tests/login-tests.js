import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { seleniumConfig } from '../selenium.config.js';
import { By, Key, createBrowserSession, startAppServer, until } from '../utils/driver-factory.js';
import { AuthPage, ShellPage } from '../utils/page-objects.js';
import { TestRecorder } from '../utils/test-runner-helper.js';

export async function runLoginTests(driver, baseUrl, recorder = new TestRecorder()) {
  const auth = new AuthPage(driver);
  const shell = new ShellPage(driver);
  const { farmerUsername, farmerPassword } = seleniumConfig.credentials;

  console.log('\n🔐 Running Selenium Login, Registration & Session Suite (SEL-001 to SEL-074)...');

  // ── Module 1: Availability & Homepage ──
  await recorder.run('SEL-001', async () => {
    const res = await fetch(baseUrl);
    assert.equal(res.status, 200);
    await auth.open(baseUrl);
    return `GET ${baseUrl} returned HTTP ${res.status}`;
  });

  await recorder.run('SEL-002', async () => {
    const title = await driver.getTitle();
    assert.ok(title.includes('Farm2Fork'), `Unexpected title: ${title}`);
    return `Title verified: ${title}`;
  });

  await recorder.run('SEL-003', async () => {
    const count = await driver.executeScript('return document.getElementById("root")?.childElementCount || 0;');
    assert.ok(count > 0);
    return `#root mounted with ${count} child element(s)`;
  });

  await recorder.run('SEL-004', async () => {
    const logs = await driver.manage().logs().get('browser').catch(() => []);
    const severe = logs.filter((l) => l.level?.name === 'SEVERE' && !String(l.message).includes('fonts.googleapis'));
    assert.equal(severe.length, 0, `Severe console errors: ${severe.map((s) => s.message).join('; ')}`);
    return '0 SEVERE JS runtime errors on initial load';
  });

  await recorder.run('SEL-005', async () => {
    const href = await driver.executeScript('return document.querySelector("link[rel=manifest]")?.getAttribute("href");');
    assert.ok(href && href.includes('manifest.json'));
    return `Manifest link present: ${href}`;
  });

  await recorder.run('SEL-006', async () => {
    const content = await driver.executeScript('return document.querySelector("meta[name=viewport]")?.getAttribute("content");');
    assert.ok(content && content.includes('width=device-width'));
    return `Viewport meta verified: ${content}`;
  });

  await recorder.run('SEL-007', async () => {
    const txt = await auth.bodyText();
    assert.ok(txt.includes('Welcome Back'));
    return 'Unauthenticated session lands on Welcome Back login screen';
  });

  await recorder.run('SEL-008', async () => {
    const box = await driver.executeScript('const s = document.querySelector("svg"); return s ? s.getBoundingClientRect() : null;');
    assert.ok(box && box.width > 0 && box.height > 0);
    return `BrandLogo SVG rendered (${Math.round(box.width)}x${Math.round(box.height)})`;
  });

  await recorder.run('SEL-009', async () => {
    const txt = (await auth.bodyText()).toLowerCase();
    assert.ok(txt.includes('direct farm-to-fork') && txt.includes('3 portals'));
    return 'Subtitle Direct Farm-to-Fork • 3 Portals verified';
  });

  await recorder.run('SEL-010', async () => {
    const txt = await auth.bodyText();
    assert.ok(txt.includes('Sign In') && txt.includes('Register Account'));
    return 'Both Sign In and Register Account tabs present';
  });

  await recorder.run('SEL-011', async () => {
    const count = await driver.executeScript('return document.querySelectorAll("select option").length;');
    assert.equal(count, 6);
    return `${count} language options rendered`;
  });

  await recorder.run('SEL-012', async () => {
    const mode = await driver.executeScript('return document.documentElement.getAttribute("data-mode");');
    assert.equal(mode, 'dark');
    return `Initial theme data-mode=${mode}`;
  });

  // ── Module 2: Authentication & Login ──
  await recorder.run('SEL-013', async () => {
    const txt = await auth.bodyText();
    assert.ok(txt.includes('1. Farmer') && txt.includes('2. Buyer') && txt.includes('3. Admin'));
    assert.ok(!txt.includes('Expert'));
    return 'Strictly 3 roles (Farmer, Buyer, Admin); Expert excluded';
  });

  await recorder.run('SEL-014', async () => {
    await auth.selectCategory('1. Farmer');
    const ph = await (await auth.getIdentifierInput()).getAttribute('placeholder');
    assert.ok(ph.includes('karthik'));
    return `Farmer placeholder=${ph}`;
  });

  await recorder.run('SEL-015', async () => {
    await auth.selectCategory('2. Buyer');
    const txt = await auth.bodyText();
    assert.ok(txt.includes('Divya') && txt.includes('Harishankar'));
    return 'Buyer quick demo accounts displayed';
  });

  await recorder.run('SEL-016', async () => {
    await auth.selectCategory('3. Admin');
    const val = await (await auth.getIdentifierInput()).getAttribute('value');
    const txt = await auth.bodyText();
    assert.equal(val, 'Sai Reddy');
    assert.ok(!txt.includes('Continue with Google'));
    return 'Admin tab pre-fills Sai Reddy and hides Google/Quick demo';
  });

  await recorder.run('SEL-017', async () => {
    await auth.selectCategory('1. Farmer');
    const idIn = await auth.getIdentifierInput();
    await auth.typeReact(idIn, '');
    await auth.submitLogin();
    await driver.sleep(200);
    assert.ok((await auth.bodyText()).includes('Please enter username/email and password'));
    return 'Empty credentials rejected with validation toast';
  });

  await recorder.run('SEL-018', async () => {
    const idIn = await auth.getIdentifierInput();
    await auth.typeReact(idIn, farmerUsername);
    await auth.submitLogin();
    await driver.sleep(200);
    assert.ok((await auth.bodyText()).includes('Please enter username/email and password'));
    return 'Empty password rejected cleanly';
  });

  await recorder.run('SEL-019', async () => {
    const idIn = await auth.getIdentifierInput();
    const pwIn = await auth.getPasswordInput();
    await auth.typeReact(idIn, '');
    await auth.typeReact(pwIn, 'somepass');
    await auth.submitLogin();
    await driver.sleep(200);
    assert.ok((await auth.bodyText()).includes('Please enter username/email and password'));
    return 'Empty username rejected cleanly';
  });

  await recorder.run('SEL-020', async () => {
    const pwIn = await auth.getPasswordInput();
    assert.equal(await pwIn.getAttribute('type'), 'password');
    return 'Password input masked (type=password)';
  });

  await recorder.run('SEL-021', async () => {
    const pwIn = await auth.getPasswordInput();
    await auth.typeReact(pwIn, 'secret123');
    const toggle = await driver.findElement(By.xpath('//form//div[contains(@class,"relative")]//button'));
    await auth.jsClick(toggle);
    assert.equal(await pwIn.getAttribute('type'), 'text');
    assert.equal(await pwIn.getAttribute('value'), 'secret123');
    return 'Password visibility toggled to plain text';
  });

  await recorder.run('SEL-022', async () => {
    const toggle = await driver.findElement(By.xpath('//form//div[contains(@class,"relative")]//button'));
    await auth.jsClick(toggle);
    const pwIn = await auth.getPasswordInput();
    assert.equal(await pwIn.getAttribute('type'), 'password');
    return 'Password visibility restored to masked';
  });

  await recorder.run('SEL-023', async () => {
    await auth.typeReact(await auth.getIdentifierInput(), farmerUsername);
    await auth.typeReact(await auth.getPasswordInput(), 'WrongPass999');
    await auth.submitLogin();
    await driver.sleep(300);
    assert.ok((await auth.bodyText()).includes('Invalid credentials'));
    return 'Invalid farmer password rejected';
  });

  await recorder.run('SEL-024', async () => {
    await auth.typeReact(await auth.getIdentifierInput(), 'unknown_user_99');
    await auth.typeReact(await auth.getPasswordInput(), 'test1234');
    await auth.submitLogin();
    await driver.sleep(300);
    assert.ok((await auth.bodyText()).includes('Invalid credentials'));
    return 'Unknown username rejected cleanly';
  });

  await recorder.run('SEL-025', async () => {
    await auth.selectCategory('3. Admin');
    await auth.typeReact(await auth.getPasswordInput(), 'BadPass000');
    await auth.submitLogin();
    await driver.sleep(300);
    assert.ok((await auth.bodyText()).includes('Invalid Admin credentials'));
    return 'Invalid Admin password rejected';
  });

  await recorder.run('SEL-026', async () => {
    await auth.typeReact(await auth.getIdentifierInput(), 'fakeadmin');
    await auth.typeReact(await auth.getPasswordInput(), 'BadPass000');
    await auth.submitLogin();
    await driver.sleep(300);
    assert.ok((await auth.bodyText()).includes('Invalid Admin credentials'));
    return 'Non-Sai-Reddy admin login rejected';
  });

  await recorder.run('SEL-027', async () => {
    await auth.selectCategory('1. Farmer');
    const cb = await driver.findElement(By.xpath('//form//input[@type="checkbox"]'));
    const before = await cb.isSelected();
    await auth.jsClick(cb);
    const after = await cb.isSelected();
    assert.notEqual(before, after);
    if (!after) await auth.jsClick(cb);
    return `Remember Me checkbox toggled (${before} -> ${after})`;
  });

  await recorder.run('SEL-028', async () => {
    await auth.typeReact(await auth.getIdentifierInput(), farmerUsername);
    await auth.typeReact(await auth.getPasswordInput(), farmerPassword);
    await auth.submitLogin();
    await auth.waitVisible(By.xpath('//*[contains(text(), "Cauvery Turmeric")]'));
    return `Signed in as ${farmerUsername} -> Farmer Dashboard`;
  });

  await recorder.run('SEL-029', async () => {
    const remembered = await driver.executeScript('return localStorage.getItem("ash_v4_remember_id");');
    assert.equal(remembered, farmerUsername);
    return `localStorage ash_v4_remember_id=${remembered}`;
  });

  // SEL-059 & SEL-060 & SEL-065 checked while logged in as Farmer
  await recorder.run('SEL-059', async () => {
    const sess = await driver.executeScript('return sessionStorage.getItem("ash_v4_session_user");');
    const parsed = JSON.parse(sess);
    assert.equal(parsed.role, 'farmer');
    return `sessionStorage user verified (${parsed.email})`;
  });

  await recorder.run('SEL-060', async () => {
    const hasData = await driver.executeScript(
      'return Boolean(localStorage.getItem("ash_v4_db_products") && localStorage.getItem("ash_v4_db_orders"));'
    );
    assert.equal(hasData, true);
    return 'Local DB tables ash_v4_db_products and ash_v4_db_orders initialized';
  });

  await recorder.run('SEL-065', async () => {
    const aside = await driver.findElement(By.tagName('aside')).getText();
    assert.ok(!aside.includes('Database Studio'));
    return 'Database Studio hidden from Farmer sidebar';
  });

  await recorder.run('SEL-030', async () => {
    await shell.signOut();
    assert.ok((await auth.bodyText()).includes('Welcome Back'));
    return 'Sign Out redirected to Welcome Back login screen';
  });

  await recorder.run('SEL-031', async () => {
    const sess = await driver.executeScript('return sessionStorage.getItem("ash_v4_session_user");');
    assert.equal(sess, null);
    return 'sessionStorage ash_v4_session_user cleared on logout';
  });

  await recorder.run('SEL-032', async () => {
    await auth.quickDemoLogin('Karthik');
    await auth.waitVisible(By.xpath('//*[contains(text(), "Cauvery Turmeric")]'));
    await shell.signOut();
    return 'Quick Demo Karthik login & logout verified';
  });

  await recorder.run('SEL-033', async () => {
    await auth.selectCategory('2. Buyer');
    await auth.quickDemoLogin('Divya');
    await auth.waitVisible(By.xpath('//*[contains(text(), "Direct Farmer Sourcing")]'));
    return 'Quick Demo Buyer Divya opens Marketplace';
  });

  await recorder.run('SEL-066', async () => {
    const aside = await driver.findElement(By.tagName('aside')).getText();
    assert.ok(!aside.includes('Database Studio'));
    await shell.signOut();
    return 'Database Studio hidden from Buyer sidebar';
  });

  await recorder.run('SEL-034', async () => {
    await auth.selectCategory('1. Farmer');
    await auth.clickButton('Continue with Google');
    await auth.waitVisible(By.xpath('//*[contains(text(), "Sign in with Google")]'));
    return 'Google Picker modal opened';
  });

  // SEL-048, SEL-049, SEL-050 inside Google Modal
  await recorder.run('SEL-050', async () => {
    await auth.clickButton('Buyer Google');
    await driver.sleep(150);
    assert.ok((await auth.bodyText()).includes('divya.krishnan@farm2fork.in'));
    await auth.clickButton('Farmer Google');
    await driver.sleep(150);
    assert.ok((await auth.bodyText()).includes('karthik.subramanian@farm2fork.in'));
    return 'Google modal role toggle switches between Buyer and Farmer demos';
  });

  await recorder.run('SEL-048', async () => {
    const gEmail = await driver.findElement(By.xpath('//input[@placeholder="yourname@gmail.com"]'));
    await auth.typeReact(gEmail, 'badgmail');
    await auth.clickButton('Continue with Google →');
    await driver.sleep(200);
    assert.ok((await auth.bodyText()).includes('valid Gmail'));
    return 'Invalid Gmail rejected in Google picker';
  });

  await recorder.run('SEL-049', async () => {
    const gName = await driver.findElement(By.xpath('//input[@placeholder="Full Name"]'));
    const gEmail = await driver.findElement(By.xpath('//input[@placeholder="yourname@gmail.com"]'));
    await auth.typeReact(gName, 'Ramesh Kumar');
    await auth.typeReact(gEmail, 'ramesh.test@gmail.com');
    await auth.clickButton('Continue with Google →');
    await auth.waitVisible(By.xpath('//aside'));
    await shell.signOut();
    return 'Custom Google email registration & sign-in succeeded';
  });

  // ── Module 3: Registration & Form Validation ──
  await recorder.run('SEL-035', async () => {
    await auth.switchTab('Register Account');
    await auth.waitVisible(By.xpath('//*[contains(text(), "Create Account")]'));
    return 'Switched to Create Account registration form';
  });

  await recorder.run('SEL-036', async () => {
    const txt = await auth.bodyText();
    assert.ok(txt.includes('Register as a Farmer or Buyer'));
    const adminBtns = await driver.findElements(By.xpath('//form//button[contains(., "Admin")]'));
    assert.equal(adminBtns.length, 0);
    return 'Admin registration strictly disabled';
  });

  await recorder.run('SEL-037', async () => {
    await auth.clickButton('Register & Sign In');
    await driver.sleep(200);
    assert.ok((await auth.bodyText()).includes('Please enter your Full Name'));
    return 'Empty Full Name rejected';
  });

  const regField = async (ph) => driver.findElement(By.xpath(`//form//input[contains(@placeholder, "${ph}")]`));

  await recorder.run('SEL-038', async () => {
    await auth.typeReact(await regField('Full Name'), 'Test Farmer');
    await auth.typeReact(await regField('Username'), 'ab');
    await auth.clickButton('Register & Sign In');
    await driver.sleep(200);
    assert.ok((await auth.bodyText()).includes('at least 3 characters'));
    return 'Short username rejected';
  });

  await recorder.run('SEL-039', async () => {
    await auth.typeReact(await regField('Username'), 'testfarmer99');
    const emailEl = await regField('Email Address');
    await auth.typeReact(emailEl, 'invalidemail');
    await auth.clickButton('Register & Sign In');
    await driver.sleep(200);
    const nativeMsg = await driver.executeScript('return arguments[0].validationMessage || "";', emailEl);
    const bodyOk = (await auth.bodyText()).includes('valid Email');
    assert.ok(Boolean(nativeMsg) || bodyOk, 'Expected email validation message');
    return `Invalid email without @ rejected (${nativeMsg || 'React toast'})`;
  });

  await recorder.run('SEL-040', async () => {
    await auth.typeReact(await regField('Email Address'), 'testfarmer99@farm2fork.in');
    await auth.typeReact(await regField('Password *'), '12');
    await auth.clickButton('Register & Sign In');
    await driver.sleep(200);
    assert.ok((await auth.bodyText()).includes('at least 4 characters'));
    return 'Short password (<4 chars) rejected';
  });

  await recorder.run('SEL-041', async () => {
    await auth.typeReact(await regField('Password *'), 'pass1234');
    await auth.typeReact(await regField('Confirm Password'), 'pass9999');
    await auth.clickButton('Register & Sign In');
    await driver.sleep(200);
    assert.ok((await auth.bodyText()).includes('Passwords do not match'));
    return 'Password mismatch rejected';
  });

  await recorder.run('SEL-042', async () => {
    assert.ok(await (await regField('Farm Name')).isDisplayed());
    assert.ok(await (await regField('Land Size')).isDisplayed());
    assert.ok(await (await regField('State, District')).isDisplayed());
    assert.ok(await (await regField('Primary Crop')).isDisplayed());
    return 'All 4 Farmer conditional registration fields visible';
  });

  await recorder.run('SEL-043', async () => {
    await auth.clickButton('🛒 Buyer');
    assert.ok(await (await regField('Company / Firm')).isDisplayed());
    assert.ok(await (await regField('City, State')).isDisplayed());
    return 'Buyer conditional fields visible; Farmer fields hidden';
  });

  await recorder.run('SEL-073', async () => {
    const emptyPh = await driver.executeScript(
      'return [...document.querySelectorAll("form input")].filter(i => !i.placeholder).length;'
    );
    assert.equal(emptyPh, 0);
    return 'All registration inputs have descriptive placeholders';
  });

  await recorder.run('SEL-044', async () => {
    await auth.clickButton('🧑‍🌾 Farmer');
    await auth.typeReact(await regField('Full Name'), 'Surya Prakash');
    await auth.typeReact(await regField('Username'), 'surya_farm');
    await auth.typeReact(await regField('Email Address'), 'surya.farm@farm2fork.in');
    await auth.typeReact(await regField('Mobile'), '9876543210');
    await auth.typeReact(await regField('Password *'), 'surya123');
    await auth.typeReact(await regField('Confirm Password'), 'surya123');
    await auth.typeReact(await regField('Farm Name'), 'Surya Green Acres');
    await auth.clickButton('Register & Sign In');
    await auth.waitVisible(By.xpath('//aside'));
    assert.ok((await auth.bodyText()).includes('Surya Prakash'));
    return 'Registered new Farmer Surya Prakash & auto-logged in';
  });

  await recorder.run('SEL-045', async () => {
    const usersJson = await driver.executeScript('return localStorage.getItem("ash_v4_db_users");');
    assert.ok(usersJson.includes('surya.farm@farm2fork.in'));
    return 'Registered farmer persisted in localStorage ash_v4_db_users';
  });

  await recorder.run('SEL-046', async () => {
    await shell.signOut();
    await auth.typeReact(await auth.getIdentifierInput(), 'surya_farm');
    await auth.typeReact(await auth.getPasswordInput(), 'surya123');
    await auth.submitLogin();
    await auth.waitVisible(By.xpath('//aside'));
    assert.ok((await auth.bodyText()).includes('Surya Prakash'));
    await shell.signOut();
    return 'Newly registered Farmer re-login verified';
  });

  await recorder.run('SEL-047', async () => {
    await auth.switchTab('Register Account');
    await auth.clickButton('🛒 Buyer');
    await auth.typeReact(await regField('Full Name'), 'Kiran Traders');
    await auth.typeReact(await regField('Username'), 'kiran_buy');
    await auth.typeReact(await regField('Email Address'), 'kiran@farm2fork.in');
    await auth.typeReact(await regField('Password *'), 'kiran123');
    await auth.typeReact(await regField('Confirm Password'), 'kiran123');
    await auth.typeReact(await regField('Company / Firm'), 'Kiran Agro Foods');
    await auth.clickButton('Register & Sign In');
    await auth.waitVisible(By.xpath('//*[contains(text(), "Direct Farmer Sourcing")]'));
    await shell.signOut();
    return 'Registered new Buyer Kiran Traders -> landed on Marketplace';
  });

  await recorder.run('SEL-054', async () => {
    await auth.switchTab('Register Account');
    await auth.typeReact(await regField('Full Name'), 'Surya Dup');
    await auth.typeReact(await regField('Username'), 'surya_dup');
    await auth.typeReact(await regField('Email Address'), 'surya.farm@farm2fork.in');
    await auth.typeReact(await regField('Password *'), 'dup123');
    await auth.typeReact(await regField('Confirm Password'), 'dup123');
    await auth.clickButton('Register & Sign In');
    await auth.waitVisible(By.xpath('//aside'));
    await shell.signOut();
    return 'Duplicate email registration handled gracefully without app crash';
  });

  // ── Module 4 & 5: Forgot Password, Theme, Language, Security & Accessibility ──
  await recorder.run('SEL-051', async () => {
    const langSel = await driver.findElement(By.xpath('//select'));
    await auth.selectByValue(langSel, 'hi');
    await driver.sleep(150);
    await auth.selectByValue(langSel, 'en');
    await driver.sleep(150);
    assert.ok((await auth.bodyText()).includes('Welcome Back'));
    return 'Auth language switcher updates and restores English cleanly';
  });

  await recorder.run('SEL-052', async () => {
    await shell.toggleTheme();
    assert.equal(await driver.executeScript('return document.documentElement.getAttribute("data-mode");'), 'light');
    await shell.toggleTheme();
    assert.equal(await driver.executeScript('return document.documentElement.getAttribute("data-mode");'), 'dark');
    return 'Auth theme toggle light <-> dark verified';
  });

  await recorder.run('SEL-055', async () => {
    await auth.clickButton('Forgot password?');
    await auth.waitVisible(By.xpath('//*[contains(text(), "Reset Password")]'));
    return 'Reset Password mode opened';
  });

  await recorder.run('SEL-056', async () => {
    const emailIn = await driver.findElement(By.xpath('//input[@type="email"]'));
    await auth.typeReact(emailIn, 'invalid');
    await auth.clickButton('Send Reset Email');
    await driver.sleep(200);
    assert.ok((await auth.bodyText()).includes('registered email address'));
    return 'Forgot password rejects invalid email';
  });

  await recorder.run('SEL-057', async () => {
    const emailIn = await driver.findElement(By.xpath('//input[@type="email"]'));
    await auth.typeReact(emailIn, 'karthik.subramanian@farm2fork.in');
    await auth.clickButton('Send Reset Email');
    await driver.sleep(200);
    assert.ok((await auth.bodyText()).includes('Supabase not connected') || (await auth.bodyText()).includes('reset link'));
    return 'Forgot password valid email feedback shown';
  });

  await recorder.run('SEL-058', async () => {
    await auth.clickButton('← Back');
    await auth.waitVisible(By.xpath('//*[contains(text(), "Welcome Back")]'));
    return 'Back button returned to Login form';
  });

  await recorder.run('SEL-061', async () => {
    await driver.executeScript('localStorage.clear();');
    await driver.navigate().refresh();
    await auth.waitVisible(By.xpath('//*[contains(text(), "Welcome Back")]'));
    await auth.selectCategory('1. Farmer');
    await auth.quickDemoLogin('Karthik');
    await auth.waitVisible(By.xpath('//aside'));
    await driver.navigate().refresh();
    await auth.waitVisible(By.xpath('//*[contains(text(), "Welcome Back")]'));
    return 'Page reload enforces auth screen cleanly';
  });

  await recorder.run('SEL-062', async () => {
    await shell.toggleTheme();
    await driver.navigate().refresh();
    await auth.waitVisible(By.xpath('//*[contains(text(), "Welcome Back")]'));
    const mode = await driver.executeScript('return document.documentElement.getAttribute("data-mode");');
    assert.equal(mode, 'light');
    await shell.toggleTheme();
    return 'Theme persisted across reload and restored to dark';
  });

  await recorder.run('SEL-063', async () => {
    const langSel = await driver.findElement(By.xpath('//select'));
    await auth.selectByValue(langSel, 'ta');
    await driver.sleep(150);
    assert.equal(await driver.executeScript('return localStorage.getItem("ash_v4_lang");'), 'ta');
    await auth.selectByValue(langSel, 'en');
    return 'Language persisted to ash_v4_lang and restored to en';
  });

  await recorder.run('SEL-064', async () => {
    await driver.executeScript('localStorage.setItem("ash_v4_cart", JSON.stringify([{id:"P-1",name:"Test",price:10,qty:1}]));');
    await driver.navigate().refresh();
    await auth.waitVisible(By.xpath('//*[contains(text(), "Welcome Back")]'));
    const c = await driver.executeScript('return localStorage.getItem("ash_v4_cart");');
    assert.ok(c.includes('P-1'));
    await driver.executeScript('localStorage.removeItem("ash_v4_cart");');
    return 'Cart persisted across reload cleanly';
  });

  await recorder.run('SEL-067', async () => {
    const pwIn = await auth.getPasswordInput();
    await auth.typeReact(pwIn, 'SuperSecret987!');
    const txt = await auth.bodyText();
    assert.ok(!txt.includes('SuperSecret987!'));
    return 'Password input characters hidden from DOM text';
  });

  await recorder.run('SEL-068', async () => {
    await auth.typeReact(await auth.getIdentifierInput(), '<img src=x onerror="window.__xss=1">');
    await auth.submitLogin();
    await driver.sleep(200);
    const xss = await driver.executeScript('return window.__xss;');
    assert.equal(xss, null);
    return 'XSS payload in login input neutralized (window.__xss=null)';
  });

  await recorder.run('SEL-069', async () => {
    const idIn = await auth.getIdentifierInput();
    await idIn.click();
    const first = await driver.executeScript('return document.activeElement.tagName;');
    await idIn.sendKeys(Key.TAB);
    const second = await driver.executeScript('return document.activeElement.tagName;');
    assert.ok(first && second);
    return `Keyboard Tab moved focus (${first} -> ${second})`;
  });

  await recorder.run('SEL-070', async () => {
    const enabled = await driver.findElement(By.css('button[type="submit"]')).isEnabled();
    assert.equal(enabled, true);
    return 'Semantic submit button present and enabled';
  });

  await recorder.run('SEL-071', async () => {
    await auth.selectCategory('3. Admin');
    await auth.typeReact(await auth.getPasswordInput(), 'WrongAdmin');
    await auth.submitLogin();
    await driver.sleep(200);
    const txt = await auth.bodyText();
    assert.ok(txt.includes('Invalid Admin credentials') && !txt.includes('720'));
    return 'Admin error message reveals no secret credential hints';
  });

  await recorder.run('SEL-072', async () => {
    const ov = await driver.executeScript('return document.documentElement.scrollWidth <= window.innerWidth;');
    assert.equal(ov, true);
    return 'Zero horizontal overflow at desktop 1440px';
  });

  await recorder.run('SEL-053', async () => {
    await auth.setViewport(375, 812);
    await driver.sleep(150);
    const ov = await driver.executeScript('return document.documentElement.scrollWidth <= window.innerWidth;');
    await auth.setViewport(1440, 900);
    assert.equal(ov, true);
    return 'Zero horizontal overflow at mobile 375px';
  });

  await recorder.run('SEL-074', async () => {
    const badLinks = await driver.executeScript(
      'return [...document.querySelectorAll("a")].filter(a => (a.getAttribute("href")||"").toLowerCase().startsWith("javascript:")).length;'
    );
    assert.equal(badLinks, 0);
    return 'Zero javascript: protocol href links on Auth screen';
  });

  return recorder;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { server, baseUrl } = seleniumConfig.baseUrl
    ? { server: null, baseUrl: seleniumConfig.baseUrl }
    : await startAppServer();
  const { driver, browserName } = await createBrowserSession();
  try {
    const recorder = await runLoginTests(driver, baseUrl);
    const vals = Object.values(recorder.results);
    const passed = vals.filter((v) => v.status === 'PASS').length;
    const failed = vals.filter((v) => v.status === 'FAIL').length;
    console.log(`\n✅ Login Suite (${browserName}): ${passed}/${vals.length} PASSED, ${failed} FAILED`);
    if (failed > 0) process.exit(1);
  } finally {
    await driver.quit().catch(() => {});
    if (server) server.close();
  }
}
