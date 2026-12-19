import { env } from './env';

export type GridBrowserName = 'Chrome' | 'pw-firefox' | 'pw-webkit';

export interface CloudCapabilityOptions {
  browserName: GridBrowserName;
  browserVersion?: string;
  platform?: string;
  testName: string;
}

/**
 * Builds provider-specific desired capabilities and WebSocket endpoint URLs
 * for cloud Playwright Grid execution with automated network logs, console logs,
 * video recordings, and failure screenshots enabled.
 */
export function buildCloudWsEndpoint(options: CloudCapabilityOptions): string {
  const platform = options.platform || env.gridPlatform;
  const browserVersion = options.browserVersion || 'latest';

  if (env.cloudProvider === 'browserstack') {
    const browserMap: Record<GridBrowserName, string> = {
      Chrome: 'chrome',
      'pw-firefox': 'playwright-firefox',
      'pw-webkit': 'playwright-webkit',
    };

    const caps = {
      browser: browserMap[options.browserName],
      browser_version: browserVersion,
      os: platform === 'Windows 11' ? 'Windows' : 'OS X',
      os_version: platform === 'Windows 11' ? '11' : 'Sonoma',
      name: options.testName,
      build: env.buildName,
      'browserstack.username': env.browserstack.username,
      'browserstack.accessKey': env.browserstack.accessKey,
      'browserstack.local': env.browserstack.local,
      'browserstack.networkLogs': env.enableNetworkLogs,
      'browserstack.console': env.enableConsoleLogs ? 'verbose' : 'disable',
      'browserstack.debug': true,
      'browserstack.video': env.enableVideo,
    };

    return `wss://cdp.browserstack.com/playwright?caps=${encodeURIComponent(JSON.stringify(caps))}`;
  }

  const capabilities = {
    browserName: options.browserName,
    browserVersion,
    'LT:Options': {
      platform,
      build: env.buildName,
      name: options.testName,
      user: env.lt.username,
      accessKey: env.lt.accessKey,
      network: env.enableNetworkLogs,
      console: env.enableConsoleLogs,
      video: env.enableVideo,
      visual: env.enableVisual,
      resolution: env.gridResolution,
      tunnel: env.lt.tunnel,
      playwrightClientVersion: '1.52.0',
    },
  };

  return `wss://cdp.lambdatest.com/playwright?capabilities=${encodeURIComponent(JSON.stringify(capabilities))}`;
}
