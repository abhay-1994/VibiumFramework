/**
 * AdminPage.ts
 * ------------
 * Page object for Admin > User Management > System Users.
 * Lets a test search users and read the results table.
 */
import { BasePage } from './BasePage';

export class AdminPage extends BasePage {
  // Locators
  // The Username box has no id/name, so we find it through its label "Username".
  private readonly usernameSearchInput = { xpath: "//label[text()='Username']/../following-sibling::div/input" };
  private readonly searchButton = { css: 'button[type="submit"]' };
  private readonly recordsFoundText = { xpath: "//span[contains(normalize-space(.),'Found')]" };
  // 2nd column of every row in the results table = Username
  private readonly usernameCells = { css: '.oxd-table-card .oxd-table-cell:nth-child(2)' };

  // The server address that returns the list of users
  private readonly usersApi = '**/api/v2/admin/users**';

  // Methods
  /** Open the page and wait until the first list of users is loaded. */
  async open(): Promise<void> {
    await this.waitForResponse(this.usersApi, () => this.navigateTo('/web/index.php/admin/viewSystemUsers'));
    await this.waitForLoadingToFinish();
  }

  /** Type a username, press Search and wait for the new results. */
  async searchByUsername(username: string): Promise<void> {
    await this.type(this.usernameSearchInput, username);
    // Wait for the server to answer, then for the table to finish loading.
    await this.waitForResponse(this.usersApi, () => this.click(this.searchButton));
    await this.waitForLoadingToFinish();
  }

  /** Text above the table, e.g. "(1) Record Found". */
  async getRecordsFoundText(): Promise<string> {
    return this.getText(this.recordsFoundText);
  }

  /** All usernames shown in the results table. */
  async getUsernamesInTable(): Promise<string[]> {
    return this.getAllTexts(this.usernameCells);
  }
}
