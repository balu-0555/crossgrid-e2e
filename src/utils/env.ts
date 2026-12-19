import dotenv from 'dotenv';

dotenv.config();

export type CloudProvider = 'lambdatest' | 'browserstack';

export const env = {
  baseUrl: process.env.BASE_URL || 'http://127.0.0.1:4173',
  isCI: Boolean(process.env.CI),
  cloudProvider: (process.env.CLOUD_PROVIDER || 'lambdatest').toLowerCase() as CloudProvider,
  buildName: process.env.BUILD_NAME || `crossgrid-e2e-${new Date().toISOString().slice(0, 10)}`,
  gridPlatform: process.env.GRID_PLATFORM || 'Windows 11',
  gridResolution: process.env.GRID_RESOLUTION || '1440x900',
  enableVideo: (process.env.ENABLE_VIDEO ?? 'true').toLowerCase() === 'true',
  enableNetworkLogs: (process.env.ENABLE_NETWORK_LOGS ?? 'true').toLowerCase() === 'true',
  enableConsoleLogs: (process.env.ENABLE_CONSOLE_LOGS ?? 'true').toLowerCase() === 'true',
  enableVisual: (process.env.ENABLE_VISUAL ?? 'false').toLowerCase() === 'true',
  lt: {
    username: process.env.LT_USERNAME || '',
    accessKey: process.env.LT_ACCESS_KEY || '',
    tunnel: (process.env.LT_TUNNEL ?? 'false').toLowerCase() === 'true',
  },
  browserstack: {
    username: process.env.BROWSERSTACK_USERNAME || '',
    accessKey: process.env.BROWSERSTACK_ACCESS_KEY || '',
    local: (process.env.BROWSERSTACK_LOCAL ?? 'false').toLowerCase() === 'true',
  },
};
