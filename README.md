# ani-ruben-website

Static website for [Ani Ruben](https://aniruben.org). The homepage and privacy page share two stylesheets and `script.js`. The homepage also loads `learning.js` for the alphabet activities. There is no production build step.

## Local preview

Run `./preview.sh` with Python 3 installed and visit [the local site](http://127.0.0.1:8765/). Stop the server with Ctrl+C.

The preview uses the real reCAPTCHA and Formspree settings in `index.html`. A manual submission can send an actual inquiry. Use the automated tests to exercise submissions safely.

## Design system

Load [design.css](design.css) before [style.css](style.css) on both pages. The first defines shared values and controls. The second handles navigation, section layouts, dialogs and responsive adjustments.

- Choose colors by purpose, such as `--color-copy`, `--color-link` and `--color-error`. Check both `:root` and `html[data-theme="dark"]` when adding a color. The alphabet and footer keep a dark background in either theme.
- Use the `--type-*` and `--space-*` scales for text and spacing. Outfit, Nunito and Noto Sans Armenian are served locally. See [font sources and licenses](fonts/README.md).
- Pair `.btn` with `.btn-primary` or `.btn-secondary`. Use `.btn-small` for compact actions, `.btn-block` for full width and `.text-link` for links in prose. Give icon buttons an accessible name and hide decorative [SVG icons](img/icons.svg) from screen readers.
- Start panels with `.card`, add `.card-compact` for smaller items and use `.pill` for short labels. Wrap each form field and label in `.form-group`. Field errors use `aria-invalid` and `.field-error`. A pending request locks the fields and keeps the submit button focusable with `aria-disabled` and `aria-busy`. The submit handler checks the busy state before sending.

## Learning at home

[learning.js](learning.js) holds the letter data for both Explore and Practice. The explorer includes the combination ՈՒ alongside the individual letters on the printed chart. Use the left and right arrows, Home and End on a letter button, or step through the cards with Previous and Next.

Practice begins with the selected letter, then presents four other distinct letters. Each question uses the full lowercase Armenian form because Latin hints can repeat. Practice has no timer and stores no answers or scores. Ask the teacher to review spelling and pronunciation hints across the explorer and printouts when editing lesson content.

Keep worksheet downloads and parent links in [index.html](index.html). Both the resources section and footer open the same content. Without JavaScript the links reveal inline sections using `:target`. Each worksheet needs a matching filter topic, a unique download label and a preview with the same base filename. To refresh a preview after editing a PDF, run Poppler’s `pdftoppm` from the repository root.

```sh
pdftoppm -singlefile -scale-to 320 -png worksheets/01_armenian_alphabet_chart.pdf img/worksheets/01_armenian_alphabet_chart
```

## Browser checks

Use Node.js 20+ with npm and Python 3. From the repository root, run

```sh
npm ci
npx playwright install chromium
npm test
```

The suite starts a temporary server on 127.0.0.1 port 8766. The default command runs Chromium, with a fallback to `/usr/bin/chromium` on Linux. Set `CHROMIUM_PATH` to override the executable for Chromium only.

For the full matrix, install the matching Playwright browser builds and run

```sh
npx playwright install chromium firefox webkit
npm run test:all
```

On Linux machines missing system libraries, use `npx playwright install --with-deps chromium firefox webkit`. To run one engine, use a command such as `npm run test:all -- --project=firefox`. The [browser workflow](.github/workflows/quality.yml) runs each engine independently on pull requests or a manual trigger.

- `npm test -- tests/contact.spec.js` checks validation, verification failures, timeouts, duplicate submissions, retries and confirmation.
- `npm test -- tests/site.spec.js` checks responsive layouts, keyboard navigation, reduced motion, theme persistence, the alphabet explorer, worksheet links and the email fallback.
- `npm test -- tests/design.spec.js` checks font and icon loading, selected contrast pairs, forced colors, keyboard focus, touch target sizes and layout fit.
- `npm test -- tests/homepage.spec.js` checks trial and program links, mobile age shortcuts, the alphabet example, keyboard access to FAQs, links from the privacy page and preservation of form entries.
- `npm test -- tests/learning.spec.js` checks letter navigation, retries and replay, mobile controls, worksheet filters and previews, focus restoration and access without JavaScript.
- `npm test -- tests/quality.spec.js` runs axe on both pages, form errors, navigation, practice and resource dialogs. It also checks reverse tabbing, carousel controls, no-script content and the illustration budget.

The browser fixture blocks external traffic, reports uncaught page errors and fails on local HTTP error responses. Form tests simulate reCAPTCHA and Formspree. Live email delivery requires separate verification.

Keep the hero, portrait and three program illustrations within 575 KiB combined for the WebP sources. The test checks the files the browser selects and guards against fetching both formats. When replacing program artwork, update both formats and keep the existing dimensions. For example, convert a new PNG to lossless WebP with ImageMagick.

```sh
magick img/programs/young-learners.png -define webp:lossless=true -define webp:method=6 img/programs/young-learners.webp
```

Before a release, check keyboard navigation in both directions, screen reader announcements, text zoom, reduced motion and real phone touch input. Confirm the form stays usable when verification fails. Use a controlled test endpoint for any delivery checks.

## Trial requests

Parent name, email and child age are required. Child name and message are optional. If JavaScript fails to initialize, families can still use the email link. A failed verification is safe to retry. If delivery is uncertain after submission, confirm receipt before resending to avoid duplicate inquiries.

The three age bands are guides. Program links take families to the same form without choosing an age or changing their answers. Keep the age shortcuts, program headings and age options in sync when adjusting programs.

Wrangler serves static files from the repository root. Keep development files and test output out of published assets using `.assetsignore`.
