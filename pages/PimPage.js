const { expect } = require('@playwright/test');

class PimPage {
  constructor(page) {
    this.page = page;
    this.pimLink = page.getByRole('link', { name: 'PIM' });
    this.employeeName = page.getByRole('textbox', { name: 'Type for hints...' }).first();
    this.employeeId = page.getByRole('textbox').nth(2);
    this.supervisorName = page.getByRole('textbox', { name: 'Type for hints...' }).nth(1);
    this.searchButton = page.getByRole('button', { name: 'Search' });
  }

  field(label) {
    return this.page.locator('.oxd-input-group').filter({ hasText: label });
  }

  async open() {
    await this.pimLink.click();
    await expect(this.page).toHaveURL(/pim/);
    await expect(this.page.locator('#app')).toContainText('Employee List');
  }

  async fillEmployeeName(name) {
    await this.employeeName.fill(name);
    await expect(this.employeeName).toHaveValue(name);
  }

  async fillEmployeeId(id) {
    await this.employeeId.fill(id);
    await expect(this.employeeId).toHaveValue(id);
  }

  async fillSupervisorName(name) {
    await this.supervisorName.fill(name);
    await expect(this.supervisorName).toHaveValue(name);
  }

  async openDropdown(label) {
    await this.field(label).locator('.oxd-select-text').click();
  }

  async selectDropdown(label, option) {
    await this.openDropdown(label);
    await this.page.getByRole('option', { name: option }).click();
    await expect(this.field(label)).toContainText(option);
  }

  async openEmploymentStatus() {
    await this.openDropdown('Employment Status');
  }

  async selectEmploymentStatus(option) {
    await this.selectDropdown('Employment Status', option);
  }

  async selectInclude(option) {
    await this.selectDropdown('Include', option);
  }

  async selectJobTitle(option) {
    await this.selectDropdown('Job Title', option);
  }

  async selectSubUnit(option) {
    await this.selectDropdown('Sub Unit', option);
  }

  async search() {
    await this.searchButton.click();
  }
}

module.exports = { PimPage };
