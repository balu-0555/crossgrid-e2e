import type { ConsoleMessage, Page, Request, Response, TestInfo } from '@playwright/test';

export interface TelemetryEntry {
  timestamp: string;
  level: 'console' | 'pageerror' | 'request-failed' | 'http-error';
  message: string;
  url?: string;
  status?: number;
}

/**
 * Attaches console, uncaught page errors, and failed/non-2xx network logs
 * to every Playwright test so failures always carry full diagnostic context.
 */
export function attachPageTelemetry(page: Page): {
  entries: TelemetryEntry[];
  flushToTestInfo: (testInfo: TestInfo) => Promise<void>;
} {
  const entries: TelemetryEntry[] = [];

  const onConsole = (msg: ConsoleMessage) => {
    if (msg.type() === 'error' || msg.type() === 'warning') {
      entries.push({
        timestamp: new Date().toISOString(),
        level: 'console',
        message: `[${msg.type().toUpperCase()}] ${msg.text()}`,
      });
    }
  };

  const onPageError = (err: Error) => {
    entries.push({
      timestamp: new Date().toISOString(),
      level: 'pageerror',
      message: err.message,
    });
  };

  const onRequestFailed = (req: Request) => {
    entries.push({
      timestamp: new Date().toISOString(),
      level: 'request-failed',
      message: `${req.method()} failed: ${req.failure()?.errorText || 'unknown error'}`,
      url: req.url(),
    });
  };

  const onResponse = (res: Response) => {
    if (res.status() >= 400) {
      entries.push({
        timestamp: new Date().toISOString(),
        level: 'http-error',
        message: `${res.request().method()} ${res.status()} ${res.statusText()}`,
        url: res.url(),
        status: res.status(),
      });
    }
  };

  page.on('console', onConsole);
  page.on('pageerror', onPageError);
  page.on('requestfailed', onRequestFailed);
  page.on('response', onResponse);

  const flushToTestInfo = async (testInfo: TestInfo) => {
    page.off('console', onConsole);
    page.off('pageerror', onPageError);
    page.off('requestfailed', onRequestFailed);
    page.off('response', onResponse);

    if (entries.length > 0) {
      await testInfo.attach('browser-and-network-logs', {
        body: Buffer.from(JSON.stringify(entries, null, 2), 'utf-8'),
        contentType: 'application/json',
      });
    }
  };

  return { entries, flushToTestInfo };
}
