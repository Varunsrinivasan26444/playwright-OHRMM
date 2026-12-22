const { expect } = require('@playwright/test');

const API = 'https://opensource-demo.orangehrmlive.com/web/index.php/api/v2';
const ROLE_IDS = { Admin: 1, ESS: 2 };

class UsersApi {
  constructor(request) {
    this.request = request;
    this.createdUserIds = [];
    this.createdEmpNumbers = [];
  }

  async createEmployee({ firstName, lastName }) {
    const res = await this.request.post(`${API}/pim/employees`, {
      data: { firstName, middleName: '', lastName, empPicture: null, employeeId: '' },
    });
    expect(res.ok(), `create employee: ${res.status()}`).toBeTruthy();
    const { data } = await res.json();
    this.createdEmpNumbers.push(data.empNumber);
    return data;
  }

  async createUser({ username, password, empNumber, role = 'ESS', enabled = true }) {
    const res = await this.request.post(`${API}/admin/users`, {
      data: { username, password, status: enabled, userRoleId: ROLE_IDS[role], empNumber },
    });
    expect(res.ok(), `create user: ${res.status()}`).toBeTruthy();
    const { data } = await res.json();
    this.createdUserIds.push(data.id);
    return data;
  }

  async createUserWithEmployee({ role = 'ESS', enabled = true } = {}) {
    const suffix = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
    const firstName = 'Api';
    const lastName = `User${suffix}`;
    const username = `api_user_${suffix}`;
    const password = `Test@${suffix}a`;

    const employee = await this.createEmployee({ firstName, lastName });
    const user = await this.createUser({ username, password, empNumber: employee.empNumber, role, enabled });

    return { id: user.id, empNumber: employee.empNumber, username, password, firstName, lastName, role };
  }

  async getUser(id) {
    const res = await this.request.get(`${API}/admin/users/${id}`);
    expect(res.ok(), `get user: ${res.status()}`).toBeTruthy();
    return (await res.json()).data;
  }

  async deleteUsers(ids) {
    if (!ids.length) return;
    await this.request.delete(`${API}/admin/users`, { data: { ids } });
    this.createdUserIds = this.createdUserIds.filter((id) => !ids.includes(id));
  }

  async cleanup() {
    await this.deleteUsers(this.createdUserIds);
    if (this.createdEmpNumbers.length) {
      await this.request.delete(`${API}/pim/employees`, { data: { ids: this.createdEmpNumbers } });
      this.createdEmpNumbers = [];
    }
  }
}

module.exports = { UsersApi };
