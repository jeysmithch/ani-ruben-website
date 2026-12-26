# Ani Ruben website

[Ani Ruben](https://aniruben.org/) helps families compare Armenian lessons for ages 4–14, request a free trial and practice at home. The site uses plain HTML, CSS and JavaScript. The files run as written, without a frontend compilation step.

| I want to… | Start here |
| --- | --- |
| Change lesson details, reviews, images, worksheets or contact information | [Maintenance manual](docs/MAINTENANCE.md) |
| Check a change in browsers or test the trial form safely | [Testing guide](docs/TESTING.md) |
| Publish, verify a release or restore an earlier version | [Deployment and rollback](docs/DEPLOYMENT.md) |
| See what changed in each phase | [Changelog](CHANGELOG.md) |

## Local preview

From the repository root, run `./preview.sh` with Bash and Python 3 installed. Open [the homepage](http://127.0.0.1:8765/) or [the privacy page](http://127.0.0.1:8765/privacy.html). Stop the server with Ctrl+C. The Python server serves the whole directory. For a preview limited to your own machine, run `python3 -m http.server 8765 --bind 127.0.0.1` instead.

**The preview uses live form services.** A valid submission can send a real inquiry. For simulated requests, follow the [test setup](docs/TESTING.md) and run `npm test -- tests/contact.spec.js`. The full Chromium suite runs with `npm test`.

## How the site works

- [index.html](index.html) contains the homepage, program cards, trial form, FAQ and printable resources. [privacy.html](privacy.html) describes the data collected. Both pages have their own navigation and footer markup.
- Both pages load [design.css](design.css) for shared controls and design values, then [style.css](style.css) for layout and responsive behavior. [Local fonts](fonts/README.md) cover Latin and Armenian text.
- [script.js](script.js) handles theme selection, menus, carousels, dialogs, worksheet filters and trial requests. The theme preference uses browser storage when available.
- [learning.js](learning.js) runs only on the homepage. Explore and Practice share the same letter data. The practice round stays in memory. Printable PDFs live in [worksheets](worksheets/) and their previews in [img/worksheets](img/worksheets/).

## Trial requests

Families choose the exact age on the form. Program links preserve existing answers. Parent name, email and child age are required. Child name and message are optional.

The browser validates the fields, obtains a reCAPTCHA token and sends the request to Formspree. Miss Ani arranges the lesson by email. A verification failure is safe to retry. If delivery is uncertain after sending, check for receipt before retrying. An email link remains available if JavaScript fails.

## Publishing

Cloudflare Workers Builds deploys the `main` branch to aniruben.org. [Wrangler](wrangler.jsonc) serves static assets from the repository root. [Publication exclusions](.assetsignore) keep the manuals, tests and development files off the website.

**A direct push to `main` can deploy without running browser tests.** The [GitHub workflow](.github/workflows/quality.yml) runs on pull requests and manual triggers. Follow the [release checklist](docs/DEPLOYMENT.md) before merging.
