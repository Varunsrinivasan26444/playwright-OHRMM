const { test, expect } = require('../fixtures/login.fixture');

test.describe('Time module', () => {
  test.beforeEach(async ({ time }) => {
    await time.open();
  });

  test.describe('Timesheets', () => {
    test('Employee Timesheets page loads with filter and pending list', async ({ time }) => {
      await expect(time.input('Employee Name')).toHaveAttribute('placeholder', 'Type for hints...');
      await expect(time.viewButton).toBeEnabled();
      await expect(time.heading('Timesheets Pending Action')).toBeVisible();
    });

    test('View without an employee shows Required', async ({ time }) => {
      await time.view();
      await time.expectFieldError('Employee Name', 'Required');
    });

    test('View with a typed but unselected employee shows Invalid', async ({ time }) => {
      await time.typeEmployee(`nobody_${Date.now()}`);
      await time.view();
      await time.expectFieldError('Employee Name', 'Invalid');
    });

    test('Viewing a selected employee opens their timesheet', async ({ time, page }) => {
      const name = await time.pickFirstEmployee('a');
      await time.view();
      await expect(page).toHaveURL(/time\/viewTimesheet\/employeeId\/\d+/);
      await expect(time.heading(`Timesheet for ${name.split(' ')[0]}`)).toBeVisible();
    });

    test('My Timesheets shows the current timesheet with a status', async ({ time, page }) => {
      await time.openMenu('Timesheets', 'My Timesheets');
      await time.expectPage(/time\/viewMyTimesheet/, 'My Timesheet');
      await expect(page.locator('.orangehrm-timesheet-footer')).toContainText('Status:');
    });
  });

  test.describe('Attendance', () => {
    test('Punch In/Out page shows the punch form', async ({ time, page }) => {
      await time.openMenu('Attendance', 'Punch In/Out');
      await expect(page).toHaveURL(/attendance\/punch(In|Out)/);
      await expect(time.heading(/Punch (In|Out)/)).toBeVisible();
      await expect(page.getByRole('button', { name: /^(In|Out)$/ })).toBeVisible();
    });

    test('My Records page loads with a date filter', async ({ time }) => {
      await time.openMenu('Attendance', 'My Records');
      await time.expectPage(/attendance\/viewMyAttendanceRecord/, 'My Attendance Records');
      await expect(time.input('Date')).toBeVisible();
    });

    test('Employee Records page loads with View button', async ({ time }) => {
      await time.openMenu('Attendance', 'Employee Records');
      await time.expectPage(/attendance\/viewAttendanceRecord/, 'Employee Attendance Records');
      await expect(time.viewButton).toBeEnabled();
    });

    test('Attendance Configuration shows the settings and Save', async ({ time, page }) => {
      await time.openMenu('Attendance', 'Configuration');
      await time.expectPage(/attendance\/configuration/, 'Attendance Configuration');
      await expect(page.locator('.oxd-switch-input')).toHaveCount(3);
      await expect(time.saveButton).toBeEnabled();
    });
  });

  test.describe('Reports', () => {
    test('Project Report requires a project name', async ({ time }) => {
      await time.openMenu('Reports', 'Project Reports');
      await time.expectPage(/time\/displayProjectReportCriteria/, 'Project Report');
      await time.view();
      await time.expectFieldError('Project Name', 'Required');
    });

    test('Employee Report requires an employee name', async ({ time }) => {
      await time.openMenu('Reports', 'Employee Reports');
      await time.expectPage(/time\/displayEmployeeReportCriteria/, 'Employee Report');
      await time.view();
      await time.expectFieldError('Employee Name', 'Required');
    });

    test('Attendance Summary report can be viewed without filters', async ({ time, page }) => {
      await time.openMenu('Reports', 'Attendance Summary');
      await time.expectPage(/attendance\/displayAttendanceSummaryReportCriteria/, 'Attendance Total Summary Report');
      await time.view();
      await expect(page.locator('.orangehrm-report-container, .rgHeaderCell').first()).toBeVisible();
    });
  });

  test.describe('Project Info', () => {
    test('Customers list loads', async ({ time }) => {
      await time.openCustomers();
      await expect(time.addButton).toBeVisible();
    });

    test('Saving an empty customer shows Required', async ({ time }) => {
      await time.openCustomers();
      await time.openAddCustomer();
      await time.saveButton.click();
      await time.expectFieldError('Name', 'Required');
    });

    test('Cancel on Add Customer returns to the list', async ({ time }) => {
      await time.openCustomers();
      await time.openAddCustomer();
      await time.cancelButton.click();
      await time.expectPage(/time\/viewCustomers/, 'Customers');
    });

    test('Customer can be added and deleted', async ({ time }) => {
      const name = `PW Customer ${Date.now()}`;
      await time.openCustomers();
      await time.addCustomer(name, 'Created by Playwright');
      await expect(time.customerRow(name)).toHaveCount(1);
      await time.deleteCustomer(name);
    });

    test('Duplicate customer name shows Already exists', async ({ time }) => {
      const name = `PW Customer ${Date.now()}`;
      await time.openCustomers();
      await time.addCustomer(name);

      await time.openAddCustomer();
      await time.input('Name').fill(name);
      await time.expectFieldError('Name', 'Already exists');

      await time.cancelButton.click();
      await time.deleteCustomer(name);
    });

    test('Saving an empty project shows Required for Name and Customer', async ({ time }) => {
      await time.openMenu('Project Info', 'Projects');
      await time.expectPage(/time\/viewProjects/, 'Projects');
      await time.addButton.click();
      await time.expectPage(/time\/saveProject/, 'Add Project');
      await time.saveButton.click();
      await time.expectFieldError('Name', 'Required');
      await time.expectFieldError('Customer Name', 'Required');
    });
  });
});
