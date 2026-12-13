import { By, Key, until } from './driver-factory.js';
import { seleniumConfig } from '../selenium.config.js';

export class BasePage {
  constructor(driver) {
    this.driver = driver;
    this.timeout = seleniumConfig.explicitWaitMs;
  }

  async waitVisible(locator, timeout = this.timeout) {
    const el = await this.driver.wait(until.elementLocated(locator), timeout);
    await this.driver.wait(until.elementIsVisible(el), timeout);
    return el;
  }

  async jsClick(el) {
    await this.driver.executeScript('arguments[0].scrollIntoView({block:"center"}); arguments[0].click();', el);
  }

  async clickButton(substr, rootXpath = '') {
    const el = await this.driver.wait(
      until.elementLocated(By.xpath(`${rootXpath}//button[contains(., "${substr}")]`)),
      this.timeout
    );
    await this.jsClick(el);
    return el;
  }

  async clickXpath(xp) {
    const el = await this.driver.wait(until.elementLocated(By.xpath(xp)), this.timeout);
    await this.jsClick(el);
    return el;
  }

  async typeReact(el, value) {
    await el.sendKeys(Key.CONTROL, 'a', Key.BACK_SPACE);
    if (value) await el.sendKeys(value);
  }

  async selectByValue(selectEl, value) {
    const opt = await selectEl.findElement(By.css(`option[value="${value}"]`));
    await opt.click();
  }

  async bodyText() {
    return await this.driver.findElement(By.tagName('body')).getText();
  }

  async waitBodyContains(substrOrList, timeout = this.timeout) {
    const needles = Array.isArray(substrOrList) ? substrOrList : [substrOrList];
    await this.driver.wait(async () => {
      const txt = await this.driver.findElement(By.tagName('body')).getText();
      return needles.some((s) => txt.includes(s));
    }, timeout, `Timed out waiting for text: ${needles.join(' OR ')}`);
  }

  async setViewport(width, height) {
    await this.driver.manage().window().setRect({ width, height, x: 0, y: 0 });
  }
}

export class AuthPage extends BasePage {
  async open(baseUrl) {
    await this.driver.get(baseUrl);
    await this.waitVisible(By.xpath('//*[contains(text(), "Welcome Back")]'));
  }

  async switchTab(label) {
    await this.clickButton(label);
  }

  async selectCategory(roleLabel) {
    await this.clickButton(roleLabel);
  }

  async getIdentifierInput() {
    return await this.waitVisible(By.xpath('//form//input[@type="text"]'));
  }

  async getPasswordInput() {
    return await this.waitVisible(By.xpath('//form//input[@type="password" or @placeholder="••••••••"]'));
  }

  async submitLogin() {
    await this.clickButton('Sign In as');
  }

  async quickDemoLogin(nameSubstr) {
    await this.clickButton(nameSubstr);
  }
}

export class ShellPage extends BasePage {
  async clickSidebar(label) {
    await this.clickButton(label, '//aside');
  }

  async signOut() {
    await this.clickSidebar('Sign Out');
    await this.waitVisible(By.xpath('//*[contains(text(), "Welcome Back")]'));
  }

  async openNotifications() {
    await this.clickXpath('//header//button[@title="Notifications"]');
  }

  async openProfile() {
    await this.clickXpath('//header//button[@title="Profile"]');
  }

  async openCart() {
    await this.clickXpath('//header//button[@title="Open Shopping Cart"]');
  }

  async openSearchModal() {
    await this.clickXpath('//header//button[contains(., "Search")]');
  }

  async toggleTheme() {
    await this.clickXpath('//button[@title="Toggle Dark / Light Mode"]');
  }
}
