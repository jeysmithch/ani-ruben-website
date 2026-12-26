# Website maintenance manual

[Project overview](../README.md) · [Testing](TESTING.md) · [Deployment](DEPLOYMENT.md)

Use a working branch and the [local preview](../README.md#local-preview). Most edits are in [index.html](../index.html). Search for the text families see or the section ID below. Preserve IDs that other links or scripts use. Check both desktop and phone layouts before publishing.

## Programs, biography and FAQ

| Change | Where to edit | What else to check |
| --- | --- | --- |
| Age bands or program names | `#programs` and the `.age-links` shortcuts | Match the card IDs, age tags, trial link text for screen readers and `#childAge` option groups. Keep each age selectable once. |
| Lesson location, offer or age range | Hero, program cards, `#faq` and `#contact` | Review the page title, description, social sharing tags and JSON-LD at the top of the page. |
| Reply time | Search for `24 hours` | Update the hero note, FAQ, contact introduction and `#formSuccess` together. |
| Biography or qualifications | `#about`, `.highlights` and `#credentialsTrack` | Check the person description in the JSON-LD and the logo files in [img/credentials](../img/credentials/). |
| Frequently asked questions | `#faq` | Copy an existing `details` block. Keep the question in `summary` so a keyboard user can expand it. |

On a phone, try each age shortcut. Follow the program link back to the form and check that an age you already selected stays selected. [Homepage tests](../tests/homepage.spec.js) cover the current three programs.

## Parent testimonials

Edit the quote and attribution together in `#testimonialTrack`. Use wording and attribution approved for public display. If the number or order changes, renumber every slide’s `aria-label` (for example, “Testimonial 2 of 4”). [script.js](../script.js) creates the navigation dots from the slides.

Keep the pause button in `#sliderDots`. Check that pause, play and slide selection work and that every quote is readable with JavaScript disabled.

## Contact details and trial requests

Search both [index.html](../index.html) and [privacy.html](../privacy.html) for `hello@aniruben.org`. Update visible text, `mailto:` links, the fallback, error message and structured data. Check the expected address in the [tests](../tests/). Changing a link leaves the Formspree recipient unchanged. Verify the receiving inbox separately if it moves.

- The form destination is the `action` on `#contactForm`. The public reCAPTCHA site key is in the `render` parameter of `#recaptchaScript`. Keep private credentials out of the repository.
- When changing fields, check the label, submitted `name`, required status and privacy wording. For a required field, match its ID with the error element, `aria-describedby` and validation message in `script.js`.
- Keep the email fallback visible until the submit handler is ready. During submission, fields lock and the button stays focusable with `aria-disabled` and `aria-busy`. The handler blocks a second submission.
- Use [simulated submissions](TESTING.md) to check validation, verification failures, timeouts and retries. If a request may have reached Formspree, check for receipt before sending it again.

## Alphabet and learning activities

Edit `armenianAlphabet` in [learning.js](../learning.js). Explore includes the combination ՈՒ alongside the individual letters. Keep the initial Բ / բ greeting in `#letterDetail` consistent with the matching entry. It also appears when JavaScript is off. Ask the teacher to check spellings and pronunciation hints against the printouts.

Try the arrow keys, Home, End, Previous and Next. Practice starts with the selected letter and adds four distinct letters. It uses the full lowercase Armenian form because Latin hints can repeat. The round has no timer and saves no answers or scores between visits.

## Worksheets and parent links

The Resources section and footer link to the same two panels, `#worksheetsModal` and `#resourcesModal`. The panels also open inline through CSS `:target` without JavaScript.

### Replace a worksheet

1. Replace the matching one-page PDF in [worksheets](../worksheets/). Preserve its filename so existing download links keep working. Check Armenian characters, margins and page count in print preview.
2. Regenerate its PNG in [img/worksheets](../img/worksheets/) with Poppler. Run the following from the repository root, substituting the same base filename in both paths.

   ```sh
   pdftoppm -singlefile -scale-to 320 -png worksheets/01_armenian_alphabet_chart.pdf img/worksheets/01_armenian_alphabet_chart
   ```

3. Check the preview dimensions, title, description and download label in the worksheet card. The chart also has a direct download under the alphabet explorer.
4. Update that PDF’s `lastmod` in [sitemap.xml](../sitemap.xml). Open the download and compare it with the preview.

### Add or remove a worksheet

- Keep the PDF, matching PNG and sitemap URL in sync. Each card in `#worksheetsModal` needs a unique descriptive download label and a `data-topic` matching its filter button. Existing topic keys are `letters`, `basics`, `vocabulary` and `matching`.
- Update “Browse 12 worksheets” in `#resources`. Review the total and per-topic counts in [learning.spec.js](../tests/learning.spec.js) and the expected distinct downloads in [site.spec.js](../tests/site.spec.js).
- Check each filter, reset to All and open the library from the footer. Confirm the links still work with JavaScript off. When editing parent links in `#resourcesModal`, also check the destination websites manually. The automated suite blocks external traffic.

## Images and visual design

Keep both the WebP source and PNG fallback for each illustration. Preserve the dimensions in the markup or update them to match the new image. Update the preload if the hero filename changes. Keep descriptive alternative text for meaningful images and empty alternative text for decorative images.

To regenerate a program illustration from its PNG using ImageMagick, run the following from the repository root.

```sh
magick img/programs/young-learners.png -define webp:lossless=true -define webp:method=6 img/programs/young-learners.webp
```

The hero, portrait and three program WebPs share a [575 KiB budget](TESTING.md). The social preview is a separate [JPEG](../img/og-image.jpg). Check its dimensions and description in the sharing tags if you replace it.

- Choose colors by purpose in [design.css](../design.css), such as `--color-copy`, `--color-link` and `--color-error`. Check `:root` and `html[data-theme="dark"]`. The alphabet and footer have dark backgrounds in both themes.
- Use the `--type-*` and `--space-*` scales. Keep [font files and licenses](../fonts/README.md) together. Put responsive section layouts in [style.css](../style.css).
- Pair `.btn` with `.btn-primary` or `.btn-secondary`. Use `.btn-small`, `.btn-block` and `.text-link` for compact buttons, full-width buttons and links in prose. Give icon buttons an accessible name and hide decorative [SVG icons](../img/icons.svg) from screen readers.
- Use `.card` with optional `.card-compact` for panels and `.pill` for short labels. Keep fields and labels together in `.form-group`. Associate `.field-error` text with the field and set `aria-invalid` when validation fails.

## Finish the edit

Update the homepage `lastmod` in [sitemap.xml](../sitemap.xml) for substantive homepage changes. Leave unchanged pages and PDFs at their actual modification dates. Record significant changes in the [changelog](../CHANGELOG.md), run the relevant [checks](TESTING.md) and follow the [release procedure](DEPLOYMENT.md).
