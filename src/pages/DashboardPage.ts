/**
 * DashboardPage.ts
 * ----------------
 * Page object for the first page you see after login.
 * It also covers the parts shown on every page after login:
 * the left side menu and the user menu (top right) with "Logout".
 */
import { BasePage } from './BasePage';

export class DashboardPage extends BasePage {
  // Locators
  private readonly menuItemNames = { css: '.oxd-main-menu-item--name' };
  private readonly userDropdown = { css: '.oxd-userdropdown-tab' };
  private readonly logoutLink = { xpath: "//a[text()='Logout']" };

  /** A side menu link found by its visible text, e.g. "PIM". */
  private menuItem(name: string) {
    return { xpath: `//a[contains(@class,'oxd-main-menu-item')][.//span[text()='${name}']]` };
  }

  // Methods
  /** Wait until the browser is on the dashboard (used right after login). */
  async waitForPageToLoad(): Promise<void> {
    await this.waitForUrl('**/dashboard/**');
  }

  /** Names of all links in the left side menu. */
  async getMenuItems(): Promise<string[]> {
    return this.getAllTexts(this.menuItemNames);
  }

  /** Click a link in the left side menu, e.g. openMenu('PIM'). */
  async openMenu(name: string): Promise<void> {
    await this.click(this.menuItem(name));
  }

  /** Open the user menu (top right) and click Logout. */
  async logout(): Promise<void> {
    await this.click(this.userDropdown);
    await this.click(this.logoutLink);
    await this.waitForUrl('**/auth/login');
  }
}
