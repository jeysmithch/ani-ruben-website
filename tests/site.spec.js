const { test, expect, phone } = require('./fixtures');

test('the selected theme carries over to the privacy page', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await page.getByRole('link', { name: 'Privacy Policy', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Privacy Policy' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Switch to light mode' }).click();
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'dark');
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('Armenian heading, programs and contact email remain readable', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#hero [lang="hy"]')).toHaveText('Սովորիր հայերեն!');
    // Playwright considers elements with opacity zero visible.
    await expect(page.locator('.program-card').first()).toHaveCSS('opacity', '1');
    await expect(page.locator('.contact-info')).toHaveCSS('opacity', '1');
    await expect(page.locator('#formFallback a')).toHaveAttribute('href', 'mailto:hello@aniruben.org');
    await expect(page.locator('#formFallback')).toBeVisible();
    await expect(page.locator('#contactForm')).toBeHidden();
  });
});

test('skip links move keyboard focus past navigation on both pages', async ({ page }) => {
  for (const path of ['/', '/privacy.html']) {
    await page.goto(path);
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('main')).toBeFocused();
  }
});

for (const name of ['Resources for Parents', 'Free Worksheets']) {
  test(`${name} keeps focus inside until Escape returns to the trigger`, async ({ page }) => {
    await page.goto('/');
    const trigger = page.getByRole('link', { name, exact: true });
    const dialog = page.getByRole('dialog', { name });
    const close = dialog.getByRole('button', { name: /Close/ });
    await trigger.press('Enter');
    await expect(close).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(dialog.getByRole('link').last()).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(close).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });
}

test('all twelve worksheet downloads resolve to distinct local PDFs', async ({ page, baseURL }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Free Worksheets' }).click();
  const links = page.getByRole('dialog').locator('a[download]');
  await expect(links).toHaveCount(12);
  const urls = await links.evaluateAll(items => items.map(link => link.href));
  expect(new Set(urls).size).toBe(12);
  for (const url of urls) {
    expect(new URL(url).origin).toBe(baseURL);
    const response = await page.request.get(url, { maxRedirects: 0 });
    expect(response.status(), url).toBe(200);
    expect(response.headers()['content-type'], url).toContain('application/pdf');
  }
});

test('keyboard selection updates alphabet details and pressed state', async ({ page }) => {
  await page.goto('/');
  const letters = page.locator('#alphabetGrid').getByRole('button');
  const details = page.getByRole('region', { name: 'Letter details' });
  await letters.first().press('Enter');
  await expect(letters.first()).toHaveAttribute('aria-pressed', 'true');
  await expect(details).toContainText('Arev');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Space');
  await expect(letters.first()).toHaveAttribute('aria-pressed', 'false');
  await expect(details).toContainText('Barev');
});

test('reduced motion keeps both carousels still and allows manual navigation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install();
  await page.goto('/');
  await page.clock.fastForward(5100);
  for (const label of ['credential', 'testimonial']) {
    await expect(page.getByRole('button', { name: 'Go to ' + label + ' 1' })).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: 'Go to ' + label + ' 2' }).click();
  }
  await page.clock.fastForward(5100);
  await expect(page.getByRole('button', { name: 'Go to credential 2' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'Go to testimonial 2' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('group', { name: 'Testimonial 2 of 3' })).toBeInViewport({ ratio: 0.9 });
});

test('autoplay pauses for keyboard focus and resumes when focus leaves', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.install();
  await page.goto('/');
  await page.clock.fastForward(5100);
  const second = page.getByRole('button', { name: 'Go to testimonial 2' });
  await expect(second).toHaveAttribute('aria-pressed', 'true');
  await second.focus();
  await page.clock.fastForward(5100);
  await expect(second).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#themeToggle').focus();
  await page.clock.fastForward(5100);
  await expect(page.getByRole('button', { name: 'Go to testimonial 3' })).toHaveAttribute('aria-pressed', 'true');
});

test('page and hero fit narrow phones through desktop widths', async ({ page }) => {
  await page.goto('/');
  for (const width of [320, 390, 600, 768, 968, 969, 1024, 1366, 1920]) {
    await page.setViewportSize({ width, height: 844 });
    // A parent with overflow hidden can clip a child without widening the page.
    const clipped = await page.evaluate(() => {
      const elements = document.querySelectorAll('.hero-title, .hero-description, .hero-buttons a, .contact-detail a, #contactForm');
      return [...elements].filter(element => {
        const { left, right } = element.getBoundingClientRect();
        return left < -1 || right > innerWidth + 1;
      }).map(element => element.className);
    });
    expect(clipped, `Layout at ${width}px`).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});

test.describe('phone', () => {
  test.use(phone(390, 844));

  test('the trial action and first field are in view without extra scrolling', async ({ page }) => {
    await page.goto('/');
    const trial = page.locator('#hero a[href="#contact"]');
    await expect(trial).toBeInViewport({ ratio: 1 });
    await trial.tap();
    await expect(page.locator('#parentName')).toBeInViewport({ ratio: 1 });
  });

  test('the mobile menu supports Escape and keyboard navigation', async ({ page }) => {
    await page.goto('/');
    const toggle = page.getByRole('button', { name: 'Toggle menu' });
    const menu = page.getByRole('dialog', { name: 'Navigation menu' });
    await toggle.press('Enter');
    await expect(menu.getByRole('link').first()).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(toggle).toBeFocused();
    await toggle.press('Enter');
    await menu.getByRole('link', { name: 'Programs' }).press('Enter');
    await expect(menu).toBeHidden();
    await expect(page.locator('#programs h2')).toBeInViewport();
  });

  test('tapping the first letter brings its example into view', async ({ page }) => {
    await page.goto('/');
    await page.locator('#alphabetGrid').getByRole('button').first().tap();
    await expect(page.locator('#letterExample')).toContainText('Arev');
    await expect(page.locator('#letterExample')).toBeInViewport({ ratio: 1 });
  });
});
