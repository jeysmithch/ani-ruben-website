const { test, expect, phone } = require('./fixtures');

test.use({ contextOptions: { reducedMotion: 'reduce' } });

test('exploration wraps in both directions and keeps the two-character form together', async ({ page }) => {
  await page.goto('/');
  const letters = page.locator('#alphabetGrid').getByRole('button');
  const selected = page.locator('#alphabetGrid [aria-pressed="true"]');
  await letters.first().press('ArrowLeft');
  await expect(letters.last()).toBeFocused();
  await expect(selected).toContainText('ՈՒ');
  await expect(page.locator('#smallLetter')).toHaveText('ու');
  await page.getByRole('button', { name: 'Next letter' }).click();
  await expect(selected).toContainText('Ա');
  await page.getByRole('button', { name: 'Previous letter' }).click();
  await expect(selected).toContainText('ՈՒ');
  await page.getByRole('button', { name: 'Practice', exact: true }).click();
  await expect(page.locator('#practiceLetter')).toHaveText('ՈՒ');
  await page.locator('#practiceChoices').getByRole('button', { name: 'ու', exact: true }).click();
  await expect(page.locator('#practiceNext')).toBeVisible();
});

test('practice starts with the selected letter, allows retries and preserves exploration', async ({ page }) => {
  await page.goto('/');
  const alphabet = page.locator('#alphabet');
  const selected = page.locator('#alphabetGrid').getByRole('button').first();
  await selected.press('Enter');
  const letter = await page.locator('#bigLetter').innerText();
  const example = await page.locator('#letterExample').innerText();
  await alphabet.getByRole('button', { name: 'Practice', exact: true }).press('Enter');
  await expect(page.locator('#practiceLetter')).toHaveText(letter);

  const choices = page.locator('#practiceChoices').getByRole('button');
  const answer = choices.filter({ hasText: letter.toLowerCase() });
  const feedback = page.locator('#practiceFeedback');
  const next = page.getByRole('button', { name: 'Next letter' });
  await expect(feedback).toHaveRole('status');
  const initial = await feedback.innerText();
  await choices.filter({ hasNotText: letter.toLowerCase() }).first().press('Space');
  await expect(feedback).not.toHaveText(initial);
  await expect(next).toBeHidden();
  await expect(answer).toBeEnabled();
  const retry = await feedback.innerText();
  await answer.press('Enter');
  await expect(feedback).not.toHaveText(retry);
  await expect(next).toBeEnabled();
  await expect(answer).toBeDisabled();
  await page.keyboard.press('Tab');
  await expect(next).toBeFocused();
  await next.press('Enter');
  await expect(page.locator('#practiceProgress')).toHaveText(/2 of 5/);
  await alphabet.getByRole('button', { name: 'Explore', exact: true }).press('Enter');
  await expect(selected).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#letterExample')).toHaveText(example);
});

test('five distinct letter pairs complete a round and replay resets it', async ({ page }) => {
  await page.goto('/');
  await page.locator('#alphabet').getByRole('button', { name: 'Practice', exact: true }).click();
  const panel = page.locator('#practicePanel');
  const progress = panel.locator('#practiceProgress');
  const choices = panel.locator('#practiceChoices').getByRole('button');
  const letters = new Set();
  for (let round = 1; round <= 5; round++) {
    await expect(progress).toContainText(`${round} of 5`);
    const letter = (await panel.locator('#practiceLetter').innerText()).trim();
    expect(letter).toMatch(/^[Ա-Ֆ]+$/);
    letters.add(letter);
    await expect(choices).toHaveCount(3);
    const options = (await choices.allInnerTexts()).map(text => text.trim());
    expect(new Set(options).size).toBe(3);
    for (const option of options) expect(option).toMatch(/^[ա-ֆ]+$/);
    const match = options.indexOf(letter.toLowerCase());
    expect(match, `Match for ${letter}`).toBeGreaterThanOrEqual(0);
    // A rapid second click must not advance the round or credit a second match.
    await choices.nth(match).dblclick();
    await expect(progress).toContainText(`${round} of 5`);
    await panel.getByRole('button', { name: round === 5 ? 'Finish' : 'Next letter' }).click();
  }
  expect(letters.size).toBe(5);
  await panel.getByRole('button', { name: 'Play again' }).click();
  await expect(progress).toContainText('1 of 5');
  await expect(choices).toHaveCount(3);
  for (const choice of await choices.all()) await expect(choice).toBeEnabled();
});

test.describe('small phone', () => {
  test.use(phone(320, 568));

  test('the selected pair and last row stay in view together', async ({ page }) => {
    await page.goto('/');
    const last = page.locator('#alphabetGrid button').last();
    await last.tap();
    await expect(last).toBeInViewport({ ratio: 1 });
    const sheet = page.locator('.letter-sheet');
    await expect(sheet).toBeInViewport({ ratio: 1 });
    const card = await sheet.boundingBox();
    expect(card.y + card.height).toBeLessThanOrEqual((await last.boundingBox()).y);
    await expect(page.locator('#smallLetter')).toHaveText('ու');
  });

  test('practice choices fit the screen and have large touch targets', async ({ page }) => {
    await page.goto('/');
    await page.locator('#alphabet').getByRole('button', { name: 'Practice', exact: true }).tap();
    const choices = page.locator('#practiceChoices').getByRole('button');
    await expect(choices).toHaveCount(3);
    for (const choice of await choices.all()) {
      const box = await choice.boundingBox();
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(320);
    }
    await choices.first().tap();
    await expect(page.locator('#practiceFeedback')).toBeInViewport();
  });
});

test('worksheet filters wrap focus through visible downloads and reset for the next opener', async ({ page }) => {
  await page.goto('/');
  const opener = page.locator('#resources a[href="#worksheetsModal"]');
  await opener.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Free Worksheets' });
  const downloads = dialog.getByRole('link');
  const close = dialog.getByRole('button', { name: /Close/ });
  await expect(downloads).toHaveCount(12);
  const titles = await dialog.getByRole('heading', { level: 3 }).allInnerTexts();
  expect(new Set(titles).size).toBe(12);
  for (const title of titles) await expect(dialog.getByRole('link', { name: title })).toHaveCount(1);

  await dialog.getByRole('button', { name: /^Alphabet/ }).press('Enter');
  await expect(downloads).toHaveCount(3);
  await close.press('Shift+Tab');
  await expect(downloads.last()).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(close).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(opener).toBeFocused();

  const footer = page.locator('footer a[href="#worksheetsModal"]');
  await footer.press('Enter');
  await expect(downloads).toHaveCount(12);
  await dialog.getByRole('button', { name: /^Alphabet/ }).click();
  await expect(downloads).toHaveCount(3);
  await dialog.getByRole('button', { name: /^All/ }).click();
  await expect(downloads).toHaveCount(12);
  await close.click();
  await expect(footer).toBeFocused();
});

test('parent resources return focus to the page link that opened them', async ({ page }) => {
  await page.goto('/');
  const opener = page.locator('#resources a[href="#resourcesModal"]');
  await opener.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Resources for Parents' });
  await expect(dialog.getByRole('button', { name: /Close/ })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(opener).toBeFocused();
});

test('each worksheet belongs to one topic and has a preview of the corresponding PDF', async ({ page }) => {
  await page.goto('/#worksheetsModal');
  const dialog = page.getByRole('dialog', { name: 'Free Worksheets' });
  const cards = dialog.locator('.worksheets-modal__card:visible');
  await expect(cards).toHaveCount(12);
  const seen = new Set();
  for (const [topic, count] of [['Alphabet', 3], ['Numbers & colors', 2], ['Everyday words', 6], ['Matching', 1]]) {
    await dialog.getByRole('button', { name: topic }).click();
    await expect(cards).toHaveCount(count);
    await expect(dialog.getByRole('status')).toHaveText(count === 1 ? '1 worksheet' : count + ' worksheets');
    for (const card of await cards.all()) {
      const file = await card.getByRole('link').getAttribute('href');
      const image = card.locator('img');
      await expect(image).toHaveAttribute('src', 'img/' + file.replace(/\.pdf$/, '.png'));
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate(el => el.naturalWidth)).toBeGreaterThan(0);
      seen.add(file);
    }
  }
  expect(seen.size).toBe(12);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('learning links lead to the full inline resources without inactive controls', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#alphabet').getByRole('button', { name: 'Practice' })).toHaveCount(0);
    for (const id of ['worksheetsModal', 'resourcesModal']) {
      await page.locator(`#resources a[href="#${id}"]`).click();
      const section = page.locator('#' + id);
      await expect(section.getByRole('heading', { level: 2 })).toBeInViewport();
      await expect(section.getByRole('button')).toHaveCount(0);
      await expect(section.getByRole('link')).toHaveCount(id === 'worksheetsModal' ? 12 : 4);
    }
  });
});
