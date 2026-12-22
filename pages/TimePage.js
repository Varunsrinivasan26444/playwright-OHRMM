const { expect } = require('@playwright/test');

class TimePage {
  constructor(page) {
    this.page = page;
    this.timeLink = page.getByRole('link', { name: 'Time' });
    this.viewButton = page.getByRole('button', { name: 'View' });
    this.addButton = page.getByRole('button', { name: 'Add' });
    this.saveButton = page.getByRole('button', { name: 'Save' });
    this.cancelButton = page.getByRole('button', { name: 'Cancel' });
    this.toast = page.locator('.oxd-toast');
    this.rows = page.locator('.oxd-table-card');
  }

  field(label) {
    const exactLabel = this.page.locator('label', { hasText: new RegExp(`^${label}\\s*\\*?$`) });
    return this.page.locator('.oxd-input-group').filter({ has: exactLabel });
  }

  input(label) {
    return this.field(label).locator('input').first();
  }

  heading(text) {
    return this.page.getByRole('heading', { name: text });
  }

  async open() {
    await this.timeLink.click();
    await expect(this.page).toHaveURL(/time\/viewEmployeeTimesheet/);
    await expect(this.heading('Select Employee')).toBeVisible();
  }

  async openMenu(tab, item) {
    await this.page.locator('.oxd-topbar-body-nav-tab').filter({ hasText: tab }).click();
    await this.page.getByRole('menuitem', { name: item, exact: true }).click();
  }

  async expectPage(urlPattern, headingText) {
    await expect(this.page).toHaveURL(urlPattern);
    await expect(this.heading(headingText)).toBeVisible();
  }

  async expectFieldError(label, message) {
    await expect(this.field(label).locator('.oxd-input-field-error-message')).toHaveText(message);
  }

  async expectToast(message) {
    await expect(this.toast).toContainText(message);
  }

  async typeEmployee(text) {
    await this.input('Employee Name').fill(text);
  }

  async pickFirstEmployee(text) {
    await this.typeEmployee(text);
    const option = this.page.getByRole('option').filter({ hasNotText: /Searching|No Records Found/ }).first();
    await expect(option).toBeVisible();
    const name = (await option.innerText()).trim();
    await option.click();
    return name;
  }

  async view() {
    await this.viewButton.click();
  }

  // Project Info > Customers
  async openCustomers() {
    await this.openMenu('Project Info', 'Customers');
    await this.expectPage(/time\/viewCustomers/, 'Customers');
  }

  async openAddCustomer() {
    await this.addButton.click();
    await this.expectPage(/time\/addCustomer/, 'Add Customer');
  }

  async addCustomer(name, description = '') {
    await this.openAddCustomer();
    await this.input('Name').fill(name);
    if (description) await this.field('Description').locator('textarea').fill(description);
    await this.saveButton.click();
    await this.expectToast('Successfully Saved');
    await expect(this.page).toHaveURL(/time\/viewCustomers/);
  }

  customerRow(name) {
    return this.rows.filter({ hasText: name });
  }

  async deleteCustomer(name) {
    await this.customerRow(name).locator('button:has(i.bi-trash)').click();
    await this.page.getByRole('button', { name: 'Yes, Delete' }).click();
    await this.expectToast('Successfully Deleted');
    await expect(this.customerRow(name)).toHaveCount(0);
  }
}

module.exports = { TimePage };
