const { test: base, expect } = require('@playwright/test');

// Never contact a real service, even when a page submits a form or opens a new tab.
const test = base.extend({
  context: async ({ context, baseURL }, use) => {
    const errors = [];
    context.on('page', page => page.on('pageerror', error => errors.push(error.message)));
    context.on('response', response => {
      const url = new URL(response.url());
      if (url.origin === baseURL && response.status() >= 400) {
        errors.push(response.status() + ' ' + url.pathname);
      }
    });
    await context.route('**/*', route => {
      const request = route.request();
      const local = new URL(request.url()).origin === baseURL;
      return local && request.method() === 'GET' ? route.continue() : route.abort();
    });
    await use(context);
    expect(errors, 'Uncaught page errors and failed local responses').toEqual([]);
  },
});

// Firefox supports narrow touch viewports but not Playwright's isMobile option.
const phone = (width, height) => ({
  viewport: { width, height },
  hasTouch: true,
  isMobile: async ({ browserName }, use) => use(browserName !== 'firefox'),
});

module.exports = { test, expect, phone };
