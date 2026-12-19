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
│   ├── pages/                         # Page Object Model classes
│   └── utils/                         # Env loader, telemetry logger, cloud capabilities
├── tests/
│   ├── auth.spec.ts                   # Parallel data-driven auth suite
│   ├── catalog.spec.ts                # Parallel data-driven search/filter/sort suite
│   └── checkout.serial.spec.ts        # Serial E2E cart + checkout validation flow
├── playwright.config.ts               # Local cross-browser config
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
npm run typecheck         # TypeScript verification
```

### View Reports

```bash
npm run report:html
npm run report:allure:generate
npm run report:allure:open
```

> **Note**: Generating Allure reports locally requires the Allure CLI (`allure`) or Java installed. In GitHub Actions, the combined Allure report is generated automatically via `simple-elf/allure-report-action`.

## Cloud Playwright Grid Setup

1. Copy `.env.example` to `.env`.
2. Set `CLOUD_PROVIDER` to `lambdatest` or `browserstack`.
3. Fill in your provider credentials and set `BASE_URL` to a publicly reachable URL (or enable `LT_TUNNEL=true` / `BROWSERSTACK_LOCAL=true`).
4. Run:

```bash
npm run test:cloud
```
