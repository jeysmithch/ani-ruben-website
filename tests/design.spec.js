const { test, expect } = require('./fixtures');

test.use({ contextOptions: { reducedMotion: 'reduce' } });

// Sample solid surfaces only. Let the browser composite CSS colors before
// applying the WCAG relative luminance formula to the resulting sRGB values.
async function checkTextContrast(page, selectors) {
  const ratios = await page.evaluate(selectors => {
    const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    function paint(color) {
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 1, 1);
    }
    function luminance() {
      const [r, g, b] = Array.from(ctx.getImageData(0, 0, 1, 1).data, byte => {
        const c = byte / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }
    return selectors.map(selector => {
      const element = document.querySelector(selector);
      if (!element?.getClientRects().length) throw new Error(`Missing or hidden: ${selector}`);
      const layers = [];
      for (let node = element; node; node = node.parentElement) {
        layers.unshift(getComputedStyle(node).backgroundColor);
      }
      paint('white');
      layers.forEach(paint);
      const background = luminance();
      paint(getComputedStyle(element).color);
      const text = luminance();
      return (Math.max(text, background) + 0.05) / (Math.min(text, background) + 0.05);
    });
  }, selectors);
  selectors.forEach((selector, i) => expect.soft(ratios[i], selector).toBeGreaterThanOrEqual(4.5));
}

test('both pages render local Latin and Armenian fonts and theme icons', async ({ page }) => {
  for (const path of ['/', '/privacy.html']) {
    await page.goto(path);
    const loadedFamilies = await page.evaluate(async () => {
      await document.fonts.ready;
      return [...document.fonts].filter(face => face.status === 'loaded')
        .map(face => face.family.replace(/^['"]|['"]$/g, ''));
    });
    expect(loadedFamilies).toEqual(expect.arrayContaining(['Outfit', 'Nunito', 'Noto Sans Armenian']));
    const toggle = page.locator('#themeToggle');
    const icon = toggle.locator('svg:visible use');
    await expect.poll(() => icon.evaluate(el => el.getBBox().width)).toBeGreaterThan(0);
    await toggle.click();
    await expect.poll(() => icon.evaluate(el => el.getBBox().width)).toBeGreaterThan(0);
  }
});

for (const colorScheme of ['light', 'dark']) {
  test(`body text, controls and links have readable contrast in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('html')).toHaveCSS('color-scheme', colorScheme);
    await checkTextContrast(page, [
      'body', '.hero-description', '.hero-note', '.highlights li', '.program-card li', '.benefit-card p',
      '.faq-list summary', '.program-link', '.program-worksheet', '.age-tag', '.trial-steps li', '.alphabet-print a',
      '#smallLetter', '#letterPronunciation', '#letterExample', '.resource-card p',
      '#contactForm label', '#parentName', '#childAge', '.recaptcha-notice a',
    ]);
    await page.locator('.learning-modes [aria-pressed="true"]').hover();
    await checkTextContrast(page, ['.learning-modes [aria-pressed="true"]']);
    await page.locator('#resources a[href="#worksheetsModal"]').click();
    await page.locator('.worksheet-filters [aria-pressed="true"]').hover();
    await checkTextContrast(page, [
      '.worksheet-filters [aria-pressed="true"]', '.worksheet-count',
      '.worksheets-modal__card-desc', '.worksheets-modal__download',
    ]);
    await page.keyboard.press('Escape');
    await page.getByRole('link', { name: 'Resources for Parents' }).click();
    await checkTextContrast(page, ['.resources-modal__intro', '.resources-modal__name', '.resources-modal__desc']);
    await page.goto('/privacy.html');
    await checkTextContrast(page, [
      '.legal-updated', 'main li', 'main .text-link[href="/"]', 'main a[href^="mailto:"]', 'main .btn-secondary',
    ]);
    await page.getByRole('link', { name: /Back to home/ }).hover();
    await checkTextContrast(page, ['main .btn-secondary']);
  });
}

test('forced colors preserve the menu lines, slide indicators and selected letter', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
  await page.goto('/');
  test.skip(!await page.evaluate(() => matchMedia('(forced-colors: active)').matches),
    'This engine does not emulate forced colors.');
  const bars = page.locator('#hamburger span');
  await expect(bars).toHaveCount(3);
  for (const bar of await bars.all()) {
    await expect(bar).toBeVisible();
    await expect(bar).toHaveCSS('border-top-style', 'solid');
  }
  const dots = await page.locator('#sliderDots .slider-dot').evaluateAll(buttons =>
    buttons.map(button => getComputedStyle(button, '::before').borderTopStyle));
  expect(dots.length).toBeGreaterThan(1);
  expect(dots.every(style => style === 'solid')).toBe(true);
  const letter = page.locator('#alphabetGrid button').first();
  await letter.click();
  await expect(letter.locator('.armenian')).toHaveCSS('text-decoration-line', 'underline');
});

test('keyboard focus stays visible on phone controls in both themes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const colorScheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/');
    for (const [from, to] of [['#themeToggle', '#hamburger'], ['#parentName', '#childName']]) {
      await page.locator(from).press('Tab');
      const focused = page.locator(to);
      await expect(focused).toBeFocused();
      await expect(focused).toBeInViewport();
      await expect(focused).not.toHaveCSS('outline-style', 'none');
      await expect(focused).not.toHaveCSS('outline-width', '0px');
      await expect(focused).not.toHaveCSS('outline-color', 'rgba(0, 0, 0, 0)');
    }
  }
});

test('primary actions, navigation and dialog controls have 44px targets', async ({ page }) => {
  async function checkTarget(selector) {
    const target = page.locator(selector);
    await expect(target).toBeVisible();
    const box = await target.boundingBox();
    expect(Math.min(box.width, box.height), selector).toBeGreaterThanOrEqual(44);
  }

  await page.setViewportSize({ width: 969, height: 768 });
  await page.goto('/');
  await checkTarget('nav a[href="#contact"]');
  await page.setViewportSize({ width: 320, height: 568 });
  await checkTarget('#hamburger');
  await checkTarget('#hero a[href="#contact"]');
  await checkTarget('#contactForm button[type="submit"]');
  for (const name of ['Resources for Parents', 'Free Worksheets']) {
    await page.getByRole('link', { name }).click();
    await checkTarget('[aria-modal="true"]:visible button[aria-label^="Close"]');
    await page.keyboard.press('Escape');
  }
});

test('short screens and small desktops fit form fields, dialogs and policy text', async ({ page }) => {
  async function checkWidth(selector) {
    await page.evaluate(() => document.fonts.ready);
    const clipped = await page.locator(selector).evaluateAll(elements => elements.filter(el => {
      const { left, right } = el.getBoundingClientRect();
      return left < -1 || right > innerWidth + 1 || el.scrollWidth > el.clientWidth + 1;
    }).map(el => el.id || el.className || el.tagName));
    expect(clipped, `${selector} at ${page.viewportSize().width}px`).toEqual([]);
  }

  for (const [width, height] of [[320, 568], [390, 844], [969, 768]]) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await checkWidth('#hero .hero-buttons, .form-group, #contactForm button');
    await page.getByRole('link', { name: 'Free Worksheets' }).click();
    await checkWidth('.worksheets-modal__panel, .worksheets-modal__card');
    const lastDownload = page.getByRole('dialog').getByRole('link').last();
    await lastDownload.scrollIntoViewIfNeeded();
    await expect(lastDownload).toBeInViewport({ ratio: 0.99 });
    await page.goto('/privacy.html');
    await checkWidth('main h1, main p, main li, nav .nav-inner');
  }
});
