const { expect } = require('@playwright/test');

class AdminPage {
  constructor(page) {
    this.page = page;
    this.adminLink = page.getByRole('link', { name: 'Admin' });
    this.breadcrumb = page.getByText('Admin / User Management');
    this.systemUsersHeading = page.getByRole('heading', { name: 'System Users' });
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.resetButton = page.getByRole('button', { name: 'Reset' });
    this.addButton = page.getByRole('button', { name: 'Add' });
    this.tableHeader = page.locator('.oxd-table-header');
    this.rows = page.locator('.oxd-table-card');
    this.recordsInfo = page.locator('.orangehrm-horizontal-padding .oxd-text');
    this.toast = page.locator('.oxd-toast');

    this.addUserHeading = page.getByRole('heading', { name: 'Add User' });
    this.saveButton = page.getByRole('button', { name: 'Save' });
    this.cancelButton = page.getByRole('button', { name: 'Cancel' });
    this.fieldErrors = page.locator('.oxd-input-field-error-message');
  }
  

  field(label) {
    return this.page.locator('.oxd-input-group').filter({ hasText: label });
  }

  get usernameInput() {
    return this.field('Username').locator('input');
  }

  get employeeNameInput() {
    return this.field('Employee Name').locator('input');
  }

  cell(row, column) {
    const index = { username: 1, role: 2, employeeName: 3, status: 4 }[column];
    return row.locator('.oxd-table-cell').nth(index);
  }

  async open() {
    await this.adminLink.click();
    await this.expectOnSystemUsers();
  }

  async expectOnSystemUsers() {
    await expect(this.page).toHaveURL(/admin\/viewSystemUsers/);
    await expect(this.systemUsersHeading).toBeVisible();
  }

  async expectFiltersVisible() {
    await expect(this.breadcrumb).toBeVisible();
    await expect(this.usernameInput).toBeEditable();
    await expect(this.employeeNameInput).toHaveAttribute('placeholder', 'Type for hints...');
    await expect(this.searchButton).toBeEnabled();
    await expect(this.resetButton).toBeEnabled();
    await expect(this.addButton).toBeVisible();
    await expect(this.tableHeader).toContainText('Username');
  }

  async expectFiltersEmpty() {
    await expect(this.usernameInput).toHaveValue('');
    await expect(this.field('User Role')).toContainText('-- Select --');
    await expect(this.field('Status')).toContainText('-- Select --');
  }

  async fillUsername(username) {
    await this.usernameInput.fill(username);
    await expect(this.usernameInput).toHaveValue(username);
  }

  async selectDropdown(label, option) {
    await this.field(label).locator('.oxd-select-text').click();
    await this.page.getByRole('option', { name: option, exact: true }).click();
    await expect(this.field(label)).toContainText(option);
  }

  async selectUserRole(role) {
    await this.selectDropdown('User Role', role);
  }

  async selectStatus(status) {
    await this.selectDropdown('Status', status);
  }

  async search() {
    await Promise.all([
      this.page.waitForResponse((res) => res.url().includes('/api/v2/admin/users') && res.ok()),
      this.searchButton.click(),
    ]);
  }

  async reset() {
    await this.resetButton.click();
  }

  async expectUserRow({ username, role, status }) {
    await expect(this.recordsInfo).toContainText(/Records? Found/);
    const row = this.rows.filter({ hasText: username }).first();
    await expect(this.cell(row, 'username')).toHaveText(username);
    if (role) await expect(this.cell(row, 'role')).toHaveText(role);
    if (status) await expect(this.cell(row, 'status')).toHaveText(status);
  }

  async expectEveryRow(column, value) {
    await expect(this.rows.first()).toBeVisible();
    const count = await this.rows.count();
    for (let i = 0; i < count; i++) {
      await expect(this.cell(this.rows.nth(i), column)).toHaveText(value);
    }
  }

  async expectNoRecords() {
    await expect(this.toast).toContainText('No Records Found');
    await expect(this.recordsInfo).toContainText('No Records Found');
    await expect(this.rows).toHaveCount(0);
  }

  async openAddUser() {
    await this.addButton.click();
    await expect(this.page).toHaveURL(/admin\/saveSystemUser/);
    await expect(this.addUserHeading).toBeVisible();
  }

  async expectAddUserFormActions() {
    await expect(this.saveButton).toBeVisible();
    await expect(this.cancelButton).toBeVisible();
  }

  async saveUser() {
    await this.saveButton.click();
  }

  async cancelAddUser() {
    await this.cancelButton.click();
  }

  async expectRequiredErrors(minCount) {
    await expect(this.fieldErrors.first()).toHaveText('Required');
    expect(await this.fieldErrors.count()).toBeGreaterThanOrEqual(minCount);
    await expect(this.page).toHaveURL(/admin\/saveSystemUser/);
  }
}

module.exports = { AdminPage };
