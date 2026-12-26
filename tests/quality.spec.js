const { statSync } = require('node:fs');
const path = require('node:path');
const { test, expect } = require('./fixtures');

// Run axe directly in the test page. The production site never ships it.
async function audit(page, state) {
  await page.evaluate(() => document.fonts.ready);
  if (!await page.evaluate(() => !!window.axe)) {
    await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
  }
  const violations = await page.evaluate(async () => {
    const report = await window.axe.run();
    return report.violations.map(({ id, nodes }) => ({
      id,
      elements: nodes.map(node => [node.target, node.failureSummary]),
    }));
  });
  expect.soft(violations, state).toEqual([]);
}

test.describe('automated accessibility checks', () => {
  test.use({ reducedMotion: 'reduce' });

  for (const colorScheme of ['light', 'dark']) {
    test('homepage, invalid form and privacy in ' + colorScheme, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto('/');
      await audit(page, 'Homepage');
      await page.locator('#contactForm button[type="submit"]').click();
      await expect(page.locator('#parentName')).toHaveAttribute('aria-invalid', 'true');
      await audit(page, 'Form validation');
      await page.goto('/privacy.html');
      await audit(page, 'Privacy');
    });
  }

  test('mobile navigation and practice feedback', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto('/');
    await page.locator('#hamburger').click();
    await audit(page, 'Navigation');
    await page.locator('#mobileMenu a[href="#alphabet"]').click();
    await page.locator('[aria-controls="practicePanel"]').click();
    await page.locator('#practiceChoices').getByRole('button', { name: 'բ', exact: true }).click();
    await expect(page.locator('#practiceNext')).toBeVisible();
    await audit(page, 'Practice match');
  });

  test('resource dialogs and filtered worksheets', async ({ page }) => {
    await page.goto('/');
    await page.locator('#resourcesParentsLink').click();
    await audit(page, 'Parent resources');
    await page.keyboard.press('Escape');
    await page.locator('#worksheetsLink').click();
    await page.getByRole('button', { name: 'Alphabet', exact: true }).click();
    await audit(page, 'Filtered worksheets');
  });
});

test('reverse tabbing keeps focus clear of the fixed header', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const selector of ['.contact-detail a', '.faq-list summary', '.learning-modes button']) {
    const control = page.locator(selector).first();
    await control.focus();
    await page.keyboard.press('Tab');
    await page.evaluate(() => window.scrollBy(0, document.activeElement.getBoundingClientRect().top - 75));
    await page.keyboard.press('Shift+Tab');
    await expect(control).toBeFocused();
    const header = await page.locator('#navbar').boundingBox();
    expect((await control.boundingBox()).y, selector).toBeGreaterThanOrEqual(header.y + header.height);
  }
});

test('carousel pause persists outside the controls and only the current slide is exposed', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.install();
  await page.goto('/');
  for (const [name, track] of [['credentials', '#credentialsTrack'], ['testimonials', '#testimonialTrack']]) {
    await page.getByRole('button', { name: 'Pause ' + name }).click();
    await page.locator('#themeToggle').focus();
    const current = page.locator(track + ' > :not([inert])');
    await expect(current).toHaveCount(1);
    const content = await current.innerText();
    await page.clock.fastForward(6000);
    await expect(current).toHaveText(content);
    await page.getByRole('button', { name: 'Play ' + name }).click();
    await page.clock.fastForward(6000);
    await expect(current).not.toHaveText(content);
  }
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 568 } });

  test('all reviews and credentials remain readable', async ({ page }) => {
    await page.goto('/');
    for (const selector of ['.credential-box', '.testimonial-card']) {
      const cards = page.locator(selector);
      await expect(cards.last()).toBeVisible();
      for (const card of await cards.all()) {
        const bounds = await card.boundingBox();
        expect(bounds.x).toBeGreaterThanOrEqual(0);
        expect(bounds.x + bounds.width).toBeLessThanOrEqual(321);
      }
    }
    await expect(page.locator('.rotation-toggle:visible')).toHaveCount(0);
  });
});

test('homepage selects one image per illustration within the image budget', async ({ page, baseURL }) => {
  const requests = [];
  page.on('request', request => {
    const url = new URL(request.url());
    if (url.origin === baseURL) requests.push(url.pathname);
  });
  await page.goto('/');
  const illustrations = page.locator('.hero-image img, .program-card img, .about-portrait img');
  await expect(illustrations).toHaveCount(5);
  for (const illustration of await illustrations.all()) {
    await illustration.scrollIntoViewIfNeeded();
    await illustration.evaluate(image => image.decode());
  }
  const urls = await illustrations.evaluateAll(images => images.map(img => new URL(img.currentSrc).pathname));
  expect(new Set(urls).size).toBe(5);
  for (const url of urls) {
    expect(url).toMatch(/\.webp$/);
    expect(requests.filter(request => request === url)).toHaveLength(1);
    expect(requests).not.toContain(url.replace(/\.webp$/, '.png'));
  }
  // Source bytes are deterministic across engines and independent of HTTP compression.
  const bytes = urls.reduce((sum, url) => sum + statSync(path.join(__dirname, '..', url)).size, 0);
  expect(bytes).toBeLessThanOrEqual(575 * 1024);
  expect(requests.filter(url => url.endsWith('.pdf'))).toEqual([]);
});
