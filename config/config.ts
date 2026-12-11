/**
 * config.ts
 * ---------
 * ONE place for all settings of the framework.
 * If the URL, user or timeouts change, you only edit this file.
 *
 * Every value can also be overridden from the terminal with an
 * environment variable, e.g.  HEADLESS=true  (see README).
 */
export const config = {
  // Website under test
  baseUrl: process.env.BASE_URL ?? 'https://opensource-demo.orangehrmlive.com',

  // Login used by the tests.
  // These are the public demo credentials shown on the OrangeHRM login page.
  // (We do NOT use the variable name USERNAME because Windows already uses it.)
  username: process.env.ORANGEHRM_USERNAME ?? 'Admin',
  password: process.env.ORANGEHRM_PASSWORD ?? 'admin123',

  // true  = browser runs in the background (faster, used on CI servers)
  // false = you can watch the browser while tests run
  headless: process.env.HEADLESS === 'true' || process.env.CI === 'true',

  // Screen size of the browser. OrangeHRM hides the side menu on small
  // screens, so we always use a normal laptop size.
  viewport: { width: 1366, height: 768 },

  // How long (in milliseconds) to wait for an element / a page.
  // The demo site is shared by many people and can be slow, so we are generous.
  elementTimeout: 30_000,
  pageLoadTimeout: 60_000,

  // Where screenshots of failed tests are saved
  screenshotDir: 'reports/screenshots',
};
