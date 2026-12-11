/**
 * hooks.ts
 * --------
 * Code that runs automatically around the tests in every spec file.
 * (Loaded through "require" in .mocharc.json - you don't import it yourself.)
 *
 *   beforeAll  -> once, before all tests: delete old screenshots
 *   beforeEach -> before every test: open a fresh browser
 *   afterEach  -> after every test: screenshot if it failed, then close the browser
 */
import type { Context } from 'mocha';
import { rm } from 'node:fs/promises';
import { BrowserManager } from '../src/utils/BrowserManager';
import { config } from '../config/config';

export const mochaHooks = {
  async beforeAll() {
    await rm(config.screenshotDir, { recursive: true, force: true });
  },

  async beforeEach() {
    await BrowserManager.start();
  },

  async afterEach(this: Context) {
    const test = this.currentTest;
    if (test?.state === 'failed') {
      try {
        const file = await BrowserManager.screenshot(test.fullTitle());
        console.log(`      Screenshot saved: ${file}`);
      } catch (error) {
        console.log(`      Could not take screenshot: ${(error as Error).message}`);
      }
    }
    await BrowserManager.stop();
  },
};
