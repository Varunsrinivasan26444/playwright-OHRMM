const { expect } = require('@playwright/test');

const LOGIN_URL = 'https://opensource-demo.orangehrmlive.com/web/index.php/auth/login';

class LoginPage {
  constructor(page) {
    this.page = page;
    this.username = page.getByRole('textbox', { name: 'Username' });
    this.password = page.getByRole('textbox', { name: 'Password' });
    this.loginButton = page.getByRole('button', { name: 'Login' });
    this.errorAlert = page.locator('.oxd-alert-content-text');
    this.userDropdown = page.locator('.oxd-userdropdown-name');
    this.sidebar = page.locator('.oxd-main-menu');
  }

  async goto() {
    await this.page.goto(LOGIN_URL, { waitUntil: 'domcontentloaded' });
    await expect(this.loginButton).toBeVisible();
  }

  async login(username, password) {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.loginButton.click();
  }

  async expectLoggedInAs(fullName) {
    await expect(this.page).toHaveURL(/dashboard/);
    await expect(this.userDropdown).toHaveText(fullName);
  }

  async expectLoginError(message) {
    await expect(this.errorAlert).toHaveText(message);
    await expect(this.page).toHaveURL(/auth\/login/);
  }

  async expectMenuItems({ visible = [], hidden = [] }) {
    for (const item of visible) {
      await expect(this.sidebar.getByRole('link', { name: item })).toBeVisible();
    }
    for (const item of hidden) {
      await expect(this.sidebar.getByRole('link', { name: item })).toHaveCount(0);
    }
  }

  async logout() {
    await this.userDropdown.click();
    await this.page.getByRole('menuitem', { name: 'Logout' }).click();
    await expect(this.page).toHaveURL(/auth\/login/);
  }
}

module.exports = { LoginPage };
