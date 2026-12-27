# Changelog

[Project overview](README.md) · [Release procedure](docs/DEPLOYMENT.md)

## 2026-12-27 · Eastern Armenian lessons and search previews

- Named Eastern Armenian in the homepage title, sharing previews, lesson copy and parent FAQ. The structured data describes both lesson formats and identifies the free trial separately from regular lessons.
- Replaced program names with age groups and examples for different starting levels. Linked each group to a free worksheet and kept the existing section and download URLs.
- Added checks for search metadata, lesson markup, program links and consistent age labels.

## 2026-12-26 · Phase 6 · Documentation and maintenance

- Added guides for content updates, testing, publishing and rollback. Linked them from the README and excluded the guides and changelog from website assets.
- Corrected sitemap modification dates for the homepage and the six PDFs revised in the December release.

## 2026-12-26 · Website redesign

Phases 1–5 shipped together in the [website release](https://github.com/jeysmithch/ani-ruben-website/commit/d924f28a96e81941505487d8949096a02e27fb01) and [browser workflow](https://github.com/jeysmithch/ani-ruben-website/commit/96353b6fc7c142110fbbd4efbf424274546ee4fc).

### Phase 1 · Trial requests

- Clarified that families request a trial and arrange a time by email. Made the child’s name optional.
- Added validation, duplicate submission protection, separate messages for failed verification and uncertain delivery, and an email fallback. Improved keyboard navigation and small-screen layouts.

### Phase 2 · Shared design

- Unified colors, typography, spacing, buttons and focus styles across both pages. Added local Latin and Armenian fonts.
- Kept the Armenian headline readable without JavaScript and added checks for contrast, forced colors and touch targets.

### Phase 3 · Homepage

- Moved program comparison ahead of the biography. Added mobile age shortcuts, trial steps and parent FAQs. Program links preserve existing form entries.
- Added a sample greeting and made worksheet and parent links usable without JavaScript.

### Phase 4 · Learning activities

- Added uppercase and lowercase pairs, keyboard exploration and an untimed five-letter matching game.
- Added topic filters and previews for 12 printable worksheets. Corrected layout or character issues in six PDFs while keeping their download URLs.

### Phase 5 · Accessibility, performance and regression checks

- Improved focus handling in the mobile menu and during trial requests. Added pause controls and made all reviews and credentials available without JavaScript.
- Added WebP program illustrations with PNG fallbacks, an image size budget, automated accessibility scans and a browser workflow covering Chromium, Firefox and WebKit.
