/**
 * BasePage.ts
 * -----------
 * The parent class of every page object.
 * It holds the common actions (click, type, read text, wait ...) so the
 * page classes stay short and easy to read.
 *
 * IMPORTANT Vibium tip:
 *   Always find elements with an object such as { css: '...' } or { xpath: '...' }.
 *   A plain string like page.find('button') is treated by Vibium as an AI
 *   description ("the blue button"), NOT as a CSS selector.
 */
import type { Page, SelectorOptions } from 'vibium';
import { BrowserManager } from '../utils/BrowserManager';
import { config } from '../../config/config';

/** How to find an element, e.g. { css: '#id' } or { xpath: "//button" }. */
export type Locator = SelectorOptions;

export class BasePage {
  /** The current browser page (tab). Comes from BrowserManager. */
  protected get page(): Page {
    return BrowserManager.getPage();
  }

  // ---------- Navigation ----------

  /** Open a path of the website, e.g. '/web/index.php/auth/login'. */
  protected async navigateTo(path: string): Promise<void> {
    await this.page.go(config.baseUrl + path);
  }

  /** Wait until the address bar matches a pattern, e.g. '**\/dashboard/**'. */
  protected async waitForUrl(pattern: string): Promise<void> {
    await this.page.waitForURL(pattern, { timeout: config.pageLoadTimeout });
  }

  async getCurrentUrl(): Promise<string> {
    return this.page.url();
  }

  // ---------- Actions ----------

  /** Click an element. Vibium waits until it is visible and clickable. */
  protected async click(locator: Locator): Promise<void> {
    await this.step('click', locator, () =>
      this.page.find(locator, { timeout: config.elementTimeout }).click({ timeout: config.elementTimeout }),
    );
  }

  /** Clear a text box and type new text into it. */
  protected async type(locator: Locator, text: string): Promise<void> {
    await this.step('type into', locator, () =>
      this.page.find(locator, { timeout: config.elementTimeout }).fill(text, { timeout: config.elementTimeout }),
    );
  }

  /**
   * Do an action that loads data from the server (open a page, press Search ...)
   * and wait until the server has answered.
   * urlPattern is the API address, e.g. '**\/api/v2/admin/users**'.
   *
   * Example:
   *   await this.waitForResponse('**\/api/v2/admin/users**', () => this.click(this.searchButton));
   */
  protected async waitForResponse(urlPattern: string, action: () => Promise<void>): Promise<void> {
    await this.page.capture.response(urlPattern, action, { timeout: config.pageLoadTimeout });
  }

  // ---------- Reading the page ----------

  /** Get the visible text of one element (spaces at both ends removed). */
  protected async getText(locator: Locator): Promise<string> {
    return this.step('read text of', locator, async () => {
      const text = await this.page.find(locator, { timeout: config.elementTimeout }).text();
      return text.trim();
    });
  }

  /** Get the text of ALL elements that match, as a list. */
  protected async getAllTexts(locator: Locator): Promise<string[]> {
    const elements = await this.page.findAll(locator, { timeout: config.elementTimeout });
    return elements.map((element) => element.info.text.trim());
  }

  /** true if the element is on the page and visible, false otherwise. */
  protected async isVisible(locator: Locator, timeout = 5_000): Promise<boolean> {
    try {
      return await this.page.find(locator, { timeout }).isVisible();
    } catch {
      return false;
    }
  }

  // ---------- OrangeHRM helpers ----------

  /** The title in the top bar of every page after login, e.g. "Dashboard". */
  async getHeaderText(): Promise<string> {
    return this.getText({ css: '.oxd-topbar-header-breadcrumb h6' });
  }

  /** OrangeHRM shows spinning circles while it loads data. Wait until they are gone. */
  protected async waitForLoadingToFinish(): Promise<void> {
    await this.page.waitForFunction(
      "document.querySelectorAll('.oxd-loading-spinner').length === 0",
      { timeout: config.pageLoadTimeout },
    );
  }

  // ---------- Internal ----------

  /**
   * Runs an action and, if it fails, adds WHICH element failed to the error.
   * Vibium's own message does not always name the element.
   */
  private async step<T>(action: string, locator: Locator, work: () => Promise<T>): Promise<T> {
    try {
      return await work();
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      throw new Error(`Could not ${action} element ${JSON.stringify(locator)}\nReason: ${reason}`, {
        cause: error,
      });
    }
  }
}
