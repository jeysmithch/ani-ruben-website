const { test, expect } = require('./fixtures');

test.use({ contextOptions: { reducedMotion: 'reduce' } });

async function expectDestination(page, id) {
  const heading = page.locator(`#${id} h2`).first();
  await expect(heading).toBeInViewport({ ratio: 1 });
  // A fixed header can cover a heading even when it intersects the viewport.
  const header = await page.locator('#navbar').boundingBox();
  expect((await heading.boundingBox()).y, id).toBeGreaterThanOrEqual(header.y + header.height);
}

for (const [width, height] of [[320, 568], [1366, 768]]) {
  test(`hero actions reach the trial and programs at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const trial = page.locator('#hero a[href="#contact"]');
    await expect(trial).toBeInViewport({ ratio: 1 });
    await trial.click();
    await expectDestination(page, 'contact');
    await expect(page.locator('#parentName')).toBeInViewport({ ratio: 1 });
    if (width === 1366) {
      await expect(page.getByRole('button', { name: 'Request a Free Trial' })).toBeInViewport({ ratio: 1 });
    }
    await page.locator('#hero a[href="#programs"]').click();
    await expectDestination(page, 'programs');
  });
}

test('phone age links focus the right program and leave the exact age to the parent', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/');
  const jumps = page.getByRole('group', { name: 'Jump to an age group' }).getByRole('link');
  await expect(jumps).toHaveCount(3);
  for (const jump of await jumps.all()) {
    const range = await jump.innerText();
    const card = page.locator('.program-card').filter({ hasText: range });
    await jump.press('Enter');
    await expect(card).toBeFocused();
    await expect(card.getByRole('heading')).toBeInViewport({ ratio: 1 });
    await page.keyboard.press('Tab');
    await expect(card.locator('a[download]')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(card.getByRole('link', { name: 'Request a Free Trial for ' + range.toLowerCase(), exact: true })).toBeFocused();
  }
  await page.keyboard.press('Enter');
  await expectDestination(page, 'contact');
  await expect(page.locator('#childAge')).toHaveValue('');
});

test('the alphabet starts on the greeting and keyboard users can skip the grid', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#alphabetGrid [aria-pressed="true"]')).toContainText('Բ');
  await expect(page.locator('#letterExample')).toHaveText('Barev — Hello');
  await page.getByRole('link', { name: 'Skip the alphabet' }).press('Enter');
  await expect(page.locator('#faq')).toBeFocused();
  await expectDestination(page, 'faq');
});

test('each program links to the trial without submitting or overwriting the inquiry', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('.program-card');
  await expect(cards).toHaveCount(3);
  await page.evaluate(() => {
    window.submitted = false;
    document.addEventListener('submit', () => { window.submitted = true; }, true);
  });
  const fields = { parentName: 'Sam', childName: 'Alex', email: 'sam@example.com', message: 'Online lessons' };
  for (const [id, value] of Object.entries(fields)) await page.locator('#' + id).fill(value);
  await page.locator('#childAge').selectOption('9');

  for (const card of await cards.all()) {
    const age = await card.locator('.age-tag').innerText();
    const link = card.getByRole('link', { name: 'Request a Free Trial for ' + age.toLowerCase(), exact: true });
    await expect(link).toHaveAttribute('href', '#contact');
    await link.click();
    await expectDestination(page, 'contact');
    await expect(page.locator('#childAge')).toHaveValue('9');
    for (const [id, value] of Object.entries(fields)) await expect(page.locator('#' + id)).toHaveValue(value);
  }
  expect(await page.evaluate(() => window.submitted)).toBe(false);
});

for (const javaScriptEnabled of [true, false]) {
  test.describe(javaScriptEnabled ? 'with JavaScript' : 'without JavaScript', () => {
    test.use({ javaScriptEnabled });

    test('FAQ answers toggle by keyboard and lead to contact', async ({ page }) => {
      await page.goto('/');
      const question = page.locator('#faq details').first();
      const summary = question.locator('summary');
      const answer = question.locator('summary ~ *').first();
      if (await question.evaluate(el => el.open)) await summary.click();
      await summary.press('Enter');
      await expect(answer).toBeVisible();
      await summary.press('Space');
      await expect(answer).toBeHidden();
      await page.locator('#faq a[href="#contact"]').click();
      await expectDestination(page, 'contact');
      if (!javaScriptEnabled) await expect(page.locator('#formFallback a')).toBeVisible();
    });
  });
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

  test('menu and resources remain navigable as page links', async ({ page }) => {
    await page.goto('/');
    const menu = page.getByRole('link', { name: 'Menu', exact: true });
    await menu.click();
    await expect(page.locator('#quick-links')).toBeInViewport();
    for (const name of ['Free Worksheets', 'Resources for Parents']) {
      await page.getByRole('link', { name, exact: true }).click();
      const section = page.getByRole('region', { name });
      await expect(section.getByRole('heading', { name })).toBeInViewport();
      await expect(section.getByRole('link').first()).toBeVisible();
      await expect(section.getByRole('button')).toHaveCount(0);
    }
  });
});

test('privacy navigation reaches the corresponding homepage sections', async ({ page }) => {
  for (const id of ['programs', 'faq', 'contact']) {
    await page.goto('/privacy.html');
    await page.locator(`nav a[href="/#${id}"]`).click();
    await expectDestination(page, id);
  }
});
