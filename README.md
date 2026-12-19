# CrossGrid E2E (`crossgrid-e2e`)

Cross-browser end-to-end web automation suite built with **Playwright**, **TypeScript**, **Page Object Model (POM)**, **data-driven JSON fixtures**, **Cloud Playwright Grid capabilities**, and **GitHub Actions CI/CD** with **HTML & Allure reporting**.

## Key Features

- **Resilient POM Architecture**: Strongly typed page objects in `src/pages/` using accessibility-first locators (`getByRole`, `getByLabel`, `getByTestId`).
- **Automated Diagnostics**: Custom Playwright fixture (`src/fixtures/test.fixture.ts`) captures browser console errors, uncaught page errors, failed/4xx/5xx network logs, traces, videos, and full-page failure screenshots.
- **Serial & Parallel Cross-Browser Execution**: Configured for Chromium, Firefox, and WebKit with parallel specs (`auth.spec.ts`, `catalog.spec.ts`) and a serial end-to-end checkout flow (`checkout.serial.spec.ts`).
- **Data-Driven JSON Fixtures**: Positive, negative, and boundary test scenarios stored in `src/fixtures/data/`.
- **Cloud Playwright Grid Ready**: `playwright.cloud.config.ts` and `src/utils/capabilities.ts` configure LambdaTest (`LT:Options`) and BrowserStack (`bstack:options`) with network logs, console logs, video recording, and failure screenshots via desired capabilities.
- **CI/CD & Reporting**: `.github/workflows/playwright.yml` runs a cross-browser matrix (Chromium, Firefox, WebKit), uploads Playwright HTML reports, and generates a combined Allure report artifact. Also supports manual dispatch against a Cloud Grid.
- **Self-Contained Demo App**: Includes `app/server.mjs` (CrossGrid Store) so local and CI runs are fast, deterministic, and independent of external site outages.

## Project Structure

```text
crossgrid-e2e/
├── .github/workflows/playwright.yml   # GitHub Actions CI/CD pipeline
├── app/                               # Self-contained demo web app
│   ├── server.mjs
│   └── public/
├── src/
│   ├── fixtures/
│   │   ├── test.fixture.ts            # POM injection + auto telemetry/screenshots
│   │   └── data/                      # JSON test data (positive, negative, boundary)
│   ├── pages/                         # Page Object Model classes (CrossGrid + SauceDemo)
│   └── utils/                         # Env loader, telemetry logger, cloud capabilities
├── tests/
│   ├── auth.spec.ts                   # Parallel data-driven auth suite
│   ├── catalog.spec.ts                # Parallel data-driven search/filter/sort suite
│   └── checkout.serial.spec.ts        # Serial E2E cart + checkout validation flow
├── tests-live/
│   └── saucedemo.spec.ts              # Live cross-browser suite against saucedemo.com
├── playwright.config.ts               # Local cross-browser config
├── playwright.saucedemo.config.ts     # Live-site SauceDemo cross-browser config
├── playwright.cloud.config.ts         # Cloud Playwright Grid config
└── tsconfig.json
```

## Quick Start

```bash
npm install
npx playwright install
```

### Run Tests Locally

```bash
npm test                  # All browsers (Chromium, Firefox, WebKit)
npm run test:chromium     # Chromium only
npm run test:firefox      # Firefox only
npm run test:webkit       # WebKit only
npm run test:parallel     # Parallel suites only
npm run test:serial       # Serial checkout flow only
npm run test:smoke        # Smoke tests (@smoke)
npm run test:saucedemo    # Live site suite (https://www.saucedemo.com)
npm run typecheck         # TypeScript verification
```

### Verified Test Results

| Suite | Target | Browsers | Result |
|---|---|---|---|
| CrossGrid Store (`npm test`) | Local demo app (`app/server.mjs`) | Chromium, Firefox, WebKit | **51/51 passed** (54.7s) |
| SauceDemo (`npm run test:saucedemo`) | Live site (`https://www.saucedemo.com`) | Chromium, Firefox, WebKit | **21/21 passed** (27.3s) |

### Live Website Testing (SauceDemo)

To demonstrate the framework against a real, publicly hosted site without affecting the deterministic local suite, `tests-live/saucedemo.spec.ts` runs 7 tests across Chromium, Firefox, and WebKit using `playwright.saucedemo.config.ts`:

- Valid login (`standard_user`), locked-out user (`locked_out_user`), wrong password, and empty credentials
- Price sorting (low-to-high and high-to-low)
- Full cart & checkout flow (add, remove, empty-form validation, order confirmation)
- **Defect detection (`SD-BUG-01`)**: automatically detects and annotates the known `problem_user` bug where all 6 product cards reuse a single duplicate image instead of 6 unique images.

View the live-site HTML report after running:

```bash
npx playwright show-report playwright-report-live
```

### View Reports

```bash
npm run report:html
npm run report:allure:generate
npm run report:allure:open
```

> **Note**: Generating Allure reports locally requires the Allure CLI (`allure`) or Java installed. In GitHub Actions, the combined Allure report is generated automatically using `allure-commandline` with Java 17.

## Cloud Playwright Grid Setup

1. Copy `.env.example` to `.env`.
2. Set `CLOUD_PROVIDER` to `lambdatest` or `browserstack`.
3. Fill in your provider credentials and set `BASE_URL` to a publicly reachable URL (or enable `LT_TUNNEL=true` / `BROWSERSTACK_LOCAL=true`).
4. Run:

```bash
npm run test:cloud
```

## Future Enhancements

- **API + UI Hybrid Testing**: Add Playwright `request` fixture tests for direct `/api/auth/login`, `/api/products`, and `/api/checkout` contract validation alongside UI flows.
- **Visual Regression Testing**: Integrate `expect(page).toHaveScreenshot()` snapshots to catch unintended layout, CSS, or image regressions across browsers.
- **Accessibility Audits (a11y)**: Plug in `@axe-core/playwright` to automatically check WCAG contrast, labels, ARIA roles, and keyboard navigation.
- **Mobile & Tablet Viewports**: Add responsive device projects (e.g., `iPhone 14`, `Pixel 7`) to verify layout and checkout usability on mobile screens.
- **Auth State Reuse (`storageState`)**: Save authenticated session state once via a setup project to speed up larger suites that don't need to re-login per test.
- **Hosted Demo App & Scheduled Runs**: Deploy `app/` to a live URL and schedule nightly GitHub Actions runs (`cron`) against both the hosted app and live demo targets with Slack/email failure alerts.
- **Dockerized Test Execution**: Add a `Dockerfile` / `docker-compose.yml` using the official Playwright image for identical local and CI browser environments.
- **Performance & Lighthouse Checks**: Capture Core Web Vitals (LCP, CLS, TTFB) and API latency thresholds during E2E runs.
- **Shared Telemetry in Serial Flows**: Attach `attachPageTelemetry` directly to `sharedPage` in `checkout.serial.spec.ts` without spinning up an unused per-test `page` fixture.
