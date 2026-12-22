const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  timeout: 90_000,
  expect: { timeout: 15_000 },
  use: {
    baseURL: 'https://opensource-demo.orangehrmlive.com',
    navigationTimeout: 60_000,
  },
});
