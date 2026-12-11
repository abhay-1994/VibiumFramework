# Vibium + TypeScript UI Test Framework (OrangeHRM)

A simple, beginner-friendly UI automation framework for
[OrangeHRM demo](https://opensource-demo.orangehrmlive.com/), built with **Vibium**.

| Tool | What it does here |
|------|-------------------|
| [Vibium](https://github.com/VibiumDev/vibium) | Opens Chrome and controls it (click, type, read text ...) |
| TypeScript | The language the tests are written in |
| Mocha | Runs the tests (`describe` / `it` / `beforeEach`) |
| Chai | Checks results (`expect(x).to.equal(y)`) |
| Mochawesome | Creates an HTML test report |

---

## 1. Setup (one time)

You need **Node.js 18 or newer** (`node -v` to check).

```bash
npm install
```

Chrome for Testing is downloaded automatically the first time a test runs.

## 2. Run the tests

| Command | What it runs |
|---------|--------------|
| `npm test` | All tests, browser visible |
| `npm run test:headless` | All tests, browser hidden (faster) |
| `npm run test:smoke` | Only tests with `@smoke` in their name |
| `npm run test:login` | Only `tests/login.spec.ts` |
| `npm run test:dashboard` | Only `tests/dashboard.spec.ts` |
| `npm run test:admin` | Only `tests/admin.spec.ts` |
| `npm run typecheck` | Checks the TypeScript code for mistakes (no browser) |

After a run, open **`reports/test-report.html`** in a browser to see the report.
If a test fails, a screenshot is saved in **`reports/screenshots/`**.

---

## 3. Project structure

```
VibiumFramework/
├── config/
│   └── config.ts            <- URL, username/password, timeouts, headless
├── src/
│   ├── pages/               <- Page Objects (one class per page)
│   │   ├── BasePage.ts      <- common actions: click, type, getText, wait...
│   │   ├── LoginPage.ts
│   │   ├── DashboardPage.ts
│   │   └── AdminPage.ts
│   └── utils/
│       └── BrowserManager.ts <- opens / closes the browser (Vibium)
├── test-data/
│   └── users.ts             <- test data (valid & invalid users, menu names)
├── tests/
│   ├── hooks.ts             <- runs before/after EVERY test (open/close browser)
│   ├── login.spec.ts        <- the tests
│   ├── dashboard.spec.ts
│   └── admin.spec.ts
├── reports/                 <- created when tests run (report + screenshots)
├── .mocharc.json            <- Mocha settings (timeout, retries, reporter)
├── tsconfig.json            <- TypeScript settings
└── package.json             <- dependencies and npm scripts
```

## 4. How it works

```
 login.spec.ts          LoginPage.ts               BasePage.ts            Vibium
 ─────────────          ────────────               ───────────            ──────
 loginPage.login() ──►  type(usernameInput) ──►    page.find().fill() ──► Chrome
                        type(passwordInput)
                        click(loginButton)
```

1. **hooks.ts** opens a fresh browser before every test and closes it after.
2. **The test** (`*.spec.ts`) only says *what* to do: `loginPage.login(...)`.
3. **The page object** knows *how*: which element to type into / click.
4. **BasePage** talks to Vibium and adds helpful error messages.

This is the **Page Object Model (POM)**. If a button changes on the website,
you fix ONE locator in ONE page class, and every test keeps working.

---

## 5. Write your own test (step by step)

Example: test that the **My Info** menu opens the right page.

**Step 1: add a test** to `tests/dashboard.spec.ts`:

```ts
it('should open My Info from the side menu', async () => {
  await dashboardPage.openMenu('My Info');

  expect(await dashboardPage.getHeaderText()).to.equal('PIM');
});
```

That's it: the login is already done in `beforeEach`, and `openMenu` already exists.

**Step 2: need a new page?** Create `src/pages/PimPage.ts`:

```ts
import { BasePage } from './BasePage';

export class PimPage extends BasePage {
  // 1. Locators: HOW to find elements
  private readonly addButton = { xpath: "//button[normalize-space()='Add']" };

  // 2. Methods: WHAT a user can do
  async clickAdd(): Promise<void> {
    await this.click(this.addButton);
  }
}
```

Then use it in a test: `const pimPage = new PimPage();` → `await pimPage.clickAdd();`

**Rules to follow**
- Tests never contain selectors, only page object methods.
- Test data goes in `test-data/`, settings go in `config/config.ts`.
- One test checks one thing, and does not depend on another test.
- Never use fixed waits (`wait(5000)`). Vibium waits for elements automatically.

---

## 6. Vibium cheat sheet

```ts
import { browser } from 'vibium';

const bro  = await browser.start({ headless: false }); // open Chrome
const page = await bro.page();                         // get the tab

await page.go('https://example.com');                  // open a URL
await page.find({ css: '#username' }).fill('Admin');   // type
await page.find({ css: 'button[type="submit"]' }).click();
const text = await page.find({ css: 'h6' }).text();    // read text
const all  = await page.findAll({ css: '.menu-item' });// many elements
await page.waitForURL('**/dashboard/**');              // wait for URL
await page.screenshot();                               // PNG (Buffer)

await bro.stop();                                      // close Chrome
```

**Locators: always pass an object**

| Write this | Meaning |
|------------|---------|
| `{ css: 'input[name="username"]' }` | CSS selector |
| `{ xpath: "//a[text()='Logout']" }` | XPath |
| `{ placeholder: 'Username' }` | element with that placeholder |
| `{ role: 'button', text: 'Login' }` | button with that text |

> ⚠️ `page.find('button')` (a plain string) is **not** CSS in Vibium. A string is a
> natural-language description for Vibium's AI features. Always use `{ css: ... }`.
> In this framework TypeScript stops you from passing a string by mistake.

---

## 7. Login details

The tests log in with **`Admin` / `admin123`**, the public demo login shown on the
OrangeHRM login page. **`admin` / `admin` is rejected by the site** ("Invalid
credentials"), so it is used in the *negative* login test instead.

To use another login without changing code:

```powershell
# Windows PowerShell
$env:ORANGEHRM_USERNAME="Admin"; $env:ORANGEHRM_PASSWORD="admin123"; npm test
```
```bash
# Mac / Linux / Git Bash
ORANGEHRM_USERNAME=Admin ORANGEHRM_PASSWORD=admin123 npm test
```

Other settings you can override the same way: `BASE_URL`, `HEADLESS=true`.

---

## 8. Troubleshooting

| Problem | Why / Fix |
|---------|-----------|
| A test times out sometimes | The demo site is public and shared, so it can be slow. Timeouts are in `config/config.ts`. Mocha retries a failed test once (`"retries": 1` in `.mocharc.json`; set it to `0` to see every failure). |
| `element is obscured` | The window is too small and OrangeHRM hides the side menu. The size is set in `config.viewport`. |
| `net::ERR_NETWORK_CHANGED` / `ERR_INTERNET_DISCONNECTED` | Your internet connection dropped. Run again. |
| First run is slow | Vibium is downloading Chrome. This only happens once. |
| Data on the site looks different | Anyone can edit the demo site, and it is reset regularly. Tests only check data that is always there (the `Admin` user). |
