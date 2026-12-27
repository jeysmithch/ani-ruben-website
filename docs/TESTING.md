# Testing the site

## Run the Chromium suite

Use Node.js 20+ with npm and Python 3. Run these commands from the repository root.

```sh
npm ci
npx playwright install chromium
npm test
```

After setup, repeat `npm test` as you edit. [Playwright](../playwright.config.js) starts its own Python server on `127.0.0.1:8766`. Leave that port free. If the bundled Chromium is missing, Playwright can use `/usr/bin/chromium` on Linux. Set `CHROMIUM_PATH` to override the Chromium executable.

**The [local preview](../README.md) uses real form services.** Use the automated tests to exercise submissions. The [browser fixture](../tests/fixtures.js) allows local GET requests, blocks external traffic and fails on uncaught page errors or local HTTP errors. The form tests simulate reCAPTCHA and Formspree.

## Choose a focused check

Run `npm test -- tests/contact.spec.js` for the trial form. To inspect a failure in a visible browser, add `--headed` on a machine with a graphical desktop. Keep the `tests/` prefix when switching files.

For verification failures alone, run `npm test -- tests/contact.spec.js -g "verification"`. The form should keep the parent's answers, offer email and allow another attempt without sending anything to Formspree.

| File | What it checks |
| --- | --- |
| [contact.spec.js](../tests/contact.spec.js) | Required fields, verification failures, duplicate prevention, timeouts, retries and confirmation |
| [homepage.spec.js](../tests/homepage.spec.js) | Trial links, age shortcuts, preserved form answers, greeting, FAQ and navigation from the privacy page |
| [seo.spec.js](../tests/seo.spec.js) | Search and sharing metadata, language FAQ, age labels, worksheet destinations and JSON-LD for the trial and regular lessons |
| [site.spec.js](../tests/site.spec.js) | Responsive layouts, keyboard navigation, reduced motion, theme persistence, PDF links and email fallback |
| [design.spec.js](../tests/design.spec.js) | Fonts, icons, selected contrast pairs, forced colors where supported, visible focus and touch targets |
| [learning.spec.js](../tests/learning.spec.js) | Letter selection, practice and replay, topic filters, previews, dialog focus and access without JavaScript |
| [quality.spec.js](../tests/quality.spec.js) | axe scans of both pages and interactive states, reverse tabbing, carousel controls and image requests |

The hero, portrait and three program illustrations share a **575 KiB** budget measured on disk. The quality test expects each WebP to load once and checks that the browser skips the PNG alternatives and PDFs during page load.

## Run all three browsers

```sh
npx playwright install chromium firefox webkit
npm run test:all
```

On Linux, add `--with-deps` after `install` if system libraries are missing. To repeat a failure in one engine, run `npm run test:all -- --project=firefox` with the affected browser name.

The [Browser checks workflow](../.github/workflows/quality.yml) runs each engine separately on pull requests and manual runs. A direct push to `main` skips this workflow. Check all three results and record any skipped tests or unavailable browsers before [deployment](DEPLOYMENT.md).

## Manual checks before release

Use the local preview for these checks. Record the browser, device and any failures.

- [ ] Tab forward and backward on both pages. Focus stays visible below the header. Open the mobile menu and each resource dialog in turn. Escape should return focus to the opener.
- [ ] With a screen reader, submit the **empty** trial form. Focus moves to the first invalid field and its error is read. In Practice, check that a wrong answer and a successful match produce distinct feedback.
- [ ] Check both themes at 200% zoom. Text and controls remain readable without clipping. With reduced motion enabled, both carousels stay still and allow manual navigation.
- [ ] On a phone, follow an age shortcut and open the trial form. The parent can still choose the exact age. Filter worksheets and open a PDF to check that its content matches the preview.
- [ ] Disable JavaScript and reload. The email link, reviews, credentials and worksheet downloads remain available.

### Email delivery

Automated tests cannot confirm inbox delivery. For an authorized delivery check, use a controlled test endpoint and synthetic data. Send one clearly labeled request and verify receipt in the intended inbox. If the response times out, check for receipt before retrying. Record production delivery as unverified unless it was checked separately.
