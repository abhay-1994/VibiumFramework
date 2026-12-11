/**
 * login.spec.ts
 * -------------
 * Tests for the Login page.
 *
 * Every test follows the same 3 steps (AAA pattern):
 *   Arrange -> get the page ready
 *   Act     -> do what the user does
 *   Assert  -> check the result with expect(...)
 *
 * The browser is opened/closed for you in tests/hooks.ts.
 */
import { expect } from 'chai';
import { LoginPage } from '../src/pages/LoginPage';
import { DashboardPage } from '../src/pages/DashboardPage';
import { validUser, invalidUsers } from '../test-data/users';

describe('Login Page', () => {
  const loginPage = new LoginPage();
  const dashboardPage = new DashboardPage();

  // Arrange: every test starts on the login page
  beforeEach(async () => {
    await loginPage.open();
  });

  it('should login with valid credentials @smoke', async () => {
    // Act
    await loginPage.login(validUser.username, validUser.password);
    await dashboardPage.waitForPageToLoad();

    // Assert
    expect(await dashboardPage.getHeaderText()).to.equal('Dashboard');
    expect(await dashboardPage.getCurrentUrl()).to.contain('/dashboard');
  });

  // Data-driven test: the same test runs once for each row in invalidUsers
  invalidUsers.forEach((user) => {
    it(`should show an error for ${user.description}`, async () => {
      await loginPage.login(user.username, user.password);

      expect(await loginPage.getErrorMessage()).to.equal('Invalid credentials');
    });
  });

  it('should show "Required" when username and password are empty', async () => {
    await loginPage.clickLogin();

    expect(await loginPage.getRequiredFieldMessages()).to.deep.equal(['Required', 'Required']);
  });
});
