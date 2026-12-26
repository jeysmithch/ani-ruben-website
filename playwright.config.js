const { existsSync } = require('node:fs');
const { chromium, defineConfig } = require('@playwright/test');

const baseURL = 'http://127.0.0.1:8766';
const systemChromium = '/usr/bin/chromium';
const useSystem = !existsSync(chromium.executablePath()) && existsSync(systemChromium);

module.exports = defineConfig({
  testDir: './tests',
  workers: 2,
  webServer: {
    command: 'python3 -m http.server 8766 --bind 127.0.0.1',
    stderr: 'ignore',
    url: baseURL,
  },
  use: {
    baseURL,
    serviceWorkers: 'block',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        browserName: 'chromium',
        launchOptions: { executablePath: process.env.CHROMIUM_PATH || (useSystem ? systemChromium : undefined) },
      },
    },
    { name: 'firefox', use: { browserName: 'firefox' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
});
