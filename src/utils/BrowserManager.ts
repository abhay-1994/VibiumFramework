/**
 * BrowserManager.ts
 * -----------------
 * Opens and closes the browser using Vibium.
 *
 * - start()      -> opens a new browser and a page (tab)
 * - getPage()    -> gives the current page to page objects
 * - screenshot() -> saves a picture of the page
 * - stop()       -> closes the browser
 *
 * tests/hooks.ts calls start() before every test and stop() after every
 * test, so every test begins with a fresh, clean browser.
 */
import { browser, type Browser, type Page } from 'vibium';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { config } from '../../config/config';

export class BrowserManager {
  private static browser: Browser | null = null;
  private static page: Page | null = null;

  /** Open a new browser window and get its first tab. */
  static async start(): Promise<void> {
    this.browser = await browser.start({ headless: config.headless });
    this.page = await this.browser.page();
    await this.page.setViewport(config.viewport);
  }

  /** The page (tab) that tests and page objects work with. */
  static getPage(): Page {
    if (!this.page) {
      throw new Error('Browser is not started. BrowserManager.start() runs in tests/hooks.ts.');
    }
    return this.page;
  }

  /** Save a PNG screenshot and return the file path. */
  static async screenshot(name: string): Promise<string> {
    const safeName = name.replace(/[^a-z0-9]+/gi, '_').slice(0, 100);
    const filePath = path.join(config.screenshotDir, `${safeName}.png`);
    await mkdir(config.screenshotDir, { recursive: true });
    await writeFile(filePath, await this.getPage().screenshot());
    return filePath;
  }

  /** Close the browser. Safe to call even if it is already closed. */
  static async stop(): Promise<void> {
    if (this.browser) {
      await this.browser.stop();
    }
    this.browser = null;
    this.page = null;
  }
}
