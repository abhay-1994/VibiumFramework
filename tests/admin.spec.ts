/**
 * admin.spec.ts
 * -------------
 * Tests for Admin > User Management (searching system users).
 */
import { expect } from 'chai';
import { LoginPage } from '../src/pages/LoginPage';
import { DashboardPage } from '../src/pages/DashboardPage';
import { AdminPage } from '../src/pages/AdminPage';
import { validUser } from '../test-data/users';

describe('Admin - User Management', () => {
  const loginPage = new LoginPage();
  const dashboardPage = new DashboardPage();
  const adminPage = new AdminPage();

  beforeEach(async () => {
    await loginPage.open();
    await loginPage.login(validUser.username, validUser.password);
    await dashboardPage.waitForPageToLoad();
    await adminPage.open();
  });

  it('should find the "Admin" user when searching by username', async () => {
    await adminPage.searchByUsername('Admin');

    expect(await adminPage.getRecordsFoundText()).to.equal('(1) Record Found');
    expect(await adminPage.getUsernamesInTable()).to.deep.equal(['Admin']);
  });

  it('should show "No Records Found" for a username that does not exist', async () => {
    await adminPage.searchByUsername('user_that_does_not_exist_12345');

    expect(await adminPage.getRecordsFoundText()).to.equal('No Records Found');
  });
});
