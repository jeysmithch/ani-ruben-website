const { test, expect } = require('./fixtures');

// Stub only the public browser API. The context fixture blocks all other traffic.
async function openForm(page, captcha = 'success') {
  if (captcha !== 'blocked') {
    await page.route('https://www.google.com/recaptcha/api.js*', route => route.fulfill({
      contentType: 'application/javascript',
      body: `window.grecaptcha = {
        ready(callback) {
          if ('${captcha}' === 'slow') setTimeout(callback, 15000);
          else callback();
        },
        execute() {
          if ('${captcha}' === 'rejected') return Promise.reject(new Error('internal failure'));
          if ('${captcha}' === 'pending') return new Promise(() => {});
          return Promise.resolve('test-token');
        }
      };`,
    }));
  }
  await page.goto('/');
  await page.locator('#parentName').fill('Test Parent');
  await page.locator('#email').fill('parent@example.test');
  await page.locator('#childAge').selectOption('8');
  await page.locator('#message').fill('A trial for a beginner');
}

const submit = page => page.locator('#contactForm button[type="submit"]');
const endpoint = 'https://formspree.io/f/*';

test('validates required fields and email before contacting Formspree', async ({ page }) => {
  let requests = 0;
  await page.route(endpoint, route => { requests++; return route.abort(); });
  await openForm(page);
  await page.locator('#parentName').fill('   ');
  await page.locator('#childAge').selectOption('');
  await page.locator('#email').fill('invalid');
  await submit(page).click();
  await expect(page.locator('#parentName')).toBeFocused();
  for (const id of ['parentName', 'email', 'childAge']) {
    const field = page.locator('#' + id);
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    await expect(field).toHaveAccessibleDescription(/.+/);
  }
  await page.locator('#email').fill('parent@example.test');
  await expect(page.locator('#email')).not.toHaveAttribute('aria-invalid', 'true');
  expect(requests).toBe(0);
});

for (const mode of ['blocked', 'rejected', 'pending', 'slow']) {
  test(`verification ${mode} permits retry without sending or losing input`, async ({ page }) => {
    const simulateTimeout = mode === 'pending' || mode === 'slow';
    if (simulateTimeout) await page.clock.install();
    let requests = 0;
    await page.route(endpoint, route => { requests++; return route.abort(); });
    await openForm(page, mode);
    await submit(page).click();
    if (simulateTimeout) await page.clock.runFor(16000);
    await expect(page.locator('#formError')).toContainText(/verify/i);
    await expect(page.locator('#formError a')).toHaveAttribute('href', 'mailto:hello@aniruben.org');
    await expect(submit(page)).toBeEnabled();
    await expect(submit(page)).not.toHaveAttribute('aria-busy', 'true');
    await expect(page.locator('#message')).toBeEditable();
    await expect(page.locator('#message')).toHaveValue('A trial for a beginner');
    expect(requests).toBe(0);
  });
}

test('sends once with a token and an optional child name, then focuses confirmation', async ({ page }) => {
  const requests = [];
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  await page.route(endpoint, async route => {
    requests.push(route.request());
    await pending;
    await route.fulfill({ json: { ok: true } });
  });
  await openForm(page);
  await expect(page.locator('#childName')).not.toHaveAttribute('required');
  await submit(page).click();
  await expect(submit(page)).toBeDisabled();
  await expect(submit(page)).toBeFocused();
  await expect(submit(page)).toHaveAttribute('aria-busy', 'true');
  await expect(submit(page)).toHaveText('Sending…');
  await page.keyboard.press('Enter');
  await page.locator('#contactForm').evaluate(form => form.requestSubmit());
  release();
  await expect(page.locator('#formSuccess')).toBeFocused();
  await expect(page.locator('#contactForm')).toBeHidden();
  expect(requests).toHaveLength(1);
  expect(requests[0].method()).toBe('POST');
  const payload = await new Response(requests[0].postDataBuffer(), {
    headers: { 'content-type': requests[0].headers()['content-type'] },
  }).formData();
  expect(Object.fromEntries(payload)).toEqual({
    parent_name: 'Test Parent',
    child_name: '',
    email: 'parent@example.test',
    child_age: '8',
    message: 'A trial for a beginner',
    'g-recaptcha-response': 'test-token',
  });
});

test('a late submission error cannot move focus behind the mobile menu', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  await page.route(endpoint, async route => {
    await pending;
    await route.fulfill({ json: { ok: false, errors: [{ message: 'Private details' }] } });
  });
  await openForm(page);
  await submit(page).click();
  await page.locator('#hamburger').press('Enter');
  const menu = page.getByRole('dialog', { name: 'Navigation menu' });
  const first = menu.getByRole('link').first();
  await expect(first).toBeFocused();
  await expect(page.locator('main')).toHaveJSProperty('inert', true);
  await page.locator('#hero a[href="#contact"]').evaluate(link => link.focus());
  await expect(first).toBeFocused();
  release();
  await expect(page.locator('#formError')).toBeVisible();
  await expect(first).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('main')).toHaveJSProperty('inert', false);
  await expect(page.locator('#formError')).not.toContainText('Private details');
  await expect(page.locator('#message')).toHaveValue('A trial for a beginner');
});

test('a server rejection allows a manual retry without exposing server details', async ({ page }) => {
  let attempts = 0;
  await page.route(endpoint, route => ++attempts === 1
    ? route.fulfill({ status: 422, json: { error: 'internal details' } })
    : route.fulfill({ status: 204 }));
  await openForm(page);
  await submit(page).click();
  await expect(page.locator('#formError')).toContainText(/try again/i);
  await expect(page.locator('#formError')).not.toContainText('internal details');
  await expect(page.locator('#parentName')).toHaveValue('Test Parent');
  await submit(page).click();
  await expect(page.locator('#formSuccess')).toBeVisible();
  expect(attempts).toBe(2);
});

test('a rate limit asks the parent to wait and offers email', async ({ page }) => {
  await page.route(endpoint, route => route.fulfill({ status: 429 }));
  await openForm(page);
  await submit(page).click();
  await expect(page.locator('#formError')).toContainText(/wait/i);
  await expect(page.locator('#formError a')).toBeVisible();
  await expect(submit(page)).toBeEnabled();
});

for (const mode of ['offline', 'timeout', 'unreadable response']) {
  test(`${mode} after submission reports uncertain delivery without automatic retry`, async ({ page }) => {
    await page.clock.install();
    let requests = 0;
    await page.route(endpoint, route => {
      requests++;
      if (mode === 'offline') return route.abort();
      if (mode === 'timeout') return;
      return route.fulfill({ status: 200, contentType: 'text/html', body: '<html>Unexpected</html>' });
    });
    await openForm(page);
    await submit(page).click();
    await expect.poll(() => requests).toBe(1);
    await page.clock.fastForward(30000);
    await expect(page.locator('#formError')).toContainText(/confirm/i);
    await expect(page.locator('#formSuccess')).toBeHidden();
    await expect(submit(page)).toBeEnabled();
    await expect(page.locator('#email')).toHaveValue('parent@example.test');
    expect(requests).toBe(1);
  });
}
