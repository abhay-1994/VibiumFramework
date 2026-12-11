/**
 * LoginPage.ts
 * ------------
 * Page object for: https://opensource-demo.orangehrmlive.com/web/index.php/auth/login
 *
 * A page object has two parts:
 *   1. Locators -> HOW to find each element on this page
 *   2. Methods  -> WHAT a user can do on this page
 * Tests only call the methods; they never use selectors directly.
 */
import { BasePage } from './BasePage';
import { config } from '../../config/config';

export class LoginPage extends BasePage {
  // 1. Locators
  private readonly usernameInput = { css: 'input[name="username"]' };
  private readonly passwordInput = { css: 'input[name="password"]' };
  private readonly loginButton = { css: 'button[type="submit"]' };
  private readonly loginTitle = { css: '.orangehrm-login-title' };
  private readonly errorAlert = { css: '.oxd-alert-content-text' };
  private readonly requiredMessages = { css: '.oxd-input-field-error-message' };

  // 2. Methods
  async open(): Promise<void> {
    await this.navigateTo('/web/index.php/auth/login');
  }

  async enterUsername(username: string): Promise<void> {
    await this.type(this.usernameInput, username);
  }

  async enterPassword(password: string): Promise<void> {
    await this.type(this.passwordInput, password);
  }

  async clickLogin(): Promise<void> {
    await this.click(this.loginButton);
  }

  /** Type username + password and press Login. */
  async login(username: string, password: string): Promise<void> {
    await this.enterUsername(username);
    await this.enterPassword(password);
    await this.clickLogin();
  }

  /** Text of the red alert box, e.g. "Invalid credentials". */
  async getErrorMessage(): Promise<string> {
    return this.getText(this.errorAlert);
  }

  /** All "Required" messages shown under empty fields. */
  async getRequiredFieldMessages(): Promise<string[]> {
    return this.getAllTexts(this.requiredMessages);
  }

  async isLoginPageDisplayed(): Promise<boolean> {
    return this.isVisible(this.loginTitle, config.elementTimeout);
  }
}
