const { test, expect } = require('../fixtures/login.fixture');

// test('Login functionality', async ({ page }) => {
//   await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
//  // await page.goto('https://facebook.com');
//   // Expect a title "to contain" a substring.
//  // await expect(page).toHaveTitle('Login');
// //  await page.locator('div').nth(4).tohavetitle('Login');
//  await page.getByPlaceholder('Username').fill('Admin');
//  await page.getByPlaceholder('Password').fill('admin123');
//  await page.getByRole('button', { name: 'Login' }).click();
// await softAssert(expect(page).toHaveURL('https://opensource-demo.orangehrmlive.com/web/index.php/dashboard/index'));
// });


// test('Assert functionality', async ({ loggedInPage: page }) => {
//   await page.getByRole('link', { name: 'PIM' }).click();
//   await expect(page).toHaveURL(/pim/);
//   await expect(page.locator('#app')).toContainText('Employee List');
//   await page.getByRole('textbox', { name: 'Type for hints...' }).first().fill('test12345');
//   await expect(page.getByRole('textbox', { name: 'Type for hints...' }).first()).toHaveValue('test12345');
//   await page.getByRole('textbox').nth(2).fill('VS12345678');
//   await expect(page.getByRole('textbox').nth(2)).toHaveValue('VS12345678');
//   await page.getByText('-- Select --').first().click()


test('Assert functionality', async ({ pim, page }) => {
  await pim.open();
  await pim.fillEmployeeName('test12345');
  await pim.fillEmployeeId('VS12345678');
  await pim.openEmploymentStatus();
  await expect(page.getByRole('option', { name: 'Full-Time Permanent' })).toBeVisible();
});


test('PIM functionality', async ({ pim }) => {
  await pim.open();
  await pim.fillEmployeeName('varun srinivasan');
  await pim.fillEmployeeId('VS390');
  await pim.selectEmploymentStatus('Full-Time Permanent');
  await pim.selectInclude('Current and Past Employees');
  await pim.fillSupervisorName('gopal');
  await pim.selectJobTitle('Automaton Tester');
  await pim.selectSubUnit('Engineering');
  await pim.search();
});

test('Leave functionality', async ({ loggedInPage: page }) => {
  await page.getByRole('link', { name: 'Leave' }).click();
  await page.getByRole('textbox', { name: 'yyyy-dd-mm' }).first().click();
  await page.getByText('6', { exact: true }).click();
  // await page.getByRole('textbox', { name: 'yyyy-dd-mm' }).nth(1).click({multiple: true});
  // await page.getByText('13', { exact: true }).click();
  // await page.locator('div').filter({ hasText: /^-- Select --$/ }).nth(2).click();
  // await page.getByRole('option', { name: 'Rejected' }).click();
  await page.locator('div').filter({ hasText: /^-- Select --$/ }).nth(4).click();
  await page.getByRole('option', { name: 'CAN - Personal' }).click();
  await page.getByRole('textbox', { name: 'Type for hints...' }).click();
  await page.getByRole('textbox', { name: 'Type for hints...' }).fill('Va');
  await page.getByRole('option', { name: 'Joseph Evans' }).click({force: true});
  await page.locator('div').filter({ hasText: /^-- Select --$/ }).nth(4).click();
  await page.getByRole('option', { name: 'Quality Assurance' }).click();
  await page.getByRole('button', { name: 'Search' }).click();
});



test('Time mangement functionality', async ({ loggedInPage: page }) => {
  await page.getByRole('link', { name: 'Time' }).click();
  await page.getByRole('textbox', { name: 'Type for hints...' }).click();
  await page.getByRole('textbox', { name: 'Type for hints...' }).fill('manda akhil user');
  await page.getByRole('option', { name: 'manda akhil user' }).click();
  await page.locator('form').getByRole('button', { name: 'View' }).click();
});


test('Admin user search functionality', async ({ loggedInPage: page }) => {
  await page.getByRole('link', { name: 'Admin' }).click();
  await expect(page).toHaveURL(/admin\/viewSystemUsers/);
  await expect(page.locator('#app')).toContainText('System Users');
  await page.getByRole('textbox').nth(1).fill('Admin');
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page.locator('#app')).toContainText('Record Found');
  await expect(page.getByRole('row').filter({ hasText: 'Admin' }).first()).toBeVisible();
});


