const base = require('@playwright/test');
const { validUser } = require('./credentials.json');
const { PimPage } = require('../pages/PimPage');
const { AdminPage } = require('../pages/AdminPage');
const { LoginPage } = require('../pages/LoginPage');
const { TimePage } = require('../pages/TimePage');
const { UsersApi } = require('../api/UsersApi');

const test = base.test.extend({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  loggedInPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await base.expect(page).toHaveTitle('OrangeHRM');
    await loginPage.login(validUser.username, validUser.password);
    await base.expect(page).toHaveURL(/dashboard/);
    await base.expect(page.locator('#app')).toContainText('My Actions');
    await use(page);
  },

  pim: async ({ loggedInPage }, use) => {
    await use(new PimPage(loggedInPage));
  },

  admin: async ({ loggedInPage }, use) => {
    await use(new AdminPage(loggedInPage));
  },

  time: async ({ loggedInPage }, use) => {
    await use(new TimePage(loggedInPage));
  },

  // Runs in its own browser context so the API session never shares cookies with the test's `page`.
  usersApi: async ({ browser }, use) => {
    const context = await browser.newContext();
    const loginPage = new LoginPage(await context.newPage());
    await loginPage.goto();
    await loginPage.login(validUser.username, validUser.password);
    await base.expect(loginPage.page).toHaveURL(/dashboard/);

    const api = new UsersApi(context.request);
    await use(api);

    await api.cleanup();
    await context.close();
  },
});

module.exports = { test, expect: base.expect };
