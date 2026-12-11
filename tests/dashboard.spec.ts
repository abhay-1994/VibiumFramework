/**
 * dashboard.spec.ts
 * -----------------
 * Tests for the pages you see after login: side menu and logout.
 */
import { expect } from 'chai';
import { LoginPage } from '../src/pages/LoginPage';
import { DashboardPage } from '../src/pages/DashboardPage';
import { validUser, expectedMenuItems } from '../test-data/users';

describe('Dashboard Page', () => {
  const loginPage = new LoginPage();
  const dashboardPage = new DashboardPage();

  // Every test here needs a logged-in user, so we log in first.
  beforeEach(async () => {
    await loginPage.open();
    await loginPage.login(validUser.username, validUser.password);
    await dashboardPage.waitForPageToLoad();
  });

  it('should show the main menu items @smoke', async () => {
    const menuItems = await dashboardPage.getMenuItems();

    expect(menuItems).to.include.members(expectedMenuItems);
  });

  it('should open the PIM page from the side menu', async () => {
    await dashboardPage.openMenu('PIM');

    expect(await dashboardPage.getHeaderText()).to.equal('PIM');
    expect(await dashboardPage.getCurrentUrl()).to.contain('/pim/');
  });

  it('should logout and go back to the login page @smoke', async () => {
    await dashboardPage.logout();

    expect(await loginPage.isLoginPageDisplayed()).to.equal(true);
    expect(await loginPage.getCurrentUrl()).to.contain('/auth/login');
  });
});
