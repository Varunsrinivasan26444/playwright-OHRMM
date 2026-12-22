const { test } = require('../fixtures/login.fixture');

test.describe('Admin - User Management', () => {
  test.beforeEach(async ({ admin }) => {
    await admin.open();
  });

  test('System Users page shows all filters and actions', async ({ admin }) => {
    await admin.expectFiltersVisible();
    await admin.expectFiltersEmpty();
  });

  test('Search by username "Admin" returns the Admin user', async ({ admin }) => {
    await admin.fillUsername('Admin');
    await admin.search();
    await admin.expectUserRow({ username: 'Admin', role: 'Admin', status: 'Enabled' });
  });


  test('Filter by User Role "ESS" shows only Employee users', async ({ admin }) => {
    await admin.selectUserRole('ESS');
    await admin.search();
    await admin.expectEveryRow('role', 'ESS');
  });

  test('Filter by Status "Enabled" shows only enabled users', async ({ admin }) => {
    await admin.selectStatus('Enabled');
    await admin.search();
    await admin.expectEveryRow('status', 'Enabled');
  });

  test('Search with a non-existent username shows No Records Found', async ({ admin }) => {
    await admin.fillUsername(`no_such_user_${Date.now()}`);
    await admin.search();
    await admin.expectNoRecords();
  });

  test('Reset clears all filters', async ({ admin }) => {
    await admin.fillUsername('Admin');
    await admin.selectUserRole('Admin');
    await admin.selectStatus('Enabled');
    await admin.reset();
    await admin.expectFiltersEmpty();
  });

  test('Add button opens the Add User form', async ({ admin }) => {
    await admin.openAddUser();
    await admin.expectAddUserFormActions();
  });

  test('Saving an empty Add User form shows Required errors', async ({ admin }) => {
    await admin.openAddUser();
    await admin.saveUser();
    await admin.expectRequiredErrors(4);
  });

  test('Cancel on Add User form returns to System Users', async ({ admin }) => {
    await admin.openAddUser();
    await admin.cancelAddUser();
    await admin.expectOnSystemUsers();
  });
});
