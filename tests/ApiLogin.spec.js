const { test, expect } = require('../fixtures/login.fixture');

test.describe('Login with users created through the API', () => {
  test('API-created ESS user can log in through the UI', async ({ usersApi, loginPage }) => {
    const user = await usersApi.createUserWithEmployee({ role: 'ESS' });

    await loginPage.goto();
    await loginPage.login(user.username, user.password);
    await loginPage.expectLoggedInAs(`${user.firstName} ${user.lastName}`);
  });

  test('API-created ESS user does not see Admin menu', async ({ usersApi, loginPage }) => {
    const user = await usersApi.createUserWithEmployee({ role: 'ESS' });

    await loginPage.goto();
    await loginPage.login(user.username, user.password);
    await loginPage.expectLoggedInAs(`${user.firstName} ${user.lastName}`);
    await loginPage.expectMenuItems({ visible: ['Leave', 'Time', 'My Info'], hidden: ['Admin', 'PIM'] });
  });

  test('API-created Admin user sees Admin and PIM menus', async ({ usersApi, loginPage }) => {
    const user = await usersApi.createUserWithEmployee({ role: 'Admin' });

    await loginPage.goto();
    await loginPage.login(user.username, user.password);
    await loginPage.expectLoggedInAs(`${user.firstName} ${user.lastName}`);
    await loginPage.expectMenuItems({ visible: ['Admin', 'PIM', 'Leave'] });
  });


  test('API-created user is listed in Admin > System Users', async ({ usersApi, admin }) => {
    const user = await usersApi.createUserWithEmployee({ role: 'ESS' });

    const saved = await usersApi.getUser(user.id);
    expect(saved.userName).toBe(user.username);
    expect(saved.status).toBe(true);

    await admin.open();
    await admin.fillUsername(user.username);
    await admin.search();
    await admin.expectUserRow({ username: user.username, role: 'ESS', status: 'Enabled' });
  });

  
  test('Disabled API-created user cannot log in', async ({ usersApi, loginPage }) => {
    const user = await usersApi.createUserWithEmployee({ enabled: false });

    await loginPage.goto();
    await loginPage.login(user.username, user.password);
    await loginPage.expectLoginError('Account disabled');
  });

  test('Wrong password for an API-created user shows Invalid credentials', async ({ usersApi, loginPage }) => {
    const user = await usersApi.createUserWithEmployee();

    await loginPage.goto();
    await loginPage.login(user.username, `${user.password}-wrong`);
    await loginPage.expectLoginError('Invalid credentials');
  });

  test('User deleted through the API can no longer log in', async ({ usersApi, loginPage }) => {
    const user = await usersApi.createUserWithEmployee();
    await usersApi.deleteUsers([user.id]);

    await loginPage.goto();
    await loginPage.login(user.username, user.password);
    await loginPage.expectLoginError('Invalid credentials');
  });

  test('API-created user can log out after logging in', async ({ usersApi, loginPage }) => {
    const user = await usersApi.createUserWithEmployee();

    await loginPage.goto();
    await loginPage.login(user.username, user.password);
    await loginPage.expectLoggedInAs(`${user.firstName} ${user.lastName}`);
    await loginPage.logout();
    await expect(loginPage.loginButton).toBeVisible();
  });
});
