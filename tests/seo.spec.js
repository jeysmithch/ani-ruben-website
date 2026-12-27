const { test, expect } = require('./fixtures');

const home = 'https://aniruben.org/';
test.use({ javaScriptEnabled: false });

test('search and social previews match the homepage and its Eastern Armenian FAQ', async ({ page }) => {
  await page.goto('/');
  const title = await page.title();
  const description = await page.locator('meta[name="description"]').getAttribute('content');
  expect(title).toMatch(/^Eastern Armenian lessons for kids/i);
  expect(title.length).toBeLessThan(60);
  expect(description).toMatch(/Eastern Armenian lessons for kids/i);
  expect(description.length).toBeLessThan(155);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', home);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', home);
  for (const [field, content] of Object.entries({ title, description })) {
    await expect(page.locator(`meta[property="og:${field}"]`)).toHaveAttribute('content', content);
    await expect(page.locator(`meta[name="twitter:${field}"]`)).toHaveAttribute('content', content);
  }

  const heading = page.locator('h1');
  await expect(heading).toHaveCount(1);
  await expect(heading).toBeVisible();
  await expect(heading).toHaveText('Eastern Armenian Lessons for Kids Ages 4–14');
  const question = page.locator('#faq details').filter({ hasText: 'Eastern or Western Armenian' });
  await question.locator('summary').click();
  await expect(question.locator('p')).toBeVisible();
  await expect(question.locator('p')).toContainText('Miss Ani teaches Eastern Armenian');
});

test('age labels match across programs, the trial form and the footer, with worksheets from the library', async ({ page }) => {
  await page.goto('/');
  const ages = ['Ages 4–6', 'Ages 7–10', 'Ages 11–14'];
  await expect(page.locator('.program-card h3 .age-tag')).toHaveText(ages);
  expect(await page.locator('#childAge optgroup').evaluateAll(groups => groups.map(group => group.label))).toEqual(ages);
  const library = await page.locator('#worksheetsModal a[download]').evaluateAll(links => links.map(link => link.href));
  for (const [i, topic] of ['05_colors', '07_family_members', '08_greetings_phrases'].entries()) {
    const card = page.locator('.program-card').nth(i);
    const id = await card.getAttribute('id');
    await expect(page.locator(`footer a[href="#${id}"]`)).toHaveText(ages[i]);
    const file = await card.locator('a[download]').getAttribute('href');
    expect(file).toBe(`worksheets/${topic}.pdf`);
    expect(library).toContain(new URL(file, page.url()).href);
  }
});

test('JSON-LD connects the teacher and lesson formats and limits the free offer to the trial', async ({ page }) => {
  await page.goto('/');
  const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  const entity = type => schema['@graph'].find(item => item['@type'] === type);
  const teacher = entity('Person');
  const lessons = entity('Service');
  expect(entity('WebSite').url).toBe(home);
  expect(entity('WebPage')).toMatchObject({
    url: home,
    isPartOf: { '@id': entity('WebSite')['@id'] },
    mainEntity: { '@id': lessons['@id'] },
  });
  expect(lessons).toMatchObject({
    name: expect.stringMatching(/Eastern Armenian/i),
    provider: { '@id': teacher['@id'] },
    audience: { suggestedMinAge: 4, suggestedMaxAge: 14 },
    areaServed: 'Worldwide',
  });
  expect(lessons.availableChannel).toContainEqual(expect.objectContaining({ serviceUrl: home + '#contact' }));
  expect(lessons.availableChannel.some(channel => channel.serviceLocation?.name === 'Philadelphia')).toBe(true);
  expect(lessons).not.toHaveProperty('offers');
  expect(teacher.makesOffer).toMatchObject({
    '@type': 'Offer',
    name: expect.stringMatching(/trial/i),
    price: '0',
    priceCurrency: 'USD',
    url: home + '#contact',
    itemOffered: { '@type': 'Service', isRelatedTo: { '@id': lessons['@id'] } },
  });
});
